const mongoose = require("mongoose");

const toolItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    trim: true,
    index: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  approximateArea: {
    type: String,
    trim: true,
    default: "",
  },
  available: {
    type: Boolean,
    default: true,
    index: true,
  },
  borrowDurationDays: {
    type: Number,
    default: 2,
    min: 1,
  },
  currentBorrower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
});

module.exports = mongoose.model("ToolItem", toolItemSchema);
