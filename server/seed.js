require("dotenv").config();
const bcrypt = require("bcryptjs");
const { connectDB, disconnectDB } = require("./config/db");
const {
  User,
  QueryPost,
  Response,
  ToolItem,
  DirectoryBusiness,
  SafetyAlert,
} = require("./models");

async function seedDatabase({ reset = false } = {}) {
  await connectDB();

  if (reset) {
    console.log("--reset enabled: clearing existing collections before re-seeding Barasat, Kolkata data...");
    await Promise.all([
      Response.deleteMany({}),
      QueryPost.deleteMany({}),
      ToolItem.deleteMany({}),
      DirectoryBusiness.deleteMany({}),
      SafetyAlert.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  // 1. Users (idempotent — Barasat, Kolkata, West Bengal defaults)
  let users = await User.find({}).lean();
  if (users.length === 0) {
    const demoHash = await bcrypt.hash("password123", 10);
    const createdUsers = await User.insertMany([
      {
        name: "Ananya Roy",
        email: "demo@localtrust.org",
        passwordHash: demoHash,
        neighborhood: "Barasat, Kolkata, West Bengal",
        approximateArea: "Kazipara, Barasat (700124)",
        exactLocation: { lat: 22.7248, lng: 88.4789 },
        karmaPoints: 1250,
        badges: ["Trusted Local Hero", "Verified Neighbor"],
      },
      {
        name: "Moumita Das",
        email: "moumita@localtrust.org",
        passwordHash: demoHash,
        neighborhood: "Barasat, Kolkata, West Bengal",
        approximateArea: "Colony More, Barasat (700124)",
        exactLocation: { lat: 22.7286, lng: 88.4832 },
        karmaPoints: 2480,
        badges: ["Neighborhood Guardian", "First Responder"],
      },
      {
        name: "Sourav Sen",
        email: "sourav@localtrust.org",
        passwordHash: demoHash,
        neighborhood: "Barasat, Kolkata, West Bengal",
        approximateArea: "Banamalipur, Barasat (700124)",
        exactLocation: { lat: 22.7211, lng: 88.4815 },
        karmaPoints: 2150,
        badges: ["Tool Library Champion", "Verified Neighbor"],
      },
      {
        name: "Debashis Roy",
        email: "debashis@localtrust.org",
        passwordHash: demoHash,
        neighborhood: "Barasat, Kolkata, West Bengal",
        approximateArea: "Ramkrishnapur, Barasat (700125)",
        exactLocation: { lat: 22.7192, lng: 88.4728 },
        karmaPoints: 1840,
        badges: ["Trusted Local Hero"],
      },
      {
        name: "Rituparna Ghosh",
        email: "rituparna@localtrust.org",
        passwordHash: demoHash,
        neighborhood: "Barasat, Kolkata, West Bengal",
        approximateArea: "Nandagarh, Barasat (700124)",
        exactLocation: { lat: 22.7261, lng: 88.4754 },
        karmaPoints: 1520,
        badges: ["Helpful Neighbor", "Verified Neighbor"],
      },
    ]);
    users = createdUsers;
    console.log(`Seeded ${createdUsers.length} Barasat demo users (demo@localtrust.org / password123).`);
  } else {
    console.log(`Skipping Users seed (${users.length} already exist). Run with --reset to clear and re-seed.`);
  }

  const [ananya, moumita, sourav, debashis] = users;
  const now = Date.now();

  // 2. QueryPosts & Responses (idempotent)
  if ((await QueryPost.countDocuments()) === 0) {
    const createdQueries = await QueryPost.insertMany([
      {
        author: moumita._id,
        category: "General",
        title: "Lost Golden Retriever near Colony More",
        description:
          "Has anyone spotted a friendly male Golden Retriever near Colony More / Vidyasagar Stadium in Barasat? He slipped his collar about an hour ago.",
        radiusKm: 1,
        isUrgent: true,
        categoryMeta: { topicTag: "Lost & Found", neighborhoodArea: "Colony More, Barasat (700124)" },
        status: "Open",
        createdAt: new Date(now - 15 * 60 * 1000),
      },
      {
        author: sourav._id,
        category: "Services",
        title: "Need Plumber ASAP in Kazipara",
        description:
          "Kitchen sink inlet pipe is leaking badly. Looking for a reliable Barasat plumber who can visit this afternoon.",
        radiusKm: 5,
        isUrgent: false,
        categoryMeta: { serviceType: "Plumbing", timeWindow: "Today", neighborhoodArea: "Kazipara, Barasat (700124)" },
        status: "Open",
        createdAt: new Date(now - 2 * 60 * 60 * 1000),
      },
      {
        author: debashis._id,
        category: "Medical",
        title: "Medicine Pickup from Champadali More",
        description:
          "Down with viral fever and need someone to pick up a prescription from Apollo Pharmacy near Champadali More before 8 PM. Will reimburse via UPI.",
        radiusKm: 1,
        isUrgent: false,
        categoryMeta: { supportType: "Medicine pickup", urgencyNote: "Before 8 PM", neighborhoodArea: "Ramkrishnapur, Barasat (700125)" },
        status: "Open",
        createdAt: new Date(now - 5 * 60 * 60 * 1000),
      },
      {
        author: ananya._id,
        category: "Tool Library",
        title: "Borrowing a cordless drill for Saturday",
        description:
          "Installing wall shelves in our Kazipara flat this Saturday morning. Just need a 20V drill with concrete bits for 3–4 hours.",
        radiusKm: 5,
        isUrgent: false,
        categoryMeta: { itemNeeded: "Drill", borrowDuration: "1 day", neighborhoodArea: "Kazipara, Barasat (700124)" },
        status: "Open",
        createdAt: new Date(now - 8 * 60 * 60 * 1000),
      },
    ]);
    console.log(`Seeded ${createdQueries.length} query posts.`);

    if ((await Response.countDocuments()) === 0 && createdQueries.length >= 2) {
      await Response.insertMany([
        {
          queryId: createdQueries[1]._id,
          author: moumita._id,
          message: "Barasat Home Plumbing near Colony More fixed our kitchen valve the same evening for ₹350 — super dependable!",
          isAcceptedSolution: false,
        },
        {
          queryId: createdQueries[0]._id,
          author: debashis._id,
          message: "Just saw a friendly golden retriever near Nabapally Park 5 minutes ago! Heading there with some water.",
          isAcceptedSolution: false,
        },
      ]);
      console.log("Seeded 2 initial thread responses.");
    }
  } else {
    console.log("Skipping QueryPosts seed (already populated).");
  }

  // 3. ToolItems (idempotent — metric units, Barasat areas)
  if ((await ToolItem.countDocuments()) === 0) {
    const tools = await ToolItem.insertMany([
      {
        name: "Petrol Lawnmower (53 cm)",
        category: "Lawn & Garden",
        owner: sourav._id,
        approximateArea: "0.3 km · Banamalipur, Barasat",
        available: true,
        borrowDurationDays: 2,
      },
      {
        name: "6 m Aluminium Extension Ladder",
        category: "Ladders & Reach",
        owner: debashis._id,
        approximateArea: "0.6 km · Ramkrishnapur, Barasat",
        available: false,
        borrowDurationDays: 2,
        currentBorrower: ananya._id,
      },
      {
        name: "High-Pressure Washer (140 Bar)",
        category: "Power & Cleaning",
        owner: moumita._id,
        approximateArea: "0.5 km · Kazipara, Barasat",
        available: true,
        borrowDurationDays: 3,
      },
      {
        name: "120-Piece Metric Socket & Wrench Set",
        category: "Hand Tools",
        owner: ananya._id,
        approximateArea: "0.4 km · Nandagarh, Barasat",
        available: true,
        borrowDurationDays: 3,
      },
      {
        name: "Cordless Hedge Trimmer",
        category: "Lawn & Garden",
        owner: moumita._id,
        approximateArea: "0.9 km · Kalikapur, Barasat",
        available: true,
        borrowDurationDays: 2,
      },
      {
        name: "20V Cordless Drill & Driver Kit",
        category: "Power & Cleaning",
        owner: sourav._id,
        approximateArea: "0.2 km · Colony More, Barasat",
        available: true,
        borrowDurationDays: 2,
      },
    ]);
    console.log(`Seeded ${tools.length} tool library items.`);
  } else {
    console.log("Skipping ToolItems seed (already populated).");
  }

  // 4. DirectoryBusinesses (idempotent — Barasat / Kolkata local shops & co-ops)
  if ((await DirectoryBusiness.countDocuments()) === 0) {
    const biz = await DirectoryBusiness.insertMany([
      {
        name: "Barasat Home Plumbing & Sanitary",
        category: "Home Services",
        isCooperative: false,
        neighborhood: "Barasat, Kolkata, West Bengal",
        addressSummary: "1.2 km · Colony More, Barasat (700124)",
        tags: ["Emergency", "24/7", "Licensed"],
        verified: true,
      },
      {
        name: "Nabapally Organic & Spice Co-op",
        category: "Food & Drink",
        isCooperative: true,
        neighborhood: "Barasat, Kolkata, West Bengal",
        addressSummary: "0.8 km · Banamalipur, Barasat (700124)",
        tags: ["Cooperative", "Fresh Produce", "UPI Accepted"],
        verified: true,
      },
      {
        name: "Kazipara Electronics & AC Care",
        category: "Retail",
        isCooperative: false,
        neighborhood: "Barasat, Kolkata, West Bengal",
        addressSummary: "1.6 km · Kazipara, Barasat (700124)",
        tags: ["AC Repair", "Inverter & UPS", "Same-Day Visit"],
        verified: true,
      },
      {
        name: "Barasat Seba Pharmacy & Diagnostics",
        category: "Health",
        isCooperative: true,
        neighborhood: "Barasat, Kolkata, West Bengal",
        addressSummary: "1.1 km · Champadali More, Barasat (700124)",
        tags: ["24x7 Pharmacy", "Home Sample", "Senior Discount"],
        verified: true,
      },
    ]);
    console.log(`Seeded ${biz.length} directory businesses.`);
  } else {
    console.log("Skipping DirectoryBusinesses seed (already populated).");
  }

  // 5. SafetyAlerts (idempotent — West Bengal / Barasat civic alerts)
  if ((await SafetyAlert.countDocuments()) === 0) {
    const alerts = await SafetyAlert.insertMany([
      {
        title: "Heavy Monsoon Rain & Waterlogging Alert",
        severity: "Severe",
        category: "Weather",
        area: "Jessore Road & Colony More, Barasat (700124)",
        details:
          "IMD Kolkata & West Bengal Disaster Management have issued an orange alert for heavy rainfall and gusts up to 65 km/h until 8:00 PM. Expect ankle-deep waterlogging near Colony More underpass.",
        createdAt: new Date(now - 20 * 60 * 1000),
      },
      {
        title: "WBSEDCL Scheduled Feeder Maintenance",
        severity: "Moderate",
        category: "Traffic/Security",
        area: "Banamalipur & Kazipara, Barasat (700124)",
        details:
          "Planned 11 kV line maintenance by WBSEDCL Barasat Division from 2:00 PM to 4:30 PM. Keep inverters and phones charged; helpline 19121.",
        createdAt: new Date(now - 2 * 60 * 60 * 1000),
      },
      {
        title: "Traffic Diversion near Champadali More",
        severity: "Info",
        category: "Traffic/Security",
        area: "Taki Road & Champadali More, Barasat (700124)",
        details:
          "Barasat Municipality drainage desilting work in progress on Taki Road stretch. Light vehicles diverted via Krishnanagar Road until tomorrow morning.",
        createdAt: new Date(now - 4 * 60 * 60 * 1000),
      },
    ]);
    console.log(`Seeded ${alerts.length} safety alerts.`);
  } else {
    console.log("Skipping SafetyAlerts seed (already populated).");
  }

  console.log("LocalTrust Barasat, Kolkata database seed complete.");
}

const resetFlag = process.argv.includes("--reset");
seedDatabase({ reset: resetFlag })
  .then(() => disconnectDB())
  .then(() => process.exit(0))
  .catch(async (err) => {
    console.error("Seed failed:", err);
    await disconnectDB();
    process.exit(1);
  });
