const mongoose = require("mongoose");
const { MongoDBAtlasVectorSearch } = require("@langchain/mongodb");
const env = require("../config/env");
const logger = require("../utils/logger");
const { getEmbeddings } = require("./embedding.service");

// Order used when we need to show the model "everything" in a sensible order.
const TYPE_ORDER = [
  "personal", "education", "skills", "project_overview", "project",
  "experience", "certification", "achievements", "coverage",
];

const getCollection = () => {
  if (mongoose.connection.readyState !== 1) throw new Error("Database is not connected");
  return mongoose.connection.db.collection(env.VECTOR_COLLECTION);
};

const getVectorStore = () =>
  new MongoDBAtlasVectorSearch(getEmbeddings(), {
    collection: getCollection(),
    indexName: env.VECTOR_INDEX_NAME,
    textKey: "text",
    embeddingKey: "embedding",
  });

// Definition of the Atlas Vector Search index.
// "vector" fields are searched by similarity; "filter" fields allow metadata pre-filtering.
const vectorIndexDefinition = () => ({
  fields: [
    { type: "vector", path: "embedding", numDimensions: env.EMBEDDING_DIMENSIONS, similarity: "cosine" },
    { type: "filter", path: "type" },
    { type: "filter", path: "slug" },
  ],
});

const ensureVectorIndex = async () => {
  const db = mongoose.connection.db;
  const exists = await db.listCollections({ name: env.VECTOR_COLLECTION }).toArray();
  if (exists.length === 0) await db.createCollection(env.VECTOR_COLLECTION);

  const collection = db.collection(env.VECTOR_COLLECTION);
  const existing = await collection.listSearchIndexes(env.VECTOR_INDEX_NAME).toArray();
  if (existing.length > 0) return { created: false, queryable: Boolean(existing[0].queryable) };

  await collection.createSearchIndex({
    name: env.VECTOR_INDEX_NAME,
    type: "vectorSearch",
    definition: vectorIndexDefinition(),
  });
  logger.info(`Created vector search index "${env.VECTOR_INDEX_NAME}"`);
  return { created: true, queryable: false };
};

// Atlas needs a minute to build a new index. Poll until it can answer queries.
const waitForIndexReady = async (timeoutMs = 180000) => {
  const collection = getCollection();
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const [index] = await collection.listSearchIndexes(env.VECTOR_INDEX_NAME).toArray();
    if (index?.queryable) return true;
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  return false;
};

const toResult = (doc, score) => ({
  text: doc.pageContent ?? doc.text,
  score,
  metadata: {
    type: doc.metadata?.type ?? doc.type,
    title: doc.metadata?.title ?? doc.title,
    slug: doc.metadata?.slug ?? doc.slug,
  },
});

/**
 * Semantic (meaning-based) search.
 * @param query   natural-language text
 * @param options { k, types: ["project", ...], slug }  -> optional metadata pre-filters
 */
const semanticSearch = async (query, { k = env.RAG_TOP_K, types, slug } = {}) => {
  const preFilter = {};
  if (types?.length) preFilter.type = { $in: types };
  if (slug) preFilter.slug = slug;

  const results = await getVectorStore().similaritySearchWithScore(
    query,
    k,
    Object.keys(preFilter).length > 0 ? { preFilter } : undefined
  );
  return results.map(([doc, score]) => toResult(doc, score));
};

// Plain (non-vector) lookups: exact and cheap, no embeddings needed.
const sortChunks = (docs) =>
  docs.sort(
    (a, b) =>
      TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) ||
      String(a.title).localeCompare(String(b.title)) ||
      (a.chunkIndex ?? 0) - (b.chunkIndex ?? 0)
  );

const findDocuments = async (filter) => {
  const docs = await getCollection().find(filter, { projection: { embedding: 0 } }).toArray();
  return sortChunks(docs).map((d) => toResult(d, null));
};

const getDocumentsBySlug = (slug) => findDocuments({ slug });
const getAllDocuments = () => findDocuments({});
const getDocumentsByType = (type) => findDocuments({ type });

const getStats = async () => {
  const collection = getCollection();
  const total = await collection.countDocuments();
  const byType = await collection.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]).toArray();
  return { total, byType: Object.fromEntries(byType.map((r) => [r._id, r.count])) };
};

module.exports = {
  getCollection,
  getVectorStore,
  ensureVectorIndex,
  waitForIndexReady,
  vectorIndexDefinition,
  semanticSearch,
  getDocumentsBySlug,
  getDocumentsByType,
  getAllDocuments,
  getStats,
};
