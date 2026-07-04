# ResumeIQ - Local AI Resume Analyzer

ResumeIQ is a full-stack local resume analyzer with a React frontend, Express API, Prisma/PostgreSQL storage, PDF upload parsing, JWT auth, Gemini analysis, email notification hooks, and dashboard charts.

## Stack

- Frontend: React, React Router, Axios, shadcn-style local UI components, Framer Motion, TanStack Query, Recharts, Zod
- Backend: Node.js, Express, Prisma, PostgreSQL, JWT, Multer, pdf-parse, Gemini API, Nodemailer, Helmet, CORS, Rate Limiter, Pino
- Database: local PostgreSQL

## Setup

1. Install backend dependencies:

```bash
npm install
```

2. Install frontend dependencies:

```bash
cd client/client
npm install
```

3. Create local environment:

```bash
cp .env.example .env
```

Update `DATABASE_URL` for your local PostgreSQL database. Add `GEMINI_API_KEY` if you want Gemini responses; otherwise the API uses local scoring.

4. Prepare the database:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Run the API:

```bash
npm run dev
```

6. Run the frontend in another terminal:

```bash
cd client/client
npm run dev
```

Open `http://localhost:5173`.
