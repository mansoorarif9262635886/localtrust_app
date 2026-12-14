const mongoose = require("mongoose");

const privateCoordsSchema = new mongoose.Schema(
  {
    lat: { type: Number },
    lng: { type: Number },
  },
  { _id: false }
);

const queryPostSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  authorName: {
    type: String,
    trim: true,
    default: "",
  },
  authorAvatar: {
    type: String,
    default: "",
  },
  authorKarma: {
    type: Number,
    default: 0,
  },
  category: {
    type: String,
    enum: ["Services", "Medical", "Tool Library", "General"],
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  approximateArea: {
    type: String,
    trim: true,
    default: "Kazipara, Barasat (700124)",
  },
  exactLocation: {
    type: privateCoordsSchema,
    select: false,
  },
  radiusKm: {
    type: Number,
    enum: [1, 5, 10],
    default: 5,
  },
  isUrgent: {
    type: Boolean,
    default: false,
    index: true,
  },
  categoryMeta: {
    type: mongoose.Schema.Types.Mixed,
    default: () => ({ neighborhoodArea: "Kazipara, Barasat (700124)" }),
  },
  status: {
    type: String,
    enum: ["Open", "Resolved"],
    default: "Open",
    index: true,
  },
  acceptedHelper: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

queryPostSchema.set("toJSON", {
  transform(_doc, ret) {
    delete ret.exactLocation;
    return ret;
  },
});

module.exports = mongoose.model("QueryPost", queryPostSchema);
