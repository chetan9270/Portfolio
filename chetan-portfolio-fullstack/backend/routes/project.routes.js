const express = require("express");
const { getProjects, getProject } = require("../controllers/project.controller");
const { validateObjectId } = require("../middleware/validate.middleware");

const router = express.Router();
router.get("/", getProjects);
router.get("/:id", validateObjectId(), getProject);

module.exports = router;
