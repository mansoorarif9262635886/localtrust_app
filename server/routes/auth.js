const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { requireAuth, signToken } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

const router = express.Router();

function sanitizeUser(userDoc) {
  return {
    id: String(userDoc._id),
    name: userDoc.name,
    email: userDoc.email,
    neighborhood: userDoc.neighborhood,
    approximateArea: userDoc.approximateArea,
    phone: userDoc.phone || "",
    bio: userDoc.bio || "",
    defaultRadiusKm: userDoc.defaultRadiusKm || 5,
    avatarUrl: userDoc.avatarUrl || "",
    showExactLocation: Boolean(userDoc.showExactLocation),
    allowDirectMessages: userDoc.allowDirectMessages !== false,
    karmaPoints: userDoc.karmaPoints ?? 0,
    badges: userDoc.badges || [],
    createdAt: userDoc.createdAt,
  };
}

function parseExactLocation(loc) {
  if (!loc || typeof loc !== "object") return null;
  const lat = Number(loc.lat);
  const lng = Number(loc.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, neighborhood, approximateArea, exactLocation } = req.body || {};

    if (!name || !String(name).trim()) {
      throw new AppError(400, "Full name is required.");
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      throw new AppError(400, "A valid email address is required.");
    }
    if (!password || String(password).length < 6) {
      throw new AppError(400, "Password must be at least 6 characters.");
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError(400, "An account with this email already exists.");
    }

    const parsedCoords = parseExactLocation(exactLocation);
    const passwordHash = await bcrypt.hash(String(password), 10);

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      neighborhood: String(neighborhood || "Barasat, Kolkata, West Bengal").trim(),
      approximateArea: String(approximateArea || "Kazipara, Barasat (700124)").trim(),
      ...(parsedCoords ? { exactLocation: parsedCoords } : {}),
      karmaPoints: 50,
      badges: ["Verified Neighbor"],
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password, approximateArea, neighborhood, exactLocation } = req.body || {};
    if (!email || !password) {
      throw new AppError(400, "Email and password are required.");
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
    if (!user) {
      throw new AppError(401, "Invalid email or password.");
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      throw new AppError(401, "Invalid email or password.");
    }

    // Optionally refresh detected location on login if client provided it
    const parsedCoords = parseExactLocation(exactLocation);
    let dirty = false;
    if (parsedCoords) {
      user.exactLocation = parsedCoords;
      dirty = true;
    }
    if (approximateArea && String(approximateArea).trim()) {
      user.approximateArea = String(approximateArea).trim();
      dirty = true;
    }
    if (neighborhood && String(neighborhood).trim()) {
      user.neighborhood = String(neighborhood).trim();
      dirty = true;
    }
    if (dirty) await user.save();

    const token = signToken(user._id);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/auth/location (Protected — stores private GPS & readable approximate locality)
router.patch("/location", requireAuth, async (req, res, next) => {
  try {
    const { lat, lng, approximateArea, neighborhood } = req.body || {};
    const update = {};

    if (lat !== undefined || lng !== undefined) {
      const parsed = parseExactLocation({ lat, lng });
      if (!parsed) {
        throw new AppError(400, "Valid numeric lat (-90..90) and lng (-180..180) are required.");
      }
      update.exactLocation = parsed;
    }

    if (approximateArea !== undefined && String(approximateArea).trim()) {
      update.approximateArea = String(approximateArea).trim();
    }
    if (neighborhood !== undefined && String(neighborhood).trim()) {
      update.neighborhood = String(neighborhood).trim();
    }

    if (Object.keys(update).length === 0) {
      throw new AppError(400, "Provide approximateArea and/or valid coordinates to update location.");
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: update },
      { new: true, runValidators: true }
    ).select("-passwordHash -exactLocation");

    if (!user) {
      throw new AppError(404, "User not found.");
    }

    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// PATCH/PUT /api/auth/profile & /api/users/me (Protected — updates editable user profile, DP & preferences)
async function handleProfileUpdate(req, res, next) {
  try {
    const {
      name,
      email,
      approximateArea,
      neighborhood,
      phone,
      bio,
      defaultRadiusKm,
      exactLocation,
      avatarUrl,
      showExactLocation,
      allowDirectMessages,
    } = req.body || {};
    const update = {};

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed) throw new AppError(400, "Name cannot be empty.");
      update.name = trimmed;
    }
    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new AppError(400, "Please provide a valid email address.");
      }
      const conflict = await User.findOne({ email: normalizedEmail, _id: { $ne: req.user._id } });
      if (conflict) throw new AppError(400, "That email is already used by another account.");
      update.email = normalizedEmail;
    }
    if (approximateArea !== undefined) {
      update.approximateArea = String(approximateArea).trim();
    }
    if (neighborhood !== undefined && String(neighborhood).trim()) {
      update.neighborhood = String(neighborhood).trim();
    }
    if (phone !== undefined) {
      update.phone = String(phone).trim().slice(0, 32);
    }
    if (bio !== undefined) {
      update.bio = String(bio).trim().slice(0, 300);
    }
    if (defaultRadiusKm !== undefined) {
      const r = Number(defaultRadiusKm);
      if (![1, 5, 10].includes(r)) throw new AppError(400, "defaultRadiusKm must be 1, 5, or 10.");
      update.defaultRadiusKm = r;
    }
    if (avatarUrl !== undefined) {
      const urlStr = String(avatarUrl || "").trim();
      if (urlStr) {
        const validDataUri = /^data:image\/(jpeg|jpg|png|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(urlStr);
        const validHttpUrl = /^https?:\/\/.+/i.test(urlStr);
        if (!validDataUri && !validHttpUrl) {
          throw new AppError(400, "Invalid profile picture format. Please upload a JPG, PNG, GIF, or WebP image.");
        }
        if (urlStr.length > 750000) {
          throw new AppError(413, "Compressed profile picture is still too large. Please choose a smaller image.");
        }
      }
      update.avatarUrl = urlStr;
    }
    if (showExactLocation !== undefined) {
      update.showExactLocation = Boolean(showExactLocation);
    }
    if (allowDirectMessages !== undefined) {
      update.allowDirectMessages = Boolean(allowDirectMessages);
    }
    if (exactLocation !== undefined) {
      const parsed = parseExactLocation(exactLocation);
      if (parsed) update.exactLocation = parsed;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: update },
      { new: true, runValidators: true }
    ).select("-passwordHash -exactLocation");

    if (!user) throw new AppError(404, "User not found.");
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

router.patch("/profile", requireAuth, handleProfileUpdate);
router.put("/profile", requireAuth, handleProfileUpdate);
router.patch("/me", requireAuth, handleProfileUpdate);
router.put("/me", requireAuth, handleProfileUpdate);

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-passwordHash -exactLocation");
    if (!user) {
      throw new AppError(404, "User profile not found.");
    }
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
