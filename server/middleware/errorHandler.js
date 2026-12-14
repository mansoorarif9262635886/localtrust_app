class AppError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err && err.name === "CastError") {
    return res.status(400).json({
      error: `Invalid identifier for field "${err.path}".`,
    });
  }

  if (err && err.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      error: messages[0] || "Validation failed.",
      details: messages,
    });
  }

  if (err && err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(400).json({
      error: `An account or record with that ${field} already exists.`,
    });
  }

  if (err && (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError")) {
    return res.status(401).json({
      error: "Invalid or expired authentication token.",
    });
  }

  console.error("[LocalTrust API Error]", err);
  res.status(err.statusCode || 500).json({
    error: err.message || "Internal server error.",
  });
}

module.exports = { AppError, notFoundHandler, errorHandler };
