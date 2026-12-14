(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LocalTrustData = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const DEFAULT_REGION = "Barasat, Kolkata, West Bengal";
  const DEFAULT_AREA = "Kazipara, Barasat (700124)";
  const DEFAULT_MAP_CENTER = {
    lat: 22.7248,
    lng: 88.4789,
    city: "Barasat, Kolkata, West Bengal",
    pinCode: "700124",
  };

  const LOCAL_NEIGHBORHOODS = [
    "Nandagarh, Barasat (700124)",
    "Kazipara, Barasat (700124)",
    "Banamalipur, Barasat (700124)",
    "Ramkrishnapur, Barasat (700125)",
    "Kalikapur, Barasat (700124)",
    "Colony More, Barasat (700124)",
    "Madhyamgram (700129)",
    "Salt Lake Sector V, Kolkata (700091)",
  ];

  const VALID_CATEGORIES = ["Services", "Medical", "Tool Library", "General"];
  const VALID_RADII = [1, 5, 10];
  const VALID_STATUSES = ["Open", "Resolved"];

  const DEFAULT_KARMA_BY_CATEGORY = {
    Services: 20,
    Medical: 30,
    "Tool Library": 15,
    General: 10,
  };

  function normalizeCategory(raw) {
    const val = String(raw || "").trim().toLowerCase();
    if (val === "services" || val === "service") return "Services";
    if (val === "medical" || val === "health") return "Medical";
    if (val === "tool_library" || val === "tool library" || val === "tools") return "Tool Library";
    return "General";
  }

  function normalizeRadiusKm(raw) {
    if (typeof raw === "number" && VALID_RADII.includes(raw)) return raw;
    const parsed = parseInt(String(raw || ""), 10);
    if (VALID_RADII.includes(parsed)) return parsed;
    return 5;
  }

  function normalizeQueryPost(raw = {}) {
    const category = normalizeCategory(raw.category || raw.categoryKey);
    const radiusKm = normalizeRadiusKm(raw.radiusKm ?? raw.radius);
    const isUrgent = Boolean(raw.isUrgent ?? raw.urgent ?? false);
    const status = VALID_STATUSES.includes(raw.status) ? raw.status : "Open";

    let categoryMeta = raw.categoryMeta && typeof raw.categoryMeta === "object" ? { ...raw.categoryMeta } : {};
    if (!Object.keys(categoryMeta).length && raw.quickMeta) {
      categoryMeta = { summary: String(raw.quickMeta) };
    }

    // Approximate area only — never store or expose exact GPS coordinates
    const approxParts = [raw.neighborhoodArea || raw.area || DEFAULT_AREA];
    if (raw.landmark && !String(approxParts[0]).includes(raw.landmark)) {
      approxParts.push(raw.landmark);
    }
    const neighborhoodArea = String(raw.neighborhoodArea || approxParts.join(" · ")).trim();

    const baseKarma = DEFAULT_KARMA_BY_CATEGORY[category] || 15;
    const karmaReward = Number.isFinite(Number(raw.karmaReward))
      ? Number(raw.karmaReward)
      : baseKarma + (isUrgent ? 10 : 0);

    let createdAt = raw.createdAt;
    if (typeof createdAt === "number") {
      createdAt = new Date(createdAt).toISOString();
    } else if (!createdAt) {
      createdAt = new Date().toISOString();
    }

    const authorObj = raw.author && typeof raw.author === "object" ? raw.author : null;
    const authorId = String(raw.authorId || (authorObj && (authorObj.id || authorObj._id)) || (typeof raw.author === "string" ? raw.author : "") || "");
    const authorName = String(raw.authorName || (authorObj && authorObj.name) || "Verified Neighbor").trim();
    const authorAvatar = String(raw.authorAvatar || (authorObj && authorObj.avatarUrl) || "");
    const authorKarma = Number.isFinite(Number(raw.authorKarma ?? (authorObj && authorObj.karmaPoints)))
      ? Number(raw.authorKarma ?? (authorObj && authorObj.karmaPoints))
      : 0;

    return {
      id: String(raw.id || raw._id || `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`),
      category,
      title: String(raw.title || "").trim(),
      description: String(raw.description ?? raw.details ?? "").trim(),
      radiusKm,
      isUrgent,
      categoryMeta,
      status,
      authorId,
      authorName,
      authorAvatar,
      authorKarma,
      approximateArea: neighborhoodArea,
      neighborhoodArea,
      karmaReward,
      createdAt,
      replies: Number.isFinite(Number(raw.replies)) ? Number(raw.replies) : 0,
      voiceNote: Boolean(raw.voiceNote),
    };
  }

  function formatCategoryMeta(category, meta = {}) {
    if (!meta || typeof meta !== "object") return "";
    if (meta.summary) return String(meta.summary);
    if (category === "Services") {
      return [meta.serviceType, meta.timeWindow].filter(Boolean).join(" · ");
    }
    if (category === "Medical") {
      return [meta.supportType, meta.urgencyNote].filter(Boolean).join(" · ");
    }
    if (category === "Tool Library") {
      return [meta.itemNeeded, meta.borrowDuration].filter(Boolean).join(" · ");
    }
    if (category === "General") {
      return meta.topicTag || "";
    }
    return Object.values(meta).filter(Boolean).join(" · ");
  }

  const now = Date.now();
  const INITIAL_QUERY_POSTS = [
    normalizeQueryPost({
      id: "seed_q_1",
      category: "General",
      title: "Lost Golden Retriever near Colony More",
      description:
        "Has anyone seen a male Golden Retriever near Colony More / Vidyasagar Stadium in Barasat? He slipped his collar about an hour ago. Very friendly.",
      radiusKm: 1,
      isUrgent: true,
      categoryMeta: { topicTag: "Lost & Found" },
      status: "Open",
      authorName: "Subhajit Das",
      neighborhoodArea: "Colony More, Barasat (700124)",
      karmaReward: 25,
      createdAt: new Date(now - 15 * 60 * 1000).toISOString(),
      replies: 12,
    }),
    normalizeQueryPost({
      id: "seed_q_2",
      category: "Services",
      title: "Need Plumber ASAP in Kazipara",
      description:
        "Kitchen sink pipe is leaking badly underneath. Looking for a reliable Barasat plumber who can come by this afternoon.",
      radiusKm: 5,
      isUrgent: false,
      categoryMeta: { serviceType: "Plumbing", timeWindow: "Today" },
      status: "Open",
      authorName: "Ritam Chatterjee",
      neighborhoodArea: "Kazipara, Barasat (700124)",
      karmaReward: 20,
      createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      replies: 4,
    }),
    normalizeQueryPost({
      id: "seed_q_3",
      category: "General",
      title: "Weekend Kids Playgroup at Nabapally Park",
      description:
        "Looking to start a weekly Saturday morning playgroup for toddlers (2-4 years) at Nabapally Park, Banamalipur, Barasat. Anyone interested?",
      radiusKm: 5,
      isUrgent: false,
      categoryMeta: { topicTag: "Event", subTag: "Playdate" },
      status: "Open",
      authorName: "Poulomi Ghosh",
      neighborhoodArea: "Banamalipur, Barasat (700124)",
      karmaReward: 10,
      createdAt: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
      replies: 8,
    }),
    normalizeQueryPost({
      id: "seed_q_4",
      category: "Medical",
      title: "Medicine Pickup from Champadali More",
      description:
        "Currently down with viral fever and need someone to pick up a prescription from Apollo Pharmacy near Champadali More, Barasat. Will reimburse via UPI.",
      radiusKm: 1,
      isUrgent: false,
      categoryMeta: { supportType: "Medicine pickup", urgencyNote: "Before 8 PM" },
      status: "Open",
      authorName: "Moumita Sen",
      neighborhoodArea: "Ramkrishnapur, Barasat (700125)",
      karmaReward: 30,
      createdAt: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
      replies: 1,
    }),
  ];

  const INITIAL_TOOLS = [
    {
      id: "tool_1",
      name: "Petrol Lawnmower (53 cm)",
      category: "Lawn & Garden",
      ownerName: "Ritam Chatterjee",
      approximateArea: "0.3 km · Banamalipur, Barasat",
      available: true,
      statusLabel: "Available",
      borrowDurationDays: 2,
      description: "Self-propelled 53 cm garden mower with freshly sharpened blade. Includes spare fuel can.",
    },
    {
      id: "tool_2",
      name: "6 m Aluminium Extension Ladder",
      category: "Ladders & Reach",
      ownerName: "Moumita Sen",
      approximateArea: "0.6 km · Ramkrishnapur, Barasat",
      available: false,
      statusLabel: "Due tomorrow",
      borrowDurationDays: 2,
      description: "Lightweight aluminium extension ladder with non-slip feet, great for terrace and roof drain cleaning.",
    },
    {
      id: "tool_3",
      name: "High-Pressure Washer (140 Bar)",
      category: "Power & Cleaning",
      ownerName: "Subhajit Das",
      approximateArea: "0.5 km · Kazipara, Barasat",
      available: true,
      statusLabel: "Available",
      borrowDurationDays: 3,
      description: "Electric 140 Bar courtyard & two-wheeler washer with 4 quick-connect spray nozzles.",
    },
    {
      id: "tool_4",
      name: "120-Piece Metric Socket & Wrench Set",
      category: "Hand Tools",
      ownerName: "Ananya Roy",
      approximateArea: "0.4 km · Nandagarh, Barasat",
      available: true,
      statusLabel: "Available",
      borrowDurationDays: 3,
      description: "Complete metric ratchet kit in hard carrying case for scooter, cycle, and household repairs.",
    },
  ];

  const INITIAL_DIRECTORY_BUSINESSES = [
    {
      id: "biz_1",
      name: "Barasat Home Plumbing & Sanitary",
      category: "Home Services",
      isCooperative: false,
      neighborhood: "Barasat, Kolkata, West Bengal",
      addressSummary: "1.2 km · Colony More, Barasat (700124)",
      phone: "+91 98300 41256",
      tags: ["Emergency", "24/7", "Licensed"],
      verified: true,
      rating: 4.8,
      priceNote: "Visit charge starting at ₹250",
    },
    {
      id: "biz_2",
      name: "Nabapally Organic & Spice Co-op",
      category: "Food & Drink",
      isCooperative: true,
      neighborhood: "Barasat, Kolkata, West Bengal",
      addressSummary: "0.8 km · Banamalipur, Barasat (700124)",
      phone: "+91 98311 72840",
      tags: ["Cooperative", "Fresh Produce", "UPI Accepted"],
      verified: true,
      rating: 4.7,
      priceNote: "Open until 9 PM",
    },
    {
      id: "biz_3",
      name: "Kazipara Electronics & AC Care",
      category: "Retail",
      isCooperative: false,
      neighborhood: "Barasat, Kolkata, West Bengal",
      addressSummary: "1.6 km · Kazipara, Barasat (700124)",
      phone: "+91 98304 55912",
      tags: ["AC & Inverter", "Mobile Repair", "Same-Day Visit"],
      verified: true,
      rating: 4.9,
      priceNote: "Free Inspection · Starts ₹300",
    },
    {
      id: "biz_4",
      name: "Barasat Seba Pharmacy & Diagnostics",
      category: "Health",
      isCooperative: true,
      neighborhood: "Barasat, Kolkata, West Bengal",
      addressSummary: "1.1 km · Champadali More, Barasat (700124)",
      phone: "+91 90072 18430",
      tags: ["24x7 Pharmacy", "Home Sample", "Senior Discount"],
      verified: true,
      rating: 5.0,
      priceNote: "Home delivery within 30 mins",
    },
  ];

  const INITIAL_SAFETY_ALERTS = [
    {
      id: "alert_1",
      title: "Heavy Monsoon Rain & Waterlogging Alert",
      severity: "Severe",
      category: "Weather",
      area: "Jessore Road & Colony More, Barasat (700124)",
      details:
        "IMD Kolkata & West Bengal Disaster Management have issued an orange alert for heavy rainfall and gusts up to 65 km/h until 8:00 PM. Expect waterlogging near Colony More underpass.",
      createdAt: new Date(now - 20 * 60 * 1000).toISOString(),
    },
    {
      id: "alert_2",
      title: "WBSEDCL Scheduled Feeder Maintenance",
      severity: "Moderate",
      category: "Traffic/Security",
      area: "Banamalipur & Kazipara, Barasat (700124)",
      details:
        "Planned 11 kV line maintenance by WBSEDCL Barasat Division from 2:00 PM to 4:30 PM. Keep inverters charged; helpline 19121.",
      createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "alert_3",
      title: "Traffic Diversion near Champadali More",
      severity: "Info",
      category: "Traffic/Security",
      area: "Taki Road & Champadali More, Barasat (700124)",
      details:
        "Barasat Municipality drainage desilting work in progress on Taki Road stretch. Light vehicles diverted via Krishnanagar Road until tomorrow morning.",
      createdAt: new Date(now - 4 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const INITIAL_LEADERBOARD = [
    { id: "u_1", name: "Subhajit Das", approximateArea: "Kazipara, Barasat (700124)", badgeTier: "Neighborhood Guardian", contributions: 42, karmaPoints: 2480 },
    { id: "u_2", name: "Ritam Chatterjee", approximateArea: "Banamalipur, Barasat (700124)", badgeTier: "Tool Library Champion", contributions: 36, karmaPoints: 2150 },
    { id: "u_3", name: "Moumita Sen", approximateArea: "Ramkrishnapur, Barasat (700125)", badgeTier: "Trusted Local Hero", contributions: 29, karmaPoints: 1840 },
    { id: "u_4", name: "Ananya Roy", approximateArea: "Nandagarh, Barasat (700124)", badgeTier: "Trusted Local Hero", contributions: 21, karmaPoints: 1250 },
    { id: "u_5", name: "Debashis Pal", approximateArea: "Kalikapur, Barasat (700124)", badgeTier: "Helpful Neighbor", contributions: 18, karmaPoints: 640 },
  ];

  return {
    DEFAULT_REGION,
    DEFAULT_AREA,
    DEFAULT_MAP_CENTER,
    LOCAL_NEIGHBORHOODS,
    VALID_CATEGORIES,
    VALID_RADII,
    VALID_STATUSES,
    normalizeCategory,
    normalizeRadiusKm,
    normalizeQueryPost,
    formatCategoryMeta,
    INITIAL_QUERY_POSTS,
    INITIAL_TOOLS,
    INITIAL_DIRECTORY_BUSINESSES,
    INITIAL_SAFETY_ALERTS,
    INITIAL_LEADERBOARD,
  };
});
