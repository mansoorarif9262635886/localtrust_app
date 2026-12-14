const jwt = require("jsonwebtoken");
const User = require("../models/User");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Missing JWT_SECRET environment variable.");
  }
  return secret;
}

function signToken(userId) {
  return jwt.sign({ userId: String(userId) }, getJwtSecret(), {
    expiresIn: "7d",
  });
}

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Authentication required. Please sign in." });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ error: "Invalid authorization token." });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.userId).select("-passwordHash -exactLocation");
    if (!user) {
      return res.status(401).json({ error: "Account not found. Please sign in again." });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError" || err.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Session expired or invalid token. Please sign in again." });
    }
    next(err);
  }
}

module.exports = { requireAuth, signToken };
