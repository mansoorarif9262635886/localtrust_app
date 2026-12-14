(() => {
  "use strict";

  function buildInitialsAvatarSvg(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    const initials = parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts.length === 1
        ? parts[0].slice(0, 2).toUpperCase()
        : "LT";
    const safe = initials.replace(/[^A-Z0-9]/g, "") || "LT";
    return (
      "data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="#0f766e"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="36" font-weight="700">${safe}</text></svg>`
      )
    );
  }

  const NAV_ITEMS = [
    { id: "home", label: "Home Feed", icon: "home", slug: "local_feed_geo_fenced_radar" },
    { id: "tool_library", label: "Tool Library", icon: "build", slug: "tool_library" },
    { id: "directory", label: "Local Directory", icon: "storefront", slug: "commercial_directory_local_businesses" },
    { id: "messages", label: "Messages", icon: "chat_bubble", action: "open_messages" },
    { id: "safety", label: "Safety Alerts", icon: "warning", slug: "safety_alerts_community_security" },
    { id: "resources", label: "Community Resources", icon: "menu_book", slug: "community_resources_hub" },
    { id: "services", label: "Services", icon: "home_repair_service", slug: "local_feed_geo_fenced_radar", query: { category: "services" } },
    { id: "settings", label: "Settings", icon: "settings", slug: "account_settings" },
  ];

  const SCREEN_CONFIG = {
    local_feed_geo_fenced_radar: {
      active: "home",
      ctaLabel: "Post a Query",
      ctaIcon: "add_circle",
      ctaTarget: "post_creation_modal",
    },
    tool_library: {
      active: "tool_library",
      ctaLabel: "+ Add a Tool",
      ctaIcon: "add",
      ctaTarget: "tool_library",
      ctaQuery: { add: "1" },
    },
    commercial_directory_local_businesses: {
      active: "directory",
      ctaLabel: "+ Register Business",
      ctaIcon: "add_business",
      ctaTarget: "business_registration_step_1_basics",
    },
    safety_alerts_community_security: {
      active: "safety",
      ctaLabel: "Report an Alert",
      ctaIcon: "add_alert",
      ctaTarget: "post_creation_modal",
      ctaQuery: { preset: "safety" },
    },
    community_resources_hub: {
      active: "resources",
      ctaLabel: "Offer Help",
      ctaIcon: "volunteer_activism",
      ctaTarget: "post_creation_modal",
      ctaQuery: { preset: "services" },
    },
    account_settings: {
      active: "settings",
      ctaLabel: "Post a Query",
      ctaIcon: "add_circle",
      ctaTarget: "post_creation_modal",
    },
    community_preferences: {
      active: "settings",
      ctaLabel: "Post a Query",
      ctaIcon: "add_circle",
      ctaTarget: "post_creation_modal",
    },
    query_thread_detailed_responses: {
      active: "home",
      ctaLabel: "Post a Query",
      ctaIcon: "add_circle",
      ctaTarget: "post_creation_modal",
    },
  };

  function getCurrentScreen() {
    const parts = window.location.pathname.split("/").filter(Boolean);
    return parts.length >= 2 ? parts[parts.length - 2] : "local_feed_geo_fenced_radar";
  }

  function injectStyles() {
    if (document.getElementById("lt-shared-sidebar-styles")) return;
    const style = document.createElement("style");
    style.id = "lt-shared-sidebar-styles";
    style.textContent = `
      html, body { overflow-x: hidden; }

      .lt-shell-sidebar {
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        width: 240px;
        min-width: 240px;
        height: 100vh;
        height: 100dvh;
        background: #ffffff;
        border-right: 1px solid #d5dddd;
        display: flex;
        flex-direction: column;
        padding: 16px 12px 12px;
        z-index: 60;
        box-sizing: border-box;
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        transition: transform 0.2s ease;
      }

      @media (max-width: 767px) {
        .lt-shell-sidebar {
          transform: translateX(-100%);
          box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
        }
        .lt-shell-sidebar.lt-open {
          transform: translateX(0);
        }
      }

      .lt-shell-backdrop {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.45);
        z-index: 55;
      }
      .lt-shell-backdrop.lt-open {
        display: block;
      }
      @media (min-width: 768px) {
        .lt-shell-backdrop { display: none !important; }
      }

      .lt-sb-top {
        flex-shrink: 0;
        margin-bottom: 12px;
      }

      .lt-sb-brand-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 8px 10px;
      }

      .lt-sb-brand {
        font-size: 20px;
        font-weight: 700;
        color: #0f766e;
        letter-spacing: -0.02em;
        line-height: 1.2;
        margin: 0;
      }

      .lt-sb-badge {
        font-size: 11px;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 9999px;
        background: rgba(15, 118, 110, 0.12);
        color: #0f766e;
      }

      .lt-sb-karma {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        background: #f4f7f6;
        border: 1px solid #dde5e4;
        border-radius: 10px;
        cursor: pointer;
        text-decoration: none;
        transition: border-color 0.15s ease, background 0.15s ease;
      }
      .lt-sb-karma:hover {
        border-color: #0f766e;
        background: #ebf3f2;
      }
      .lt-sb-karma img {
        width: 34px;
        height: 34px;
        border-radius: 9999px;
        object-fit: cover;
        flex-shrink: 0;
      }
      .lt-sb-karma-title {
        font-size: 13px;
        font-weight: 600;
        color: #0f766e;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .lt-sb-karma-sub {
        font-size: 11.5px;
        color: #4b5563;
        line-height: 1.25;
      }

      .lt-sb-nav {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 2px 0;
        margin: 0;
        list-style: none;
      }
      .lt-sb-nav::-webkit-scrollbar { width: 4px; }
      .lt-sb-nav::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }

      .lt-sb-link {
        display: flex;
        align-items: center;
        gap: 12px;
        height: 40px;
        padding: 0 12px;
        border-radius: 8px;
        color: #3f4a49;
        font-size: 14px;
        font-weight: 500;
        text-decoration: none;
        white-space: nowrap;
        transition: background 0.15s ease, color 0.15s ease;
        box-sizing: border-box;
      }
      .lt-sb-link:hover {
        background: #f1f5f4;
        color: #0f766e;
      }
      .lt-sb-link .material-symbols-outlined {
        font-size: 20px;
        width: 20px;
        height: 20px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .lt-sb-link.is-active {
        background: rgba(15, 118, 110, 0.12);
        color: #0f766e;
        font-weight: 600;
        box-shadow: inset 3px 0 0 #0f766e;
      }
      .lt-sb-link.is-active .material-symbols-outlined {
        color: #0f766e;
        font-variation-settings: 'FILL' 1, 'wght' 500;
      }
      .lt-sb-msg-badge {
        margin-left: auto;
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        border-radius: 9999px;
        background: #ba1a1a;
        color: #ffffff;
        font-size: 11px;
        font-weight: 700;
        display: none;
        align-items: center;
        justify-content: center;
        line-height: 1;
      }
      .lt-sb-msg-badge.has-unread {
        display: inline-flex;
      }

      .lt-sb-cta-wrap {
        flex-shrink: 0;
        padding: 12px 0 10px;
      }
      .lt-sb-cta {
        width: 100%;
        height: 42px;
        padding: 0 14px;
        border-radius: 8px;
        border: none;
        background: #0f766e;
        color: #ffffff;
        font-size: 14px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        cursor: pointer;
        white-space: nowrap;
        box-shadow: 0 1px 3px rgba(15, 118, 110, 0.25);
        transition: background 0.15s ease;
      }
      .lt-sb-cta:hover {
        background: #115e59;
      }
      .lt-sb-cta .material-symbols-outlined {
        font-size: 19px;
      }

      .lt-sb-footer {
        flex-shrink: 0;
        border-top: 1px solid #e2e8e7;
        padding-top: 8px;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .lt-sb-util {
        display: flex;
        align-items: center;
        gap: 10px;
        height: 34px;
        padding: 0 12px;
        border-radius: 6px;
        color: #52605f;
        font-size: 12.5px;
        font-weight: 500;
        text-decoration: none;
        white-space: nowrap;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .lt-sb-util:hover {
        background: #f1f5f4;
        color: #0f766e;
      }
      .lt-sb-util .material-symbols-outlined {
        font-size: 18px;
        width: 18px;
        height: 18px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      /* Uniform desktop content offset matching the 240px sidebar */
      .lt-shell-content {
        flex: 1 1 auto;
        min-width: 0;
        width: 100%;
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }
      @media (min-width: 768px) {
        .lt-shell-content {
          margin-left: 240px !important;
          padding-left: 0 !important;
        }
      }

      /* Uniform filter pill height & alignment */
      .lt-filter-pill {
        height: 36px;
        padding: 0 16px;
        border-radius: 9999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        font-size: 13.5px;
        font-weight: 600;
        line-height: 1;
        white-space: nowrap;
        flex-shrink: 0;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
    `;
    document.head.appendChild(style);
  }

  function mountSidebar() {
    const mount = document.getElementById("lt-shared-sidebar");
    if (!mount) return;
    injectStyles();

    const screen = getCurrentScreen();
    const params = new URLSearchParams(window.location.search);
    const cfg = SCREEN_CONFIG[screen] || SCREEN_CONFIG.local_feed_geo_fenced_radar;
    let activeId = mount.dataset.active || cfg.active;
    if (screen === "local_feed_geo_fenced_radar" && params.get("category") === "services") {
      activeId = "services";
    }

    const navHtml = NAV_ITEMS.map((item) => {
      const active = item.id === activeId;
      const badgeHtml = item.id === "messages" ? `<span class="lt-sb-msg-badge" data-msg-unread-badge="1">0</span>` : "";
      const extraClass = item.id === "messages" ? " lt-sb-messages-trigger" : "";
      return `
        <li>
          <a class="lt-sb-link${active ? " is-active" : ""}${extraClass}" href="#" data-sb-id="${item.id}" aria-current="${active ? "page" : "false"}">
            <span class="material-symbols-outlined">${item.icon}</span>
            <span>${item.label}</span>
            ${badgeHtml}
          </a>
        </li>
      `;
    }).join("");

    let initialAvatar = buildInitialsAvatarSvg("");
    let initialTitle = "Sign In / Account";
    let initialSub = "Sign in to earn Karma";
    let initialBadge = "Barasat";
    try {
      const hasToken = Boolean(localStorage.getItem("localtrust_auth_token"));
      const rawUser = localStorage.getItem("localtrust_auth_user");
      if (hasToken && rawUser) {
        const parsed = JSON.parse(rawUser);
        if (parsed && parsed.name) {
          initialTitle = parsed.name;
          const areaShort = String(parsed.approximateArea || "Barasat").split(",")[0].split("(")[0].trim().slice(0, 14) || "Barasat";
          initialBadge = areaShort;
          initialSub = `${(parsed.karmaPoints ?? 0).toLocaleString()} Karma · ${areaShort}`;
        }
        initialAvatar = (parsed && parsed.avatarUrl) || buildInitialsAvatarSvg(parsed && parsed.name);
      }
    } catch {}

    mount.className = "lt-shell-sidebar";
    mount.setAttribute("aria-label", "Primary navigation");
    mount.innerHTML = `
      <div class="lt-sb-top">
        <div class="lt-sb-brand-row">
          <h1 class="lt-sb-brand">LocalTrust</h1>
          <span class="lt-sb-badge">${initialBadge}</span>
        </div>
        <a class="lt-sb-karma" href="#" title="Open Karma Dashboard">
          <img alt="User Karma Avatar" data-user-avatar="1" src="${initialAvatar}" />
          <div style="min-width:0;flex:1;">
            <div class="lt-sb-karma-title">${initialTitle}</div>
            <div class="lt-sb-karma-sub">${initialSub}</div>
          </div>
        </a>
      </div>

      <ul class="lt-sb-nav">
        ${navHtml}
      </ul>

      <div class="lt-sb-cta-wrap">
        <button type="button" class="lt-sb-cta">
          <span class="material-symbols-outlined">${cfg.ctaIcon}</span>
          <span>${cfg.ctaLabel}</span>
        </button>
      </div>

      <div class="lt-sb-footer">
        <a class="lt-sb-util lt-sb-auth-trigger" href="#">
          <span class="material-symbols-outlined">login</span>
          <span class="lt-sb-auth-label">Sign In / Account</span>
        </a>
        <a class="lt-sb-util" href="#">
          <span class="material-symbols-outlined">help</span>
          <span>Help</span>
        </a>
        <a class="lt-sb-util" href="#">
          <span class="material-symbols-outlined">shield</span>
          <span>Privacy Policy</span>
        </a>
      </div>
    `;

    // Backdrop for mobile drawer
    let backdrop = document.getElementById("lt-shared-sidebar-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "lt-shared-sidebar-backdrop";
      backdrop.className = "lt-shell-backdrop";
      document.body.appendChild(backdrop);
    }

    function setOpen(open) {
      mount.classList.toggle("lt-open", open);
      backdrop.classList.toggle("lt-open", open);
    }

    backdrop.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });

    window.ltToggleSidebar = () => setOpen(!mount.classList.contains("lt-open"));
    window.ltCloseSidebar = () => setOpen(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountSidebar);
  } else {
    mountSidebar();
  }
})();
