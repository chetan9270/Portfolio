# Chetan Bachhav: AI-powered portfolio (frontend + backend)

```
chetan-portfolio-fullstack/
  backend/     Node.js, Express 5, MongoDB Atlas, LangChain.js, Google Gemini (RAG chatbot, admin APIs)
  frontend/    React, Vite, Tailwind (the public site and the admin panel)
  run-dev.ps1  starts both for local development (Windows PowerShell)
```

How they are connected: the frontend reads `VITE_API_BASE_URL` (already set to `http://localhost:5000/api` in `frontend/.env`), and the backend allows browser requests from `http://localhost:5173` (`CLIENT_URLS` in `backend/.env`). Both defaults match, so locally nothing needs changing.

| On the site | Backend endpoint |
|---|---|
| Projects, Skills, Experience, Certifications, contact links | `GET /projects`, `/skills`, `/experience`, `/certifications`, `/profile` |
| AI chat widget (memory, English/Hindi, recruiter overview, recommendations) | `POST /chat`, `/chat/recruiter`, `/chat/recommend` |
| "Explain with AI" in a project's details | `POST /chat/project/:slug` |
| Contact form | `POST /contact` |
| Admin panel at `/#/admin` | `POST /admin/login`, `/admin/register`, and all `/admin/*` routes |

## Setup (first time)

You need Node.js 20 or newer, a free MongoDB Atlas cluster, and a Gemini API key from https://aistudio.google.com.

**1. Backend configuration.** In `backend`, copy `.env.example` to `.env` and fill in these three values (the app refuses to start without them):

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ai-portfolio?appName=Cluster0
GEMINI_API_KEY=<your key>
JWT_SECRET=<32 or more random characters>
```

Generate the secret with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
In Atlas: create a database user, add your IP under Network Access, and put `/ai-portfolio` before the `?` in the connection string.

**2. Load the data, then build the chatbot's knowledge** (run in `backend`):

```powershell
npm install
npm run seed       # puts your profile, skills and projects into MongoDB
npm run ingest     # creates embeddings and the Atlas vector index (the first run waits 1 to 2 minutes)
```

**3. Run everything.** Either run `.\run-dev.ps1` from this folder, or use two terminals:

```powershell
cd backend;  npm run dev      # http://localhost:5000/api/health
cd frontend; npm install; npm run dev   # http://localhost:5173
```

## Using the admin panel

Open http://localhost:5173/#/admin.f

1. First time only: choose **Create the first admin**. That account becomes the superadmin. After it exists, the backend locks public registration.
2. Add or edit projects, skills, experience and certifications. They appear on the site immediately. The Experience section appears by itself once you add an entry.
3. Open **AI knowledge** and press **Re-index** after changes, so the chatbot learns them. The panel reminds you when it is needed.
4. **Messages** shows what visitors sent through the contact form. **Profile** controls your links, email and resume button. **Account** lets a superadmin add other admins.

## Content you still need to fill in

The site never invents content. These start empty and are hidden or reported as "not available" by the chatbot until you add real entries: work experience, certifications, a public email, LinkedIn, a resume link, and project architecture details.
Personal info, education and achievements for the chatbot come from `backend/knowledge-base/*.json`. Edit those files, then run `npm run ingest` in `backend`.

## Common problems

| Symptom | Fix |
|---|---|
| `Missing required environment variables` | Fill the three values in `backend/.env` (step 1). Save the file, and make sure its name is exactly `.env`. |
| Chat or contact shows "Can't reach the server" | The backend is not running. Start it and check http://localhost:5000/api/health. |
| Browser console shows a CORS error | The site must run on http://localhost:5173 (the port is fixed). When deployed, add the site's URL to `CLIENT_URLS` in the backend settings. |
| The chatbot says it has no portfolio information | Run `npm run ingest` in `backend` and wait until the Atlas index is ready. |
| `MongooseServerSelectionError` | Add your IP address in Atlas under Network Access. Check the username and password in `MONGODB_URI`. |
| The chatbot says it is busy | Gemini's free quota is limited. Wait a minute. |
| Chat answers feel outdated | Press Re-index in the admin panel (or run `npm run ingest:db`). |

## Deploying

1. Backend on Render (a `render.yaml` is included, see `backend/README.md`). Set `MONGODB_URI`, `GEMINI_API_KEY`, and `CLIENT_URLS` to your frontend's URL.
2. Frontend on Vercel or Netlify: root directory `frontend`, build command `npm run build`, output `dist`, environment variable `VITE_API_BASE_URL=https://<your-backend>/api`.
3. Create your admin account on the live site at `/#/admin`.
4. Render's free tier sleeps when idle, so the first request can take about 30 seconds. The site shows its built-in content meanwhile.

More detail: `backend/README.md` (API reference, security notes) and `frontend/README.md`.
