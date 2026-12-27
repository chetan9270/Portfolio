const express = require("express");
const { createContact } = require("../controllers/contact.controller");
const { validate } = require("../middleware/validate.middleware");
const { contactLimiter } = require("../middleware/rateLimit.middleware");
const { createContactSchema } = require("../validators/contact.validator");

const router = express.Router();
router.post("/", contactLimiter, validate(createContactSchema), createContact);

module.exports = router;
