const nodemailer = require("nodemailer");
const env = require("../config/env");
const logger = require("../utils/logger");

let transporter;
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE, // true for port 465, false for 587 (STARTTLS)
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return transporter;
};

const oneLine = (value) => String(value || "").replace(/[\r\n]+/g, " ").trim();

/**
 * Emails the portfolio owner about a new contact message.
 * Returns true/false. It NEVER throws: a mail problem must not lose the visitor's message.
 */
const sendContactNotification = async (contact) => {
  if (!env.emailConfigured) {
    logger.warn("SMTP not configured: contact saved without email notification");
    return false;
  }
  try {
    await getTransporter().sendMail({
      from: env.EMAIL_FROM || env.SMTP_USER,
      to: env.CONTACT_RECEIVER_EMAIL,
      replyTo: contact.email, // hitting "Reply" answers the visitor
      subject: `[Portfolio] ${oneLine(contact.subject) || "New contact message"}`.slice(0, 200),
      // Plain text only: visitor-supplied content is never rendered as HTML.
      text: `Name: ${oneLine(contact.name)}\nEmail: ${oneLine(contact.email)}\n\n${contact.message}`,
    });
    return true;
  } catch (err) {
    logger.error("Failed to send contact email:", err.message);
    return false;
  }
};

module.exports = { sendContactNotification };
