// Loads the knowledge-base JSON into MongoDB (profile, skills, projects).
// DESTRUCTIVE for those three collections, so it refuses to run in production.
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const env = require("../config/env");
const { connectDB } = require("../config/db");
const Profile = require("../models/Profile");
const Skill = require("../models/Skill");
const Project = require("../models/Project");

const readKb = (file) => JSON.parse(fs.readFileSync(path.join(__dirname, "..", "knowledge-base", file), "utf8"));

const seed = async () => {
  if (env.isProduction) throw new Error("Refusing to seed in production.");
  await connectDB();

  const personal = readKb("personal.json");
  const education = readKb("education.json");
  const skillsJson = readKb("skills.json");
  const projectsJson = readKb("projects.json");

  const profile = {
    fullName: personal.fullName,
    headline: personal.headline,
    bio: personal.summary,
    education,
    interests: personal.technicalInterests,
    socialLinks: personal.socialLinks,
  };

  // Skill names are unique in the DB, so skills listed in two categories keep the first.
  const seen = new Set();
  const skills = skillsJson.filter((s) => (seen.has(s.name) ? false : seen.add(s.name)));

  const projects = projectsJson.map(({ domains, notes, featured, ...p }, index) => ({
    ...p,
    category: domains,
    featured: Boolean(featured),
    displayOrder: index + 1,
  }));

  await Promise.all([Profile.deleteMany({}), Skill.deleteMany({}), Project.deleteMany({})]);
  await Profile.create(profile);
  await Skill.insertMany(skills);
  await Project.insertMany(projects);

  console.log(`Seeded: 1 profile, ${skills.length} skills, ${projects.length} projects`);
};

seed()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
