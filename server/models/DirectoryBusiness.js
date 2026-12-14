const mongoose = require("mongoose");

const directoryBusinessSchema = new mongoose.Schema({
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
  isCooperative: {
    type: Boolean,
    default: false,
  },
  neighborhood: {
    type: String,
    trim: true,
    index: true,
  },
  addressSummary: {
    type: String,
    trim: true,
    default: "",
  },
  tags: {
    type: [String],
    default: [],
  },
  verified: {
    type: Boolean,
    default: true,
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    index: true,
  },
  ownerName: {
    type: String,
    trim: true,
    default: "",
  },
  description: {
    type: String,
    trim: true,
    default: "",
  },
  phone: {
    type: String,
    trim: true,
    default: "",
  },
  imageUrl: {
    type: String,
    default: "",
  },
  openingTime: {
    type: String,
    trim: true,
    default: "10:00",
  },
  closingTime: {
    type: String,
    trim: true,
    default: "21:00",
  },
  is24x7: {
    type: Boolean,
    default: false,
  },
  timingsLabel: {
    type: String,
    trim: true,
    default: "10:00 AM – 9:00 PM",
  },
  workingDays: {
    type: [String],
    default: () => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  },
  workingDaysLabel: {
    type: String,
    trim: true,
    default: "Mon–Sat",
  },
  specialDate: {
    type: String,
    trim: true,
    default: "",
  },
  streetAddress: {
    type: String,
    trim: true,
    default: "",
  },
  landmark: {
    type: String,
    trim: true,
    default: "",
  },
  locality: {
    type: String,
    trim: true,
    default: "",
  },
  pinCode: {
    type: String,
    trim: true,
    default: "700124",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("DirectoryBusiness", directoryBusinessSchema);
