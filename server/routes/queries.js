const express = require("express");
const mongoose = require("mongoose");
const QueryPost = require("../models/QueryPost");
const Response = require("../models/Response");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

const router = express.Router();

const SAFE_USER_FIELDS = "name approximateArea karmaPoints badges avatarUrl";
const VALID_CATEGORIES = ["Services", "Medical", "Tool Library", "General"];
const VALID_RADII = [1, 5, 10];
const PARTICIPATION_KARMA = 10;

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// Deterministic ~180m anonymized area pin for public map display (never exposes raw GPS)
function anonymizeCoords(loc, idStr) {
  if (!loc || !Number.isFinite(loc.lat) || !Number.isFinite(loc.lng)) return null;
  let hash = 0;
  const s = String(idStr || "barasat");
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) | 0;
  const angle = ((Math.abs(hash) % 360) * Math.PI) / 180;
  const offsetDeg = 0.0016; // ~175m privacy offset
  return {
    lat: Number((loc.lat + Math.cos(angle) * offsetDeg).toFixed(4)),
    lng: Number((loc.lng + Math.sin(angle) * offsetDeg).toFixed(4)),
  };
}

function parseCoords(raw) {
  if (!raw || typeof raw !== "object") return null;
  const lat = Number(raw.lat);
  const lng = Number(raw.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

function formatQueryDTO(doc, responsesCount = 0, distanceKm = null) {
  const obj = doc.toObject ? doc.toObject() : doc;
  const authorObj = obj.author && typeof obj.author === "object" ? obj.author : null;
  const karmaReward = obj.isUrgent ? 50 : 25;
  const area =
    obj.approximateArea ||
    (obj.categoryMeta && obj.categoryMeta.neighborhoodArea) ||
    (authorObj && authorObj.approximateArea) ||
    "Kazipara, Barasat (700124)";

  const authorId = authorObj ? String(authorObj._id) : obj.author ? String(obj.author) : "";
  const authorName = (authorObj && authorObj.name) || obj.authorName || "Verified Neighbor";
  const authorAvatar = (authorObj && authorObj.avatarUrl) || obj.authorAvatar || "";
  const authorKarma =
    authorObj && authorObj.karmaPoints != null
      ? Number(authorObj.karmaPoints)
      : Number(obj.authorKarma) || 0;

  return {
    id: String(obj._id),
    _id: String(obj._id),
    category: obj.category,
    title: obj.title,
    description: obj.description,
    radiusKm: obj.radiusKm,
    isUrgent: Boolean(obj.isUrgent),
    categoryMeta: obj.categoryMeta || {},
    status: obj.status,
    author: authorObj
      ? {
          id: String(authorObj._id),
          name: authorObj.name,
          approximateArea: authorObj.approximateArea || "Kazipara, Barasat (700124)",
          karmaPoints: authorKarma,
          avatarUrl: authorAvatar,
          badges: authorObj.badges || [],
        }
      : obj.author,
    authorId,
    authorName,
    authorAvatar,
    authorKarma,
    approximateArea: area,
    neighborhoodArea: area,
    approxCoords: anonymizeCoords(obj.exactLocation, obj._id),
    distanceKm: distanceKm !== null ? Number(distanceKm.toFixed(1)) : null,
    acceptedHelper: obj.acceptedHelper || null,
    karmaReward,
    replies: responsesCount,
    createdAt: obj.createdAt,
  };
}

// GET /api/queries?category=&radius=&urgent=true&search=&lat=&lng=
router.get("/", async (req, res, next) => {
  try {
    const { category, radius, urgent, search, status, lat, lng } = req.query;
    const filter = {};

    if (category && category !== "all" && category !== "All Categories") {
      const matched = VALID_CATEGORIES.find(
        (c) => c.toLowerCase() === String(category).trim().toLowerCase()
      );
      if (matched) filter.category = matched;
    }

    const requestedRadius = radius ? parseInt(String(radius), 10) : null;
    if (requestedRadius && VALID_RADII.includes(requestedRadius)) {
      filter.radiusKm = { $lte: requestedRadius };
    }

    if (urgent === "true" || urgent === "1") {
      filter.isUrgent = true;
    }

    if (status === "Open" || status === "Resolved") {
      filter.status = status;
    }

    if (search && String(search).trim()) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(escaped, "i");
      filter.$or = [{ title: re }, { description: re }, { category: re }, { approximateArea: re }];
    }

    // Read private exactLocation strictly inside the server for distance/radius filtering; never returned raw
    const docs = await QueryPost.find(filter)
      .select("+exactLocation")
      .sort({ isUrgent: -1, createdAt: -1 })
      .populate("author", SAFE_USER_FIELDS)
      .populate("acceptedHelper", SAFE_USER_FIELDS)
      .lean();

    const viewerCoords = parseCoords({ lat, lng });

    const ids = docs.map((d) => d._id);
    const counts = ids.length
      ? await Response.aggregate([
          { $match: { queryId: { $in: ids } } },
          { $group: { _id: "$queryId", count: { $sum: 1 } } },
        ])
      : [];
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const queries = [];
    for (const d of docs) {
      let dist = null;
      if (viewerCoords && d.exactLocation && Number.isFinite(d.exactLocation.lat)) {
        dist = haversineKm(viewerCoords.lat, viewerCoords.lng, d.exactLocation.lat, d.exactLocation.lng);
        if (requestedRadius && VALID_RADII.includes(requestedRadius) && dist > requestedRadius) {
          continue;
        }
      }
      queries.push(formatQueryDTO(d, countMap.get(String(d._id)) || 0, dist));
    }

    res.json({ queries });
  } catch (err) {
    next(err);
  }
});

// GET /api/queries/:id
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, "Invalid query ID.");
    }

    const doc = await QueryPost.findById(req.params.id)
      .select("+exactLocation")
      .populate("author", SAFE_USER_FIELDS)
      .populate("acceptedHelper", SAFE_USER_FIELDS);

    if (!doc) {
      throw new AppError(404, "Query not found.");
    }

    const responses = await Response.find({ queryId: doc._id })
      .sort({ isAcceptedSolution: -1, createdAt: 1 })
      .populate("author", SAFE_USER_FIELDS);

    res.json({
      query: formatQueryDTO(doc, responses.length),
      responses: responses.map((r) => ({
        id: String(r._id),
        queryId: String(r.queryId),
        message: r.message,
        isAcceptedSolution: r.isAcceptedSolution,
        createdAt: r.createdAt,
        author: r.author
          ? {
              id: String(r.author._id),
              name: r.author.name,
              approximateArea: r.author.approximateArea || "Kazipara, Barasat (700124)",
              karmaPoints: r.author.karmaPoints || 0,
              avatarUrl: r.author.avatarUrl || "",
              badges: r.author.badges || [],
            }
          : null,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/queries (Protected)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const {
      category,
      title,
      description,
      radiusKm = 5,
      isUrgent = false,
      categoryMeta = {},
      approximateArea,
      neighborhoodArea,
      exactLocation,
    } = req.body || {};

    if (!VALID_CATEGORIES.includes(category)) {
      throw new AppError(400, `Category must be one of: ${VALID_CATEGORIES.join(", ")}.`);
    }
    if (!title || !String(title).trim()) {
      throw new AppError(400, "Query title is required.");
    }
    if (!description || !String(description).trim()) {
      throw new AppError(400, "Query description is required.");
    }

    const parsedRadius = Number(radiusKm);
    if (!VALID_RADII.includes(parsedRadius)) {
      throw new AppError(400, "radiusKm must be 1, 5, or 10.");
    }

    // Resolve private coordinates (request payload OR user's stored private exactLocation)
    let privateCoords = parseCoords(exactLocation);
    if (!privateCoords) {
      const fullAuthor = await User.findById(req.user._id).select("+exactLocation").lean();
      if (fullAuthor && fullAuthor.exactLocation) {
        privateCoords = parseCoords(fullAuthor.exactLocation);
      }
    }

    const resolvedArea = String(
      approximateArea || neighborhoodArea || req.user.approximateArea || "Kazipara, Barasat (700124)"
    ).trim();

    const safeMeta =
      categoryMeta && typeof categoryMeta === "object" && !Array.isArray(categoryMeta)
        ? { ...categoryMeta }
        : {};
    safeMeta.neighborhoodArea = resolvedArea;

    const created = await QueryPost.create({
      author: req.user._id,
      authorName: req.user.name,
      authorAvatar: req.user.avatarUrl || "",
      authorKarma: req.user.karmaPoints ?? 0,
      category,
      title: String(title).trim(),
      description: String(description).trim(),
      approximateArea: resolvedArea,
      ...(privateCoords ? { exactLocation: privateCoords } : {}),
      radiusKm: parsedRadius,
      isUrgent: Boolean(isUrgent),
      categoryMeta: safeMeta,
      status: "Open",
    });

    // Award initial participation Karma (+10)
    const updatedAuthor = await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { karmaPoints: PARTICIPATION_KARMA } },
      { new: true }
    ).select(SAFE_USER_FIELDS);

    if (updatedAuthor) {
      created.authorKarma = updatedAuthor.karmaPoints;
      await created.save();
    }

    await created.populate("author", SAFE_USER_FIELDS);
    res.status(201).json({
      query: formatQueryDTO(created, 0),
      karmaAwarded: PARTICIPATION_KARMA,
      user: updatedAuthor
        ? {
            id: String(updatedAuthor._id),
            name: updatedAuthor.name,
            email: req.user.email,
            neighborhood: req.user.neighborhood,
            approximateArea: updatedAuthor.approximateArea,
            avatarUrl: updatedAuthor.avatarUrl || "",
            karmaPoints: updatedAuthor.karmaPoints,
            badges: updatedAuthor.badges,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/queries/:id/responses (Protected)
router.post("/:id/responses", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, "Invalid query ID.");
    }

    const { message } = req.body || {};
    if (!message || !String(message).trim()) {
      throw new AppError(400, "Response message is required.");
    }

    const query = await QueryPost.findById(req.params.id);
    if (!query) {
      throw new AppError(404, "Query not found.");
    }

    const reply = await Response.create({
      queryId: query._id,
      author: req.user._id,
      message: String(message).trim(),
    });

    await reply.populate("author", SAFE_USER_FIELDS);
    res.status(201).json({
      response: {
        id: String(reply._id),
        queryId: String(reply.queryId),
        message: reply.message,
        isAcceptedSolution: reply.isAcceptedSolution,
        createdAt: reply.createdAt,
        author: {
          id: String(reply.author._id),
          name: reply.author.name,
          approximateArea: reply.author.approximateArea || "Kazipara, Barasat (700124)",
          karmaPoints: reply.author.karmaPoints || 0,
          avatarUrl: reply.author.avatarUrl || "",
          badges: reply.author.badges || [],
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/queries/:id/resolve (Protected)
router.patch("/:id/resolve", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, "Invalid query ID.");
    }

    const query = await QueryPost.findById(req.params.id).select("+exactLocation");
    if (!query) {
      throw new AppError(404, "Query not found.");
    }

    const wasAlreadyResolved = query.status === "Resolved";
    const { responseId, acceptedHelper } = req.body || {};

    let acceptedResponse = null;
    if (responseId && mongoose.isValidObjectId(responseId)) {
      acceptedResponse = await Response.findOne({ _id: responseId, queryId: query._id });
    } else {
      acceptedResponse = await Response.findOne({ queryId: query._id }).sort({ createdAt: -1 });
    }

    let helperId = null;
    if (acceptedHelper && mongoose.isValidObjectId(acceptedHelper)) {
      helperId = acceptedHelper;
    } else if (acceptedResponse && acceptedResponse.author) {
      helperId = acceptedResponse.author;
    } else {
      helperId = req.user._id;
    }

    query.status = "Resolved";
    query.acceptedHelper = helperId;
    await query.save();

    if (acceptedResponse) {
      acceptedResponse.isAcceptedSolution = true;
      await acceptedResponse.save();
    }

    let karmaAwarded = 0;
    let helper = null;
    if (!wasAlreadyResolved && helperId) {
      karmaAwarded = query.isUrgent ? 50 : 25;
      helper = await User.findByIdAndUpdate(
        helperId,
        { $inc: { karmaPoints: karmaAwarded } },
        { new: true }
      ).select(SAFE_USER_FIELDS);
    } else if (helperId) {
      helper = await User.findById(helperId).select(SAFE_USER_FIELDS);
    }

    await query.populate("author", SAFE_USER_FIELDS);
    await query.populate("acceptedHelper", SAFE_USER_FIELDS);
    const responseCount = await Response.countDocuments({ queryId: query._id });

    res.json({
      query: formatQueryDTO(query, responseCount),
      karmaAwarded,
      helper,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/queries/:id (Protected — owner-only post deletion)
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, "Invalid query ID.");
    }

    const query = await QueryPost.findById(req.params.id);
    if (!query) {
      throw new AppError(404, "Query not found.");
    }

    if (!query.author || String(query.author) !== String(req.user._id)) {
      throw new AppError(403, "Only the creator of this query can delete it.");
    }

    await Response.deleteMany({ queryId: query._id });
    await QueryPost.deleteOne({ _id: query._id });

    res.json({
      deleted: true,
      id: String(query._id),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
