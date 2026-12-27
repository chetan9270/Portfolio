const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const { Document } = require("@langchain/core/documents");
const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");

const logger = require("../utils/logger");
const { getVectorStore, getCollection, ensureVectorIndex } = require("./retrieval.service");

const KB_DIR = path.join(__dirname, "..", "knowledge-base");
const CHUNK_SIZE = 900;
const CHUNK_OVERLAP = 120;

// Keys that must NEVER reach the vector database (and therefore never reach the LLM).
const PRIVATE_KEY_PATTERN = /phone|mobile|address|birth|dob|password|secret|token|api_?key|aadhaar|passport|salary/i;
const NOISE_KEY_PATTERN = /^(_id|__v|createdAt|updatedAt|displayOrder|featured|singletonKey)$/;

// ---------- small text helpers ----------
const humanize = (key) =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase().replace(/^./, (c) => c.toUpperCase());

const isEmpty = (v) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

const formatValue = (value) => {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (Array.isArray(value)) {
    const items = value.map(formatValue);
    // Short items read well comma-separated; long sentences read better as a bulleted list.
    return items.some((item) => item.length > 60) ? `\n- ${items.join("\n- ")}` : items.join(", ");
  }
  if (value && typeof value === "object") {
    return Object.entries(value)
      .filter(([k, v]) => !isEmpty(v) && !PRIVATE_KEY_PATTERN.test(k))
      .map(([k, v]) => `${humanize(k)}: ${formatValue(v)}`)
      .join("; ");
  }
  return String(value);
};

// {fullName: "X", interests: ["a","b"]} -> ["Full name: X", "Interests: a, b"]
const toLines = (obj, skip = []) =>
  Object.entries(obj)
    .filter(([k, v]) => !skip.includes(k) && !PRIVATE_KEY_PATTERN.test(k) && !NOISE_KEY_PATTERN.test(k) && !isEmpty(v))
    .map(([k, v]) => `${humanize(k)}: ${formatValue(v)}`);

// A "raw document" is one logical piece of knowledge, before chunking.
const raw = (text, metadata) => ({ text, metadata });

// ---------- converters: structured JSON -> raw documents ----------
const convertPersonal = (personal, gaps) => {
  if (!personal) return [];
  const docs = [
    raw(
      [`About ${personal.fullName || "the portfolio owner"}`, ...toLines(personal, ["knownGaps"])].join("\n"),
      { type: "personal", title: "Personal profile", source: "personal.json", header: `About ${personal.fullName || "the portfolio owner"}` }
    ),
  ];
  if (!isEmpty(personal.knownGaps)) gaps.push(...personal.knownGaps);
  return docs;
};

const convertEducation = (list) =>
  list.map((item) =>
    raw(["Education", ...toLines(item)].join("\n"), {
      type: "education",
      title: item.degree || "Education",
      source: "education.json",
    })
  );

const convertSkills = (list, ownerName) => {
  if (list.length === 0) return [];
  const byCategory = new Map();
  for (const skill of list) {
    const label = skill.level ? `${skill.name} (level: ${skill.level})` : skill.name;
    if (!byCategory.has(skill.category)) byCategory.set(skill.category, []);
    byCategory.get(skill.category).push(label);
  }

  const note = "self-reported technologies explored, not a claim of expert-level proficiency";
  const docs = [...byCategory.entries()].map(([category, names]) =>
    raw(`${ownerName}'s ${category} skills (${note}): ${names.join(", ")}.`, {
      type: "skills",
      title: `Skills: ${category}`,
      source: "skills.json",
    })
  );

  const overview = [...byCategory.entries()].map(([c, names]) => `${c}: ${names.join(", ")}`).join("\n");
  docs.unshift(
    raw(`Overview of all technical skills of ${ownerName} (${note}):\n${overview}`, {
      type: "skills",
      title: "Skills overview",
      source: "skills.json",
    })
  );
  return docs;
};

const PROJECT_FIELDS = [
  ["description", "Description"],
  ["technologies", "Technologies"],
  ["features", "Features"],
  ["domains", "Domains"],
  ["category", "Domains"],
  ["problemStatement", "Problem statement"],
  ["solution", "Solution"],
  ["architecture", "Architecture"],
  ["challenges", "Challenges"],
  ["githubUrl", "GitHub repository"],
  ["liveUrl", "Live demo"],
  ["status", "Status"],
  ["notes", "Notes"],
];
const DEEP_DIVE_FIELDS = [
  ["problemStatement", "problem statement"],
  ["solution", "solution"],
  ["architecture", "architecture"],
  ["challenges", "challenges"],
];

const convertProjects = (list) => {
  const docs = list.map((project) => {
    const lines = [`Project: ${project.title}`];
    for (const [key, label] of PROJECT_FIELDS) {
      if (!isEmpty(project[key])) lines.push(`${label}: ${formatValue(project[key])}`);
    }
    // Explicitly tell the model what is NOT known, so it says "not provided" instead of guessing.
    const missing = DEEP_DIVE_FIELDS.filter(([key]) => isEmpty(project[key])).map(([, label]) => label);
    if (missing.length > 0) {
      lines.push(`Information not provided in the portfolio for this project: ${missing.join(", ")}.`);
    }
    return raw(lines.join("\n"), {
      type: "project",
      title: project.title,
      slug: project.slug,
      source: "projects",
      header: `Project: ${project.title}`,
    });
  });

  if (list.length > 0) {
    const overview = list.map((p, i) => `${i + 1}. ${p.title}: ${p.description}`).join("\n");
    docs.unshift(
      raw(`List of all ${list.length} projects, in order:\n${overview}`, {
        type: "project_overview",
        title: "Projects overview",
        source: "projects",
      })
    );
  }
  return docs;
};

const convertGeneric = (list, type, source) =>
  list.map((item) => {
    const title = item.title || item.name || type;
    return raw([`${humanize(type)}: ${title}`, ...toLines(item)].join("\n"), {
      type,
      title,
      source,
      header: `${humanize(type)}: ${title}`,
    });
  });

/**
 * Pure function (no I/O): knowledge data -> raw documents.
 * Adding a new project/skill/etc. to the data requires NO change here.
 */
const convertKnowledge = (data, ownerName = "the portfolio owner") => {
  const gaps = [];
  const docs = [
    ...convertPersonal(data.personal, gaps),
    ...convertEducation(data.education || []),
    ...convertSkills(data.skills || [], ownerName),
    ...convertProjects(data.projects || []),
    ...convertGeneric(data.experience || [], "experience", "experience"),
    ...convertGeneric(data.certifications || [], "certification", "certifications"),
    ...convertGeneric(data.achievements || [], "achievements", "achievements.json"),
  ];

  const emptySections = [
    ["experience", "Work experience and internships"],
    ["certifications", "Certifications"],
    ["achievements", "Achievements and awards"],
  ]
    .filter(([key]) => isEmpty(data[key]))
    .map(([, label]) => label);

  const allGaps = [...new Set([...gaps, ...emptySections.map((s) => `${s} (no entries added yet)`)])];
  if (allGaps.length > 0) {
    docs.push(
      raw(
        `Information that is NOT available in this portfolio. If a visitor asks about any of these, say that the information is not available:\n- ${allGaps.join("\n- ")}`,
        { type: "coverage", title: "Missing information", source: "coverage" }
      )
    );
  }
  return docs;
};

// ---------- chunking ----------
const splitter = new RecursiveCharacterTextSplitter({ chunkSize: CHUNK_SIZE, chunkOverlap: CHUNK_OVERLAP });

// Splits long documents. Most of ours fit in one chunk; the splitter only acts on long ones.
const toChunks = async (rawDocs) => {
  const chunks = [];
  for (const { text, metadata } of rawDocs) {
    const { header, ...meta } = metadata;
    const pieces = await splitter.splitText(text);
    pieces.forEach((piece, index) => {
      // Later chunks lose the title line, so re-attach it to keep each chunk self-explanatory.
      const content = index > 0 && header ? `${header}\n${piece}` : piece;
      chunks.push(new Document({ pageContent: content, metadata: { ...meta, chunkIndex: index, chunkCount: pieces.length } }));
    });
  }
  return chunks;
};

// ---------- loading ----------
const readJson = async (file, fallback) => {
  try {
    return JSON.parse(await fs.readFile(path.join(KB_DIR, file), "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    throw new Error(`Could not read knowledge-base/${file}: ${err.message}`);
  }
};

const fromDb = async (modelName, sort) => {
  const Model = require(`../models/${modelName}`);
  return Model.find().sort(sort).lean();
};

/**
 * source "json": everything from knowledge-base/*.json
 * source "db"  : skills, projects, experience, certifications from MongoDB (what admins edit);
 *                personal/education/achievements still come from JSON.
 */
const loadKnowledgeData = async (source = "json") => {
  const data = {
    personal: await readJson("personal.json", null),
    education: await readJson("education.json", []),
    achievements: await readJson("achievements.json", []),
  };
  if (source === "db") {
    data.skills = await fromDb("Skill", { category: 1, name: 1 });
    data.projects = await fromDb("Project", { featured: -1, displayOrder: 1 });
    data.experience = await fromDb("Experience", { startDate: -1 });
    data.certifications = await fromDb("Certification", { issueDate: -1 });
  } else {
    data.skills = await readJson("skills.json", []);
    data.projects = await readJson("projects.json", []);
    data.experience = await readJson("experience.json", []);
    data.certifications = await readJson("certifications.json", []);
  }
  return data;
};

const buildChunks = async (source = "json") => {
  const data = await loadKnowledgeData(source);
  return toChunks(convertKnowledge(data, data.personal?.fullName));
};

// ---------- ingestion ----------
const ingestKnowledgeBase = async ({ source = "json", dryRun = false } = {}) => {
  const chunks = await buildChunks(source);
  const byType = chunks.reduce((acc, c) => ({ ...acc, [c.metadata.type]: (acc[c.metadata.type] || 0) + 1 }), {});
  if (dryRun) return { source, chunks: chunks.length, byType, dryRun: true };

  const ingestId = crypto.randomUUID();
  const ingestedAt = new Date();
  chunks.forEach((c) => Object.assign(c.metadata, { ingestId, ingestedAt }));

  // 1) Embed + store the NEW version first ...
  await getVectorStore().addDocuments(chunks);
  // 2) ... and only then delete the OLD version. A failure in step 1 never leaves you with an empty index.
  const { deletedCount } = await getCollection().deleteMany({ ingestId: { $ne: ingestId } });
  // 3) Make sure the Atlas vector index exists.
  const index = await ensureVectorIndex();

  logger.info(`Ingested ${chunks.length} chunks (removed ${deletedCount} old)`);
  return { source, chunks: chunks.length, removedOld: deletedCount, byType, index };
};

module.exports = { convertKnowledge, toChunks, buildChunks, loadKnowledgeData, ingestKnowledgeBase };
