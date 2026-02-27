# Sulu Frontend (Next.js)

Next.js 15 headless frontend for the Sulu CMS backend, styled with Tailwind CSS.

## Stack

| Layer     | Technology               |
|-----------|--------------------------|
| Framework | Next.js 15 (App Router)  |
| Styling   | Tailwind CSS v3          |
| Language  | TypeScript               |
| Runtime   | Node.js 20               |
| Container | Docker (multi-stage)     |

## Routing

```
/             → redirect to /en
/[locale]     → page listing (en / cs / de)
/[locale]/page/[id]  → single Sulu page detail
```

## Sulu API endpoints used

| Endpoint                               | Purpose          |
|----------------------------------------|------------------|
| `GET /api/navigations/main`            | Header nav       |
| `GET /api/pages?webspace=website`      | Page list        |
| `GET /api/pages/{id}`                  | Page detail      |

## Development (local, without Docker)

```bash
cd frontend
cp .env.example .env.local
# Edit .env.local – set SULU_API_URL=http://localhost:8000
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Development (with Docker)

From `backend/` directory:

```bash
docker compose up --build frontend
```

Or start the full stack:

```bash
docker compose up --build
```

| Service       | URL                        |
|---------------|----------------------------|
| Frontend      | http://localhost:3000      |
| Backend/API   | http://localhost:8000      |
| Sulu Admin    | http://localhost:8000/admin|

## Production build

```bash
docker compose -f backend/compose.yaml build frontend
docker compose -f backend/compose.yaml up frontend
```
