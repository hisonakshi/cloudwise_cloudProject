# CloudWise

## 1. Project overview
- Name: CloudWise
- Student: Sonakshi (full name: FILL)
- Roll number: FILL
- Problem: 2, CloudWise
- Summary: Recommends cloud models, compares monthly costs and simulates scaling for startups.

## 2. System parameters
Set in `config.js`: target utilisation 70%, minimum instances 1, scale-up delay 1 hour.

## 3. Technical architecture
![Architecture](architecture.png)

| Layer | Runs on | Service model | Why |
|---|---|---|---|
| Frontend (Next.js pages) | Vercel | PaaS | Vercel builds and hosts; no server to manage |
| Backend (API routes) | Vercel serverless functions | PaaS | Runs on demand and scales automatically |
| Database | Neon Postgres | PaaS | Managed database that scales to zero when idle |
| Storage | Neon (saved scenarios) | PaaS | No object storage is needed |
| Code | GitHub | SaaS | Ready-to-use hosted repository |

## 4. Proof of zero cost
Services used: Vercel Hobby, Neon Free, GitHub Free. No card was entered and no paid plan was started.

## 5. Scaling to 800 users
This has not been load tested. Vercel can add function instances as requests rise, and static pages come from its CDN. I expect the free database to be the first limit, because saving, opening and comparing scenarios all query it (100 compute-hours a month). Caching saved scenarios and creating the table once, not on every request, would reduce the load.

## 6. Setup and API
Run `npm install`, copy `.env.example` to `.env.local`, fill `DATABASE_URL` and `ROLL_NO`, then `npm run dev`.

- `POST /api/estimate`: returns costs, recommendation and elasticity.
- `POST /api/scenarios`: same body plus `name`, returns `{ "id": "..." }`.
- `GET /health`: roll number, problem number and commit.

Example body (`curve` needs 24 values):

    {"users":500,"storageGB":50,"transferGB":100,"curve":[5,5,5,5,5,10,30,80,200,450,600,550,400,500,550,450,300,200,150,120,90,60,30,10],"osControl":false,"onCampus":false,"shared":false}

Assumptions: scale-down is immediate and the day repeats; a breach is an hour with fewer instances than the 70% target needs; SaaS and on-premise have no separate storage or transfer charge.

## 7. Important links
- Live demo: https://cloudwisecloudproject.vercel.app
- Health: https://cloudwisecloudproject.vercel.app/health
- Repository: https://github.com/hisonakshi/cloudwise_cloudProject
- Demo video: FILL

## 8. Declaration
This is my individual work, done within the 48 hours. AI tools used: Claude (generated the starter code, fixes, break-even chart, README draft and diagram, and guided deployment).
