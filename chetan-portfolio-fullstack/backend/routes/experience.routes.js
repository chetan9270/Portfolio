const express = require("express");
const { getExperience } = require("../controllers/experience.controller");

const router = express.Router();
router.get("/", getExperience);

module.exports = router;
