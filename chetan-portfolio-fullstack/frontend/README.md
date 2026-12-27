# Chetan Bachhav Portfolio (React + Vite + Tailwind), connected to the AI backend

## Run it locally

1. Start the backend (`ai-portfolio-backend`): `npm run dev` (it listens on http://localhost:5000).
2. In this folder:

```
npm install
npm run dev        # http://localhost:5173  (the port is fixed on purpose, see below)
npm run build
```

`.env` holds only the backend URL (no secrets):

```
VITE_API_BASE_URL=http://localhost:5000/api
```

The backend allows browser requests only from origins listed in its `CLIENT_URLS` (default `http://localhost:5173`). Vite is pinned to port 5173 (`strictPort`) so a busy port gives a clear error instead of a confusing CORS failure.

## What talks to the backend

| Part of the site | Endpoint | Notes |
|---|---|---|
| Chat widget | `POST /chat` | sends `{ question, sessionId, language }`; remembers the conversation through the `sessionId` the server returns |
| Chat chips | `POST /chat/recruiter`, `POST /chat/recommend` | recruiter overview and project recommendations |
| Project modal "Explain with AI" | `POST /chat/project/:slug` | `slug` is the project's `id` |
| Contact form | `POST /contact` | includes a hidden honeypot field; server validation errors appear next to the right inputs |
| Projects, Skills, Experience, Certifications, contact links | `GET /projects`, `/skills`, `/experience`, `/certifications`, `/profile` | see "Live data and fallback" |
| Admin panel (`/#/admin`) | `/admin/*` | sign in, manage content, read messages, re-index the AI knowledge |

Code: `src/services/api.js` (requests and error messages), `chatService.js`, `portfolioService.js` (API data -> component shapes), `src/context/PortfolioContext.jsx`.

## Live data and fallback

The site renders immediately from `src/data/*`. When the backend answers, projects, skills and contact links from the API replace them. If the backend is asleep or down, visitors still see the complete site (the chat and contact form show a clear error message instead).

- Add or edit projects/skills through the backend admin API; they appear on the site without a redeploy.
- Project cards keep their colours from `src/data/projects.js` when the project id (slug) matches; new projects cycle through a palette.
- The **Experience** section (experience and certifications) has no built-in content. It appears when you add entries in the admin panel.
- `src/data/*` still controls: the About text and interests, the Journey timeline, the photo, and any value the API does not provide.

## Deploying

1. Deploy the backend first and note its URL.
2. Host this folder on Vercel or Netlify with the environment variable `VITE_API_BASE_URL=https://<your-backend>/api` (see `.env.production.example`).
3. Add the frontend's URL to `CLIENT_URLS` in the backend's environment variables and redeploy the backend. Without this, browsers block every API call.
4. Render's free tier sleeps when idle, so the first request after a pause can take about 30 seconds. The site shows fallback content meanwhile.
