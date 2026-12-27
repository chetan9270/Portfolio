const { z } = require("zod");

// Only http(s) URLs. Blocks "javascript:alert(1)" style links (XSS when rendered as <a href>).
const httpUrl = z.url({ protocol: /^https?$/ });

const text = (max) => z.string().trim().min(1).max(max);
const textList = (maxItems, maxLength) => z.array(text(maxLength)).max(maxItems);

// For PUT bodies: reject `{}` so an update always changes something.
const hasAtLeastOneField = (data) => Object.keys(data).length > 0;
const atLeastOneFieldMessage = { message: "Provide at least one field to update" };

// For update schemas: lets the listed optional fields be `null`, which means "clear this field".
const clearable = (shape, keys) => Object.fromEntries(keys.map((key) => [key, shape[key].nullable()]));

module.exports = { httpUrl, text, textList, hasAtLeastOneField, atLeastOneFieldMessage, clearable };
