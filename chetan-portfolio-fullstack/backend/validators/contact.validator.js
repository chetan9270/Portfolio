const { z } = require("zod");
const { text } = require("./common");

const createContactSchema = z.object({
  name: text(100),
  email: z.email(),
  subject: text(150).optional(),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
  // Honeypot: hidden in the real form. Humans leave it empty, bots fill it in.
  website: z.string().max(200).optional(),
});

module.exports = { createContactSchema };
