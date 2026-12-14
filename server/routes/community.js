const express = require("express");
const mongoose = require("mongoose");
const ToolItem = require("../models/ToolItem");
const DirectoryBusiness = require("../models/DirectoryBusiness");
const SafetyAlert = require("../models/SafetyAlert");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

const router = express.Router();

const SAFE_USER_FIELDS = "name approximateArea karmaPoints badges";

// ---------- TOOL LIBRARY ----------
// GET /api/tools?category=&search=
router.get("/tools", async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category && category !== "all") {
      filter.category = new RegExp(`^${String(category).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }
    if (search && String(search).trim()) {
      const re = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: re }, { category: re }, { approximateArea: re }];
    }

    const tools = await ToolItem.find(filter)
      .populate("owner", "name approximateArea")
      .populate("currentBorrower", "name approximateArea")
      .lean();

    res.json({
      tools: tools.map((t) => ({
        id: String(t._id),
        name: t.name,
        category: t.category,
        ownerName: t.owner ? t.owner.name : "Barasat Neighbor",
        approximateArea: t.approximateArea || (t.owner && t.owner.approximateArea) || "Nandagarh, Barasat (700124)",
        available: Boolean(t.available),
        borrowDurationDays: t.borrowDurationDays || 2,
        currentBorrower: t.currentBorrower ? { id: String(t.currentBorrower._id), name: t.currentBorrower.name } : null,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/tools (Protected)
router.post("/tools", requireAuth, async (req, res, next) => {
  try {
    const { name, category = "Hand Tools", approximateArea, borrowDurationDays = 2 } = req.body || {};
    if (!name || !String(name).trim()) {
      throw new AppError(400, "Tool name is required.");
    }

    const tool = await ToolItem.create({
      name: String(name).trim(),
      category: String(category).trim(),
      owner: req.user._id,
      approximateArea: String(approximateArea || req.user.approximateArea || "Nandagarh, Barasat (700124)").trim(),
      available: true,
      borrowDurationDays: Math.max(1, Number(borrowDurationDays) || 2),
      currentBorrower: null,
    });

    await tool.populate("owner", "name approximateArea");
    res.status(201).json({
      tool: {
        id: String(tool._id),
        name: tool.name,
        category: tool.category,
        ownerName: tool.owner ? tool.owner.name : req.user.name,
        approximateArea: tool.approximateArea,
        available: tool.available,
        borrowDurationDays: tool.borrowDurationDays,
        currentBorrower: null,
      },
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/tools/:id/borrow (Protected)
router.patch("/tools/:id/borrow", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, "Invalid tool ID.");
    }

    const tool = await ToolItem.findById(req.params.id);
    if (!tool) {
      throw new AppError(404, "Tool item not found.");
    }

    if (tool.available) {
      tool.available = false;
      tool.currentBorrower = req.user._id;
    } else {
      const isBorrower = tool.currentBorrower && String(tool.currentBorrower) === String(req.user._id);
      const isOwner = tool.owner && String(tool.owner) === String(req.user._id);
      if (!isBorrower && !isOwner) {
        throw new AppError(400, "This tool is currently borrowed by another neighbor.");
      }
      tool.available = true;
      tool.currentBorrower = null;
    }

    await tool.save();
    await tool.populate("owner", "name approximateArea");
    await tool.populate("currentBorrower", "name approximateArea");

    res.json({
      tool: {
        id: String(tool._id),
        name: tool.name,
        category: tool.category,
        ownerName: tool.owner ? tool.owner.name : "Barasat Neighbor",
        approximateArea: tool.approximateArea,
        available: tool.available,
        borrowDurationDays: tool.borrowDurationDays,
        currentBorrower: tool.currentBorrower
          ? { id: String(tool.currentBorrower._id), name: tool.currentBorrower.name }
          : null,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---------- LOCAL DIRECTORY ----------
function validateShopImage(rawUrl) {
  const urlStr = String(rawUrl || "").trim();
  if (!urlStr) return "";
  const validDataUri = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(urlStr);
  const validHttpUrl = /^https?:\/\/.+/i.test(urlStr);
  if (!validDataUri && !validHttpUrl) {
    throw new AppError(400, "Invalid shop photo format. Please upload a JPG, PNG, or WebP image.");
  }
  if (urlStr.length > 2500000) {
    throw new AppError(413, "Shop photo payload is too large after compression. Please choose a smaller image.");
  }
  return urlStr;
}

function format12Hour(time24) {
  const m = String(time24 || "").match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return String(time24 || "").trim();
  let h = parseInt(m[1], 10);
  const mins = m[2];
  const suffix = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mins} ${suffix}`;
}

function summarizeWorkingDays(days) {
  const valid = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const list = Array.isArray(days) ? valid.filter((d) => days.includes(d)) : [];
  if (list.length === 7) return "All 7 Days";
  if (list.length === 6 && !list.includes("Sun")) return "Mon–Sat";
  if (list.length === 5 && !list.includes("Sat") && !list.includes("Sun")) return "Mon–Fri";
  return list.length ? list.join(", ") : "Mon–Sat";
}

function buildBusinessAddressSummary({ streetAddress, landmark, locality, pinCode, addressSummary, address }) {
  const parts = [];
  if (streetAddress && String(streetAddress).trim()) parts.push(String(streetAddress).trim());
  if (landmark && String(landmark).trim()) parts.push(String(landmark).trim());
  if (locality && String(locality).trim()) parts.push(String(locality).trim());
  const pin = String(pinCode || "").trim();
  if (parts.length) {
    const joined = parts.join(", ");
    return pin && !joined.includes(pin) ? `${joined} (${pin})` : joined;
  }
  return String(addressSummary || address || "Colony More, Barasat (700124)").trim();
}

function formatBusinessDTO(b) {
  const obj = b.toObject ? b.toObject() : b;
  const is24x7 = Boolean(obj.is24x7);
  const openT = obj.openingTime || "10:00";
  const closeT = obj.closingTime || "21:00";
  const timingsLabel =
    obj.timingsLabel || (is24x7 ? "Open 24/7" : `${format12Hour(openT)} – ${format12Hour(closeT)}`);
  const workingDays = Array.isArray(obj.workingDays) && obj.workingDays.length
    ? obj.workingDays
    : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const workingDaysLabel = obj.workingDaysLabel || summarizeWorkingDays(workingDays);

  return {
    id: String(obj._id),
    name: obj.name,
    category: obj.category || "Local Business",
    description: obj.description || "",
    phone: obj.phone || "",
    imageUrl: obj.imageUrl || "",
    openingTime: openT,
    closingTime: closeT,
    is24x7,
    timingsLabel,
    workingDays,
    workingDaysLabel,
    specialDate: obj.specialDate || "",
    streetAddress: obj.streetAddress || "",
    landmark: obj.landmark || "",
    locality: obj.locality || "",
    pinCode: obj.pinCode || "700124",
    isCooperative: Boolean(obj.isCooperative),
    neighborhood: obj.neighborhood || "Barasat, Kolkata, West Bengal",
    addressSummary: obj.addressSummary || buildBusinessAddressSummary(obj),
    tags: obj.tags || [],
    verified: Boolean(obj.verified),
    ownerId: obj.ownerId ? String(obj.ownerId) : null,
    ownerName: obj.ownerName || "",
    createdAt: obj.createdAt || null,
  };
}

// GET /api/directory?category=&cooperative=true&search=
router.get("/directory", async (req, res, next) => {
  try {
    const { category, cooperative, search } = req.query;
    const filter = {};
    if (category && category !== "all") {
      filter.category = new RegExp(`^${String(category).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }
    if (cooperative === "true" || cooperative === "1") {
      filter.isCooperative = true;
    }
    if (search && String(search).trim()) {
      const re = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { name: re },
        { category: re },
        { addressSummary: re },
        { locality: re },
        { landmark: re },
        { tags: re },
      ];
    }

    const businesses = await DirectoryBusiness.find(filter)
      .sort({ createdAt: -1, verified: -1, name: 1 })
      .lean();
    res.json({
      businesses: businesses.map(formatBusinessDTO),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/directory (Protected — stores ownerId, ownerName, shop image, timings, days/date, structured location)
router.post("/directory", requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const {
      name,
      category = "Home Services",
      description = "",
      phone = "",
      imageUrl = "",
      openingTime = "10:00",
      closingTime = "21:00",
      is24x7 = false,
      timingsLabel,
      workingDays,
      workingDaysLabel,
      specialDate = "",
      streetAddress = "",
      landmark = "",
      locality = "",
      pinCode = "700124",
      isCooperative = false,
      neighborhood,
      addressSummary,
      address,
      tags = [],
    } = body;

    if (!name || !String(name).trim()) {
      throw new AppError(400, "Business name is required.");
    }

    const safeImage = validateShopImage(imageUrl);
    const validDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const cleanedDays = Array.isArray(workingDays) && workingDays.length
      ? validDays.filter((d) => workingDays.includes(d))
      : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const resolved24x7 = Boolean(is24x7);
    const resolvedTimings =
      String(timingsLabel || "").trim() ||
      (resolved24x7 ? "Open 24/7" : `${format12Hour(openingTime)} – ${format12Hour(closingTime)}`);
    const resolvedDaysLabel = String(workingDaysLabel || "").trim() || summarizeWorkingDays(cleanedDays);
    const resolvedAddress = buildBusinessAddressSummary({
      streetAddress,
      landmark,
      locality,
      pinCode,
      addressSummary,
      address,
    });

    const created = await DirectoryBusiness.create({
      name: String(name).trim(),
      category: String(category).trim(),
      description: String(description || "").trim().slice(0, 500),
      phone: String(phone || "").trim().slice(0, 32),
      imageUrl: safeImage,
      openingTime: String(openingTime || "10:00").trim(),
      closingTime: String(closingTime || "21:00").trim(),
      is24x7: resolved24x7,
      timingsLabel: resolvedTimings,
      workingDays: cleanedDays,
      workingDaysLabel: resolvedDaysLabel,
      specialDate: String(specialDate || "").trim().slice(0, 32),
      streetAddress: String(streetAddress || "").trim().slice(0, 160),
      landmark: String(landmark || "").trim().slice(0, 120),
      locality: String(locality || "").trim().slice(0, 100),
      pinCode: String(pinCode || "700124").trim().slice(0, 12),
      isCooperative: Boolean(isCooperative),
      neighborhood: String(neighborhood || req.user.neighborhood || "Barasat, Kolkata, West Bengal").trim(),
      addressSummary: resolvedAddress,
      tags: Array.isArray(tags) ? tags : [],
      verified: true,
      ownerId: req.user._id,
      ownerName: req.user.name,
    });
    res.status(201).json({ business: formatBusinessDTO(created) });
  } catch (err) {
    next(err);
  }
});

// PUT / PATCH /api/directory/:id (Protected — owner-only business update)
async function handleUpdateBusiness(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, "Invalid business ID.");
    }
    const existing = await DirectoryBusiness.findById(req.params.id);
    if (!existing) {
      throw new AppError(404, "Business listing not found.");
    }
    if (!existing.ownerId || String(existing.ownerId) !== String(req.user._id)) {
      throw new AppError(403, "Only the business owner can edit this listing.");
    }

    const body = req.body || {};
    if (body.name !== undefined) {
      const trimmed = String(body.name).trim();
      if (!trimmed) throw new AppError(400, "Business name cannot be empty.");
      existing.name = trimmed;
    }
    if (body.category !== undefined) existing.category = String(body.category).trim() || existing.category;
    if (body.description !== undefined) existing.description = String(body.description).trim().slice(0, 500);
    if (body.phone !== undefined) existing.phone = String(body.phone).trim().slice(0, 32);
    if (body.imageUrl !== undefined) existing.imageUrl = validateShopImage(body.imageUrl);

    if (body.is24x7 !== undefined) existing.is24x7 = Boolean(body.is24x7);
    if (body.openingTime !== undefined) existing.openingTime = String(body.openingTime || "10:00").trim();
    if (body.closingTime !== undefined) existing.closingTime = String(body.closingTime || "21:00").trim();
    if (body.timingsLabel !== undefined && String(body.timingsLabel).trim()) {
      existing.timingsLabel = String(body.timingsLabel).trim();
    } else if (body.is24x7 !== undefined || body.openingTime !== undefined || body.closingTime !== undefined) {
      existing.timingsLabel = existing.is24x7
        ? "Open 24/7"
        : `${format12Hour(existing.openingTime)} – ${format12Hour(existing.closingTime)}`;
    }

    if (Array.isArray(body.workingDays) && body.workingDays.length) {
      const validDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const cleaned = validDays.filter((d) => body.workingDays.includes(d));
      if (cleaned.length) {
        existing.workingDays = cleaned;
        existing.workingDaysLabel = String(body.workingDaysLabel || "").trim() || summarizeWorkingDays(cleaned);
      }
    } else if (body.workingDaysLabel !== undefined && String(body.workingDaysLabel).trim()) {
      existing.workingDaysLabel = String(body.workingDaysLabel).trim();
    }

    if (body.specialDate !== undefined) existing.specialDate = String(body.specialDate || "").trim().slice(0, 32);
    if (body.streetAddress !== undefined) existing.streetAddress = String(body.streetAddress || "").trim().slice(0, 160);
    if (body.landmark !== undefined) existing.landmark = String(body.landmark || "").trim().slice(0, 120);
    if (body.locality !== undefined) existing.locality = String(body.locality || "").trim().slice(0, 100);
    if (body.pinCode !== undefined) existing.pinCode = String(body.pinCode || "700124").trim().slice(0, 12);
    if (body.neighborhood !== undefined && String(body.neighborhood).trim()) {
      existing.neighborhood = String(body.neighborhood).trim();
    }

    existing.addressSummary = buildBusinessAddressSummary({
      streetAddress: existing.streetAddress,
      landmark: existing.landmark,
      locality: existing.locality,
      pinCode: existing.pinCode,
      addressSummary: body.addressSummary,
      address: body.address,
    });
    existing.ownerName = req.user.name;

    await existing.save();
    res.json({ business: formatBusinessDTO(existing) });
  } catch (err) {
    next(err);
  }
}

router.put("/directory/:id", requireAuth, handleUpdateBusiness);
router.patch("/directory/:id", requireAuth, handleUpdateBusiness);

// ---------- SAFETY ALERTS ----------
// GET /api/alerts?severity=&category=
router.get("/alerts", async (req, res, next) => {
  try {
    const { severity, category } = req.query;
    const filter = {};
    if (severity && ["Info", "Moderate", "Severe"].includes(severity)) {
      filter.severity = severity;
    }
    if (category && category !== "all") {
      filter.category = new RegExp(String(category).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }

    const alerts = await SafetyAlert.find(filter).sort({ createdAt: -1 }).lean();
    res.json({
      alerts: alerts.map((a) => ({
        id: String(a._id),
        title: a.title,
        severity: a.severity,
        category: a.category,
        area: a.area,
        details: a.details,
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// ---------- KARMA LEADERBOARD ----------
// GET /api/leaderboard
router.get("/leaderboard", async (req, res, next) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || "20"), 10) || 20));
    const users = await User.find({})
      .select(SAFE_USER_FIELDS)
      .sort({ karmaPoints: -1, createdAt: 1 })
      .limit(limit)
      .lean();

    res.json({
      leaderboard: users.map((u, idx) => ({
        rank: idx + 1,
        id: String(u._id),
        name: u.name,
        approximateArea: u.approximateArea || "Nandagarh, Barasat (700124)",
        karmaPoints: u.karmaPoints || 0,
        badges: u.badges || [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
