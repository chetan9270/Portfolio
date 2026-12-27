// Builds the RAG knowledge base: JSON/DB -> documents -> chunks -> embeddings -> Atlas.
//   npm run ingest            (source: knowledge-base/*.json)
//   npm run ingest:db         (skills/projects/experience/certifications from MongoDB)
//   node scripts/ingest.js --dry-run     (shows the chunks, calls no APIs, writes nothing)
const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const { ingestKnowledgeBase, buildChunks } = require("../services/ingestion.service");
const { waitForIndexReady } = require("../services/retrieval.service");

const args = process.argv.slice(2);
const source = args.includes("--source=db") ? "db" : "json";
const dryRun = args.includes("--dry-run");

const run = async () => {
  if (source === "db" || !dryRun) await connectDB();

  if (dryRun) {
    const chunks = await buildChunks(source);
    chunks.forEach((c, i) => {
      console.log(`\n--- #${i + 1} [${c.metadata.type}] ${c.metadata.title} (${c.pageContent.length} chars)`);
      console.log(c.pageContent);
    });
    console.log(`\nDry run: ${chunks.length} chunks would be ingested. Nothing was written.`);
    return;
  }

  console.log(`Ingesting from "${source}" ...`);
  const result = await ingestKnowledgeBase({ source });
  console.log("Result:", JSON.stringify(result, null, 2));

  if (!result.index.queryable) {
    console.log("Waiting for the Atlas vector index to become READY (can take 1-2 minutes) ...");
    const ready = await waitForIndexReady();
    console.log(ready ? "Index is READY." : "Index is still building. Check Atlas > Search & Vector Search.");
  }
};

run()
  .catch((err) => {
    console.error("Ingestion failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
