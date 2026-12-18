# IdeaHub

A community idea management platform built for the CSCC Tech Department.
Members propose ideas, the admin reviews them, and approved ideas can be voted on and discussed.

## Stack

- Next.js (App Router) and TypeScript
- Tailwind CSS
- PostgreSQL (`pg`, plain SQL)
- bcrypt for password hashing, JWT session in an httpOnly cookie
- zod for input validation

## Features

- Sign up and log in, with a profile photo and editable profile
- Propose ideas, track their status, edit or withdraw them
- Admin dashboard: approve, reject with a reason, pin, archive
- Public feed with search, categories and sorting
- Voting (one vote per idea) and comments
- Light and dark mode

## Setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` with your PostgreSQL credentials and a random `SESSION_SECRET`.

Create the database and tables:

```bash
psql -U postgres -c "CREATE DATABASE ideahub"
psql -U postgres -d ideahub -f db/schema.sql
```

Create the admin account (it is never created from the sign up form):

```bash
node --env-file=.env.local scripts/create-admin.mjs <username> <email> <password>
```

Run the app:

```bash
npm run dev
```

Open http://localhost:3000.

## Project structure

- `db/` database schema
- `scripts/` admin creation script
- `src/app/` pages and API routes
- `src/components/` UI components
- `src/services/` business rules and database queries
- `src/lib/` database, auth, validation and upload helpers
