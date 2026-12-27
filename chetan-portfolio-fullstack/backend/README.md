# AI-Powered Interactive Developer Portfolio: Backend

Node.js + Express 5 + MongoDB Atlas + LangChain.js + Google Gemini. Visitors chat with an assistant that answers **only** from your real portfolio data (RAG), never invents projects or experience, and says "not available" when it doesn't know.

## 1. Quick start (Windows PowerShell)

```powershell
cd ai-portfolio-backend
npm install
Copy-Item .env.example .env      # then edit .env (see section 2)
npm run seed                     # loads profile/skills/projects into MongoDB
npm run ingest                   # builds the AI knowledge base (embeddings + vector index)
npm run dev                      # http://localhost:5000/api/health
```

`npm run ingest:dry` shows exactly what would be sent to the AI without calling any API. Run it first to check your data.

## 2. Configure `.env`

| Variable | What to put |
|---|---|
| `MONGODB_URI` | Atlas connection string, with `/ai-portfolio` before the `?` |
| `GEMINI_API_KEY` | From https://aistudio.google.com (backend only, never in the frontend) |
| `JWT_SECRET` | 32+ random chars: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLIENT_URLS` | Your frontend origins, comma-separated (e.g. `http://localhost:5173`) |
| `SMTP_*`, `CONTACT_RECEIVER_EMAIL` | Optional. Without them, contact messages are still saved |

All other variables have safe defaults (see `.env.example`). The app refuses to start if `MONGODB_URI`, `GEMINI_API_KEY` or `JWT_SECRET` is missing.

## 3. MongoDB Atlas checklist

1. Free **M0** cluster, a database user, and your IP under **Network Access**.
2. `npm run ingest` creates the vector index automatically and waits until it is READY (1 to 2 minutes the first time).
3. If automatic creation fails (some tiers/drivers), create it by hand in Atlas: **Search & Vector Search → Create → Vector Search → JSON editor**, database `ai-portfolio`, collection `knowledge_vectors`, index name `portfolio_vector_index`:

```json
{
  "fields": [
    { "type": "vector", "path": "embedding", "numDimensions": 768, "similarity": "cosine" },
    { "type": "filter", "path": "type" },
    { "type": "filter", "path": "slug" }
  ]
}
```

`numDimensions` must equal `EMBEDDING_DIMENSIONS` (768). If a chat returns "no portfolio information loaded", the index is usually still building or `npm run ingest` hasn't run.

## 4. Architecture

```
Visitor question
   -> Express (helmet, CORS, rate limits, body limit, Zod validation, input sanitizing)
   -> chat.controller (thin)
   -> rag.service
        1. injection guard (pattern check, no LLM call if flagged)
        2. load last N messages of the session (MongoDB ChatSession)
        3. rewrite follow-ups into a standalone question (only if history exists)
        4. retrieval.service: embed question -> Atlas $vectorSearch (+ metadata filters)
        5. prompts.js: rules (system) + <context> + <question> (human)
        6. ai.service: Gemini via LangChain.js, with timeout
        7. redact secrets from the output, save the exchange
   -> { success, answer, sessionId, sources }
```

```
config/        env + database connection
models/        8 Mongoose schemas
validators/    Zod schemas (one per resource)
controllers/   thin HTTP handlers
routes/        public routes and /api/admin routes
services/      ai, embedding, retrieval, ingestion, rag, prompts, session, email
middleware/    auth (JWT + roles), validate, sanitize, rate limits, errors
knowledge-base/ your portfolio facts as JSON (the AI's source of truth)
scripts/       seed, ingest
postman/       importable collection of every endpoint (manual API checks)
```

## 5. API reference

Base URL `http://localhost:5000/api`. Success responses: `{ success, message, data }`. Errors: `{ success:false, message, errors? }`.

**Public**

| Method | Path | Notes |
|---|---|---|
| GET | `/health` | status, DB state, uptime |
| GET | `/profile`, `/skills?category=`, `/experience`, `/certifications` | |
| GET | `/projects?featured=true&technology=react`, `/projects/:id` | |
| POST | `/contact` | rate limited (3/hour/IP), honeypot field `website` |
| POST | `/chat` | `{ question, sessionId?, language?: "en"\|"hi" }` |
| POST | `/chat/resume` | same body, resume-style answers, no private data |
| POST | `/chat/recommend` | `{ interests }` |
| POST | `/chat/recruiter` | recruiter overview |
| POST | `/chat/project/:projectId` | slug (`chainsetu`) or MongoDB id |
| GET | `/chat/history/:sessionId` | |

**Admin** (JWT required, `Authorization: Bearer <token>`)

| Method | Path |
|---|---|
| POST | `/admin/register`: open only while **no admin exists**; afterwards superadmin only |
| POST | `/admin/login` |
| GET | `/admin/me`, `/admin/contacts` |
| PUT | `/admin/profile` |
| POST/PUT/DELETE | `/admin/skills[/:id]`, `/admin/projects[/:id]`, `/admin/experience[/:id]`, `/admin/certifications[/:id]` |
| POST | `/admin/knowledge/reindex` `{ "source": "db" }`: make the chatbot learn changes |

Chat example:

```json
POST /api/chat
{ "question": "Tell me about Chetan" }

200
{ "success": true, "answer": "Chetan Bachhav is ...", "sessionId": "b7d1...", "sources": [{ "type": "personal", "title": "Personal profile" }] }
```

Send the returned `sessionId` back on the next request to enable follow-ups ("Explain the first one").

## 6. Keeping the AI's knowledge up to date

Everything the AI knows lives in `knowledge-base/*.json` (or MongoDB, via the admin APIs). **No code changes are needed to add a project.**

- **Edit JSON** (`projects.json`, `experience.json`, `achievements.json`, optional `certifications.json`), then `npm run ingest`.
- **Or use the admin API** to add/edit projects, skills, experience, certifications, then `POST /api/admin/knowledge/reindex` (or `npm run ingest:db`). In `db` mode, skills/projects/experience/certifications come from MongoDB and personal info/education/achievements from JSON.
- Fields you don't fill in (project architecture, challenges, experience, certifications...) are automatically recorded as **"not provided"**, so the assistant says so instead of guessing.
- Personal fields whose names look private (`phone`, `address`, `dob`, `salary`, `password`...) are stripped before embedding.
- `personal.json` → `knownGaps` lists things visitors may ask about that you have not published (e.g. internship availability). Edit it as your portfolio grows.

## 7. Security summary

Helmet headers, strict CORS allow-list, 10 KB body limit, Zod validation on every write, NoSQL-operator key rejection, URL scheme allow-list (no `javascript:` links), bcrypt (cost 12) password hashing, JWT pinned to HS256 with admin re-checked in the DB on every request, role-based access control, uniform login errors, rate limits (global, chat per minute and hour, contact, login), LLM timeout and output-token cap, centralized error handling that hides internals in production, and TTL cleanup of chat sessions after 30 days.

**Prompt-injection defense, three layers:** (1) regex guard blocks obvious override/extraction attempts before any LLM call; (2) hardened system prompt plus delimiter-wrapped `<context>`/`<question>` that visitors cannot close early; (3) output redaction of API keys, JWTs and connection strings. No defense is perfect, so there are also no secrets in the prompt for a model to leak.

## 8. Deploy on Render

1. Push to GitHub (`.env` is git-ignored).
2. Render → **New → Blueprint** → pick the repo (uses `render.yaml`), or create a Node web service: build `npm ci`, start `npm start`, health check `/api/health`.
3. Set env vars: `MONGODB_URI`, `GEMINI_API_KEY`, `CLIENT_URLS` (your deployed frontend URL), optional SMTP ones. `JWT_SECRET` is generated for you.
4. Atlas → **Network Access**: Render's IPs change, so allow `0.0.0.0/0` for the free tier, and rely on a strong DB password.
5. Once live, from your computer (with the same `.env` values): `npm run seed` (first time only) and `npm run ingest`.
6. Create your admin: `POST /api/admin/register` once. After that, registration is locked.
7. The free tier sleeps when idle, so the first request can take about 30 seconds.

## 9. Troubleshooting

| Symptom | Fix |
|---|---|
| `Missing required environment variables` | Fill `.env` (the message lists which) |
| `MongooseServerSelectionError` | Add your IP in Atlas Network Access; check the URI and password encoding |
| Chat says no portfolio information is loaded | Run `npm run ingest`; wait until the Atlas index is READY |
| `503 ... AI assistant is busy` | Gemini quota/rate limit; wait a minute (free tier is limited) |
| `504` from chat | Raise `LLM_TIMEOUT_MS` |
| Embedding dimension error | `EMBEDDING_DIMENSIONS` must equal the index `numDimensions`; delete the old index, re-ingest |
| `429` from your own requests | Rate limits working as designed |
| Chat answers are empty | Raise `LLM_MAX_OUTPUT_TOKENS` (Gemini "thinking" counts toward the limit) |
| Browser CORS error | Add the frontend origin to `CLIENT_URLS` and restart |

## 10. Dependency advisory (as of December 2026)

`npm audit` reports two advisories in the official `mongodb` driver (used by Mongoose and `@langchain/mongodb`) with **no patched release available yet**: SRV-validation redirection and an OIDC-authentication token leak. Your exposure is limited: the connection string comes from your own `.env` (never from user input) and this project authenticates with username/password, not OIDC. Still, re-check with `npm audit` and run `npm update` periodically, and keep Atlas credentials unique to this project.

## 11. Connecting the React frontend

1. Backend `.env`: `CLIENT_URLS=http://localhost:5173` (add your deployed frontend URL in production).
2. Frontend `.env`: `VITE_API_BASE_URL=http://localhost:5000/api`.
3. Project slugs are the contract between the two: the site's project `id` must equal the backend `slug` (e.g. `weathergpt`), because "Explain with AI" calls `/api/chat/project/<slug>`.
4. The frontend includes an admin panel at `/#/admin` that uses the `/api/admin/*` endpoints: add or edit projects, skills, experience and certifications, read contact messages and re-index the AI knowledge, all without touching code.
5. After changing `knowledge-base/*.json`, run `npm run seed` (website data) and `npm run ingest` (chatbot knowledge). Keep wording in the JSON consistent with what the website says: the chatbot should never contradict the site.
