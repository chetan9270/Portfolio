const { z } = require("zod");
const { httpUrl, text, hasAtLeastOneField, atLeastOneFieldMessage, clearable } = require("./common");

const certificationFields = z.object({
  title: text(200),
  issuer: text(150),
  issueDate: z.coerce.date(),
  credentialId: text(100),
  credentialUrl: httpUrl,
});

const createCertificationSchema = certificationFields.partial().required({ title: true, issuer: true });
const updateCertificationSchema = certificationFields
  .extend(clearable(certificationFields.shape, ["issueDate", "credentialId", "credentialUrl"]))
  .partial()
  .refine(hasAtLeastOneField, atLeastOneFieldMessage);

module.exports = { createCertificationSchema, updateCertificationSchema };
