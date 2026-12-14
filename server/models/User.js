const mongoose = require("mongoose");

const exactLocationSchema = new mongoose.Schema(
  {
    lat: { type: Number, default: 22.7248 },
    lng: { type: Number, default: 88.4789 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
    select: false,
  },
  neighborhood: {
    type: String,
    trim: true,
    default: "Barasat, Kolkata, West Bengal",
  },
  approximateArea: {
    type: String,
    trim: true,
    default: "Nandagarh, Barasat (700124)",
  },
  exactLocation: {
    type: exactLocationSchema,
    default: () => ({ lat: 22.7248, lng: 88.4789 }),
    select: false,
  },
  phone: {
    type: String,
    trim: true,
    default: "",
  },
  bio: {
    type: String,
    trim: true,
    maxlength: 300,
    default: "",
  },
  defaultRadiusKm: {
    type: Number,
    enum: [1, 5, 10],
    default: 5,
  },
  avatarUrl: {
    type: String,
    default: "",
  },
  showExactLocation: {
    type: Boolean,
    default: false,
  },
  allowDirectMessages: {
    type: Boolean,
    default: true,
  },
  karmaPoints: {
    type: Number,
    default: 0,
    min: 0,
  },
  badges: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.set("toJSON", {
  transform(_doc, ret) {
    delete ret.passwordHash;
    delete ret.exactLocation;
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema);
