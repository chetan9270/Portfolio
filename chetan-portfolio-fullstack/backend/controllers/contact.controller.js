const Contact = require("../models/Contact");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const { sendContactNotification } = require("../services/email.service");

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_LINKS = 3;
const THANK_YOU = "Thank you! Your message has been received.";

// POST /api/contact
const createContact = async (req, res) => {
  const { website, ...fields } = req.body;

  // Anti-spam 1: honeypot. Bots fill the hidden field; we pretend success and store nothing.
  if (website) return new ApiResponse(201, THANK_YOU).send(res);

  // Anti-spam 2: link stuffing.
  const linkCount = (fields.message.match(/https?:\/\//gi) || []).length;
  if (linkCount > MAX_LINKS) throw new ApiError(400, "Message contains too many links");

  // Anti-spam 3: identical message from the same email in the last 10 minutes.
  const duplicate = await Contact.exists({
    email: fields.email,
    message: fields.message,
    createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
  });
  if (duplicate) return new ApiResponse(201, THANK_YOU).send(res);

  const contact = await Contact.create({ ...fields, ipAddress: req.ip });

  // Email problems never lose the message: the document is already saved.
  const sent = await sendContactNotification(contact);
  if (sent) await Contact.updateOne({ _id: contact._id }, { emailNotificationSent: true });

  new ApiResponse(201, THANK_YOU).send(res);
};

module.exports = { createContact };
