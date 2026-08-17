# Northline Roof Estimator

A config-driven roof estimator and owner panel, built for Northline Roofing & Exteriors. A homeowner completes a multi-step estimator on the public site and gets an instant price range; every question, label, option, and rate is served from the database, so the business owner can change pricing or questions from the owner panel with no code changes or redeploy.

## Live links

- Public estimator: `<ADD_YOUR_DEPLOYED_URL_HERE>`
- Owner panel: `<ADD_YOUR_DEPLOYED_URL_HERE>/admin/login`
- Test login: username `admin`, password `roofing2026!` (change via `ADMIN_USERNAME`/`ADMIN_PASSWORD` env vars before a real launch)

> Fill in the live URLs above after deploying — see "Deploying" below.

## Project structure

```
roof-estimator-monorepo/
├── client/     # React (Vite) + Tailwind frontend
├── server/     # Express API + Mongoose models
├── DECISIONS.md
├── AI_LOG.md
└── README.md
```

## Running locally from a clean clone

### Prerequisites
- Node.js v18+
- A MongoDB connection string (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works fine, or a local `mongod`)

### 1. Install dependencies

```bash
npm run install:all
```

(equivalent to running `npm install` inside both `client/` and `server/`)

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:

| Variable | Description |
|---|---|
| `DATABASE_URL` | MongoDB connection string, e.g. `mongodb://localhost:27017/roof-estimator` or an Atlas URI |
| `JWT_SECRET` | Any long random string, used to sign owner-panel session tokens |
| `ADMIN_USERNAME` | Owner login username (defaults to `admin`) |
| `ADMIN_PASSWORD` | Owner login password (defaults to `roofing2026!`) |
| `PORT` | Port the API listens on (defaults to `4000`) |

`client/.env` just needs:

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Where the frontend should reach the API, e.g. `http://localhost:4000` |

### 3. Seed the database

Loads the current config (v3) and the three historical leads from the client brief.

```bash
npm run seed
```

### 4. Start both servers

In two terminals:

```bash
npm run dev:server   # http://localhost:4000
npm run dev:client   # http://localhost:5173
```

Visit `http://localhost:5173` for the public estimator, or `http://localhost:5173/admin/login` for the owner panel.

## Deploying

- **Frontend (`client/`):** deploy to Vercel or Netlify. Set `VITE_API_BASE_URL` to your deployed backend URL as a build-time environment variable.
- **Backend (`server/`):** deploy to Render or Railway. Set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` as environment variables in the platform's dashboard. Make sure CORS on the backend allows your deployed frontend origin (currently open via `cors()` with defaults — tighten to your frontend's exact origin before a real launch).
- **Database:** a free-tier [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works well with Render/Railway. Run `npm run seed` once against the production `DATABASE_URL` (e.g. from your local machine, pointed at the Atlas URI) to load the initial config and leads.

## API summary

| Method & path | Auth | Purpose |
|---|---|---|
| `GET /api/config` | Public | Active questions + business info for the estimator |
| `POST /api/estimate` | Public | Submit answers + contact info, get back a price range |
| `POST /api/auth/login` | Public | Owner login, returns a JWT |
| `GET /api/admin/config` | Owner (Bearer JWT) | Full config for editing |
| `PUT /api/admin/config` | Owner (Bearer JWT) | Save config changes, bumps `config_version` |
| `GET /api/admin/leads` | Owner (Bearer JWT) | List captured leads, most recent first |

See `DECISIONS.md` for the pricing formula and the reasoning behind key architectural choices, and `AI_LOG.md` for how AI tools were used in this build.
