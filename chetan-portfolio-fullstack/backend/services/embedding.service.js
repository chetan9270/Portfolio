const { GoogleGenerativeAIEmbeddings } = require("@langchain/google-genai");
const { Embeddings } = require("@langchain/core/embeddings");
const env = require("../config/env");

// Gemini embeddings work best when told WHAT the text is for:
//   RETRIEVAL_DOCUMENT -> text you store      RETRIEVAL_QUERY -> the visitor's question
// A LangChain embeddings object has one taskType, so we keep two and route between them.
class PortfolioEmbeddings extends Embeddings {
  constructor() {
    super({});
    const common = {
      model: env.GEMINI_EMBEDDING_MODEL,
      apiKey: env.GEMINI_API_KEY,
      outputDimensionality: env.EMBEDDING_DIMENSIONS, // must match numDimensions in the Atlas index
    };
    this.documentModel = new GoogleGenerativeAIEmbeddings({ ...common, taskType: "RETRIEVAL_DOCUMENT" });
    this.queryModel = new GoogleGenerativeAIEmbeddings({ ...common, taskType: "RETRIEVAL_QUERY" });
  }

  embedDocuments(texts) {
    return this.documentModel.embedDocuments(texts);
  }

  embedQuery(text) {
    return this.queryModel.embedQuery(text);
  }
}

let instance;
const getEmbeddings = () => {
  if (!instance) instance = new PortfolioEmbeddings();
  return instance;
};

const embedDocuments = (texts) => getEmbeddings().embedDocuments(texts);
const embedQuery = (text) => getEmbeddings().embedQuery(text);

// cos(a, b) = (a . b) / (|a| * |b|)   ->  1 = same direction (similar meaning), 0 = unrelated
const cosineSimilarity = (a, b) => {
  if (a.length !== b.length) throw new Error("Vectors must have the same dimension");
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
};

module.exports = { getEmbeddings, embedDocuments, embedQuery, cosineSimilarity };
