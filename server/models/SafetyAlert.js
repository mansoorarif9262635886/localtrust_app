const mongoose = require("mongoose");

const safetyAlertSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  severity: {
    type: String,
    enum: ["Info", "Moderate", "Severe"],
    default: "Info",
    index: true,
  },
  category: {
    type: String,
    trim: true,
    index: true,
  },
  area: {
    type: String,
    trim: true,
  },
  details: {
    type: String,
    required: true,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

module.exports = mongoose.model("SafetyAlert", safetyAlertSchema);
