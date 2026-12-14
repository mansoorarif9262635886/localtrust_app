const express = require("express");
const mongoose = require("mongoose");
const Message = require("../models/Message");
const DirectoryBusiness = require("../models/DirectoryBusiness");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

const router = express.Router();

function formatMessageDTO(doc) {
  const m = doc.toObject ? doc.toObject() : doc;
  return {
    id: String(m._id),
    threadId: m.threadId,
    businessId: String(m.businessId),
    businessName: m.businessName,
    ownerId: String(m.ownerId),
    ownerName: m.ownerName || "",
    customerId: String(m.customerId),
    customerName: m.customerName || "",
    senderId: String(m.senderId),
    senderName: m.senderName,
    receiverId: String(m.receiverId),
    receiverName: m.receiverName || "",
    text: m.text,
    read: Boolean(m.read),
    createdAt: m.createdAt,
  };
}

// POST /api/messages (Protected — send initial or follow-up message to a business owner)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { businessId, businessName, receiverId, text } = req.body || {};
    const trimmedText = String(text || "").trim();
    if (!trimmedText) {
      throw new AppError(400, "Message text is required.");
    }
    if (trimmedText.length > 2000) {
      throw new AppError(400, "Message cannot exceed 2000 characters.");
    }

    let business = null;
    if (businessId && mongoose.isValidObjectId(businessId)) {
      business = await DirectoryBusiness.findById(businessId).lean();
    }
    if (!business && businessName && String(businessName).trim()) {
      const escaped = String(businessName).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      business = await DirectoryBusiness.findOne({ name: new RegExp(`^${escaped}$`, "i") }).lean();
    }

    const resolvedBizId = business
      ? String(business._id)
      : String(businessId || businessName || "local-business")
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-");
    const resolvedBizName = business
      ? business.name
      : String(businessName || "Local Business").trim();

    let targetOwnerId = (business && business.ownerId) || null;
    let targetOwnerName = (business && business.ownerName) || "";

    if (!targetOwnerId && receiverId && mongoose.isValidObjectId(receiverId)) {
      targetOwnerId = receiverId;
    }

    // Fallback for legacy seeded directory cards without an assigned ownerId: pick a real user in DB
    if (!targetOwnerId) {
      const fallbackOwner =
        (await User.findOne({ _id: { $ne: req.user._id } }).sort({ karmaPoints: -1 }).lean()) ||
        (await User.findById(req.user._id).lean());
      if (!fallbackOwner) {
        throw new AppError(404, "Business owner account not found.");
      }
      targetOwnerId = fallbackOwner._id;
      targetOwnerName = fallbackOwner.name;
      // Backfill on the business document so subsequent messages route to the same owner
      if (business && business._id) {
        await DirectoryBusiness.updateOne(
          { _id: business._id, ownerId: null },
          { $set: { ownerId: fallbackOwner._id, ownerName: fallbackOwner.name } }
        ).catch(() => {});
      }
    }

    const ownerDoc = await User.findById(targetOwnerId).select("name").lean();
    if (!ownerDoc) {
      throw new AppError(404, "Business owner account no longer exists.");
    }
    const finalOwnerName = targetOwnerName || ownerDoc.name;

    const senderIdStr = String(req.user._id);
    const ownerIdStr = String(ownerDoc._id);

    // Determine customer & receiver
    let finalReceiverId = ownerDoc._id;
    let finalReceiverName = finalOwnerName;
    let finalCustomerId = req.user._id;
    let finalCustomerName = req.user.name;

    if (senderIdStr === ownerIdStr && receiverId && mongoose.isValidObjectId(receiverId)) {
      const custDoc = await User.findById(receiverId).select("name").lean();
      if (custDoc) {
        finalReceiverId = custDoc._id;
        finalReceiverName = custDoc.name;
        finalCustomerId = custDoc._id;
        finalCustomerName = custDoc.name;
      }
    }

    const threadId = `${resolvedBizId}_${String(finalCustomerId)}`;

    const created = await Message.create({
      threadId,
      businessId: resolvedBizId,
      businessName: resolvedBizName,
      ownerId: ownerDoc._id,
      ownerName: finalOwnerName,
      customerId: finalCustomerId,
      customerName: finalCustomerName,
      senderId: req.user._id,
      senderName: req.user.name,
      receiverId: finalReceiverId,
      receiverName: finalReceiverName,
      text: trimmedText,
      read: String(finalReceiverId) === senderIdStr,
    });

    res.status(201).json({
      threadId,
      message: formatMessageDTO(created),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/messages/inbox (Protected — returns threads grouped by business + totalUnread)
router.get("/inbox", requireAuth, async (req, res, next) => {
  try {
    const meId = String(req.user._id);
    const docs = await Message.find({
      $or: [{ receiverId: req.user._id }, { senderId: req.user._id }],
    })
      .sort({ createdAt: 1 })
      .lean();

    const threadMap = new Map();
    let totalUnread = 0;

    for (const d of docs) {
      const dto = formatMessageDTO(d);
      const isIncomingUnread = dto.receiverId === meId && !dto.read;
      if (isIncomingUnread) totalUnread += 1;

      if (!threadMap.has(dto.threadId)) {
        const isOwnerView = dto.ownerId === meId;
        const counterpartyId = isOwnerView ? dto.customerId : dto.ownerId;
        const counterpartyName = isOwnerView
          ? dto.customerName || (dto.senderId !== meId ? dto.senderName : dto.receiverName) || "Neighbor"
          : dto.ownerName || (dto.senderId !== meId ? dto.senderName : dto.receiverName) || dto.businessName;

        threadMap.set(dto.threadId, {
          threadId: dto.threadId,
          businessId: dto.businessId,
          businessName: dto.businessName,
          ownerId: dto.ownerId,
          ownerName: dto.ownerName,
          customerId: dto.customerId,
          customerName: dto.customerName,
          counterpartyId,
          counterpartyName,
          isOwnerView,
          unreadCount: 0,
          lastMessage: dto.text,
          lastMessageAt: dto.createdAt,
          messages: [],
        });
      }

      const thread = threadMap.get(dto.threadId);
      thread.messages.push(dto);
      thread.lastMessage = dto.text;
      thread.lastMessageAt = dto.createdAt;
      if (isIncomingUnread) thread.unreadCount += 1;
    }

    const threads = Array.from(threadMap.values()).sort(
      (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    );

    // Group threads by business for clean business-owner inbox presentation
    const groupMap = new Map();
    for (const t of threads) {
      const key = `${t.businessId}::${t.businessName}`;
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          businessId: t.businessId,
          businessName: t.businessName,
          isOwnerView: t.isOwnerView,
          unreadCount: 0,
          threads: [],
        });
      }
      const g = groupMap.get(key);
      g.threads.push(t);
      g.unreadCount += t.unreadCount;
    }

    res.json({
      userId: meId,
      totalUnread,
      threads,
      businessGroups: Array.from(groupMap.values()),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/messages/:threadId/reply (Protected — reply inside an existing thread)
router.post("/:threadId/reply", requireAuth, async (req, res, next) => {
  try {
    const threadId = String(req.params.threadId || "").trim();
    const trimmedText = String((req.body && req.body.text) || "").trim();
    if (!threadId) {
      throw new AppError(400, "Invalid thread ID.");
    }
    if (!trimmedText) {
      throw new AppError(400, "Reply message cannot be empty.");
    }
    if (trimmedText.length > 2000) {
      throw new AppError(400, "Reply cannot exceed 2000 characters.");
    }

    const latest = await Message.findOne({ threadId }).sort({ createdAt: -1 }).lean();
    if (!latest) {
      throw new AppError(404, "Conversation thread not found.");
    }

    const meId = String(req.user._id);
    const ownerIdStr = String(latest.ownerId);
    const customerIdStr = String(latest.customerId);
    const isParticipant =
      meId === ownerIdStr ||
      meId === customerIdStr ||
      meId === String(latest.senderId) ||
      meId === String(latest.receiverId);

    if (!isParticipant) {
      throw new AppError(403, "You are not a participant in this conversation.");
    }

    const isOwnerReplying = meId === ownerIdStr;
    const receiverId = isOwnerReplying ? latest.customerId : latest.ownerId;
    const receiverName = isOwnerReplying
      ? latest.customerName || "Neighbor"
      : latest.ownerName || latest.businessName;

    // Mark any unread incoming messages in this thread as read upon reply
    await Message.updateMany(
      { threadId, receiverId: req.user._id, read: false },
      { $set: { read: true } }
    );

    const reply = await Message.create({
      threadId,
      businessId: latest.businessId,
      businessName: latest.businessName,
      ownerId: latest.ownerId,
      ownerName: latest.ownerName,
      customerId: latest.customerId,
      customerName: latest.customerName,
      senderId: req.user._id,
      senderName: req.user.name,
      receiverId,
      receiverName,
      text: trimmedText,
      read: String(receiverId) === meId,
    });

    res.status(201).json({
      threadId,
      message: formatMessageDTO(reply),
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/messages/:threadId/read (Protected — mark all incoming messages in thread as read)
router.patch("/:threadId/read", requireAuth, async (req, res, next) => {
  try {
    const threadId = String(req.params.threadId || "").trim();
    if (!threadId) {
      throw new AppError(400, "Invalid thread ID.");
    }

    const result = await Message.updateMany(
      { threadId, receiverId: req.user._id, read: false },
      { $set: { read: true } }
    );

    const totalUnread = await Message.countDocuments({
      receiverId: req.user._id,
      read: false,
    });

    res.json({
      threadId,
      modifiedCount: result.modifiedCount || 0,
      totalUnread,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
