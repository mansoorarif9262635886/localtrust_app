const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "www");

const SCREEN_DIRS = [
  "account_profile_settings",
  "account_settings",
  "business_registration_step_1_basics",
  "business_registration_step_2_location",
  "business_registration_step_3_verification",
  "commercial_directory_local_businesses",
  "community_map_view",
  "community_preferences",
  "community_resources_hub",
  "karma_leaderboard_community_champions",
  "local_feed_geo_fenced_radar",
  "platform_settings_preferences",
  "post_creation_modal",
  "privacy_security_settings",
  "query_thread_detailed_responses",
  "query_thread_resolution",
  "safety_alerts_community_security",
  "tool_library",
];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// Copy shared JS & services
for (const file of ["app.js", "sidebar.js"]) {
  const srcPath = path.join(ROOT, file);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(OUT, file));
  }
}
if (fs.existsSync(path.join(ROOT, "src"))) {
  copyRecursive(path.join(ROOT, "src"), path.join(OUT, "src"));
}

// Copy all 18 screen HTML files (skip bulky design reference screen.pngs to keep APK small)
let screenCount = 0;
for (const dir of SCREEN_DIRS) {
  const srcHtml = path.join(ROOT, dir, "code.html");
  if (fs.existsSync(srcHtml)) {
    const destDir = path.join(OUT, dir);
    fs.mkdirSync(destDir, { recursive: true });
    fs.copyFileSync(srcHtml, path.join(destDir, "code.html"));
    screenCount++;
  }
}

// Entry index.html for Android WebView -> opens LocalTrust Home Feed directly
const entryHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LocalTrust</title>
  <meta http-equiv="refresh" content="0; url=./local_feed_geo_fenced_radar/code.html" />
  <script>window.location.replace("./local_feed_geo_fenced_radar/code.html");</script>
</head>
<body style="font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f9f9f9;color:#0f766e;">
  <p>Loading LocalTrust...</p>
</body>
</html>
`;
fs.writeFileSync(path.join(OUT, "index.html"), entryHtml, "utf8");

console.log(`Built LocalTrust web bundle into www/ (${screenCount} screens + shared JS/services).`);
