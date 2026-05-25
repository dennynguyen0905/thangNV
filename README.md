# 🌐 Lingua Platform

> A modern language learning platform built with Next.js 16, PostgreSQL, and Prisma — featuring structured lessons, interactive quizzes, audio tracks, vocabulary management, and progress tracking.

---

## 📚 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Data Model](#data-model)
- [API Routes](#api-routes)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [Roles & Permissions](#roles--permissions)
- [Roadmap](#roadmap)

---

## Overview

**Lingua Platform** is a full-stack language learning application where learners can browse and attempt lessons across multiple languages and skill categories (reading, listening, dictation, grammar, vocabulary). Content editors can create and publish lessons with questions and audio tracks. Progress and attempt history are tracked per user.

---

## Features

- 🗣️ **Multi-language support** — lessons organized by language (code, name, slug, flag emoji)
- 🎯 **Skill-based lessons** — reading, listening, dictation, grammar, vocabulary
- 📊 **CEFR levels** — A1 through C2
- ❓ **Rich question types** — single choice, multiple choice, fill-in-the-blank, dictation
- 🔊 **Audio tracks** — per-lesson audio with voice/accent metadata
- 🖼️ **Media assets** — audio, image, and PDF file management with cloud storage keys
- 🏆 **Attempt tracking** — score, percentage, per-answer correctness
- 📈 **Progress tracking** — per-user, per-lesson status (not started → in progress → completed)
- 📖 **Vocabulary** — topic-based vocabulary items with translations and example sentences
- 🔐 **JWT authentication** — cookie-based sessions with bcrypt password hashing
- 🛡️ **Role-based access** — Learner, Editor, Admin roles
- 💎 **Premium content** — gated lessons and audio tracks for premium users
- ⚙️ **Background jobs** — async worker job queue (PDF generation, audio processing, search indexing, cache revalidation)
- 🔍 **Full-text search** — lesson indexing via search lib
- 🗺️ **SEO-ready** — per-lesson SEO title/description fields and SEO utility lib

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Language | TypeScript 5 |
| Database | PostgreSQL |
| ORM | [Prisma 7](https://www.prisma.io) |
| Auth | JWT via [jose](https://github.com/panva/jose) + bcryptjs |
| UI Components | [Radix UI](https://www.radix-ui.com) primitives |
| Forms | [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) |
| Icons | [Lucide React](https://lucide.dev) |
| Date handling | [date-fns](https://date-fns.org) |

---

## Project Structure

```
lingua-platform/
├── app/                        # Next.js App Router
│   ├── api/                    # API route handlers
│   │   ├── attempts/           # POST /api/attempts — submit a lesson attempt
│   │   ├── auth/               # Auth endpoints (login, register, logout)
│   │   ├── languages/          # GET /api/languages
│   │   ├── lessons/            # Lesson CRUD endpoints
│   │   └── skills/             # GET /api/skills
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home page
│   └── globals.css             # Global styles
│
├── server/                     # Backend business logic (service layer)
│   ├── services/
│   │   ├── attempt.service.ts  # Submit attempt, score calculation
│   │   └── auth.service.ts     # Register, login
│   └── repositories/
│       ├── language.repository.ts
│       ├── lesson.repository.ts
│       ├── progress.repository.ts
│       └── user.repository.ts
│
├── lib/                        # Shared utilities
│   ├── auth.ts                 # JWT sign/verify, session cookie helpers
│   ├── prisma.ts               # Prisma client singleton
│   ├── validators.ts           # Zod input schemas
│   ├── scoring.ts              # Attempt scoring logic
│   ├── permissions.ts          # Role-based permission helpers
│   ├── search.ts               # Full-text search indexing
│   ├── storage.ts              # Media asset storage helpers
│   ├── seo.ts                  # SEO metadata utilities
│   └── jobs.ts                 # Worker job queue helpers
│
├── prisma/
│   └── schema.prisma           # Database schema
│
└── public/                     # Static assets
```

---

## Data Model

```
User ──┬── Attempt ──── AttemptAnswer
       └── Progress

Language ──── Lesson ──┬── Question ──── AnswerOption
                       ├── AudioTrack
                       ├── MediaAsset
                       └── Progress

Skill ──── Lesson
Level ──── Lesson

VocabularyTopic ──── VocabularyItem
WorkerJob
```

### Key Models

| Model | Description |
|---|---|
| `User` | Learner / Editor / Admin with hashed password and premium flag |
| `Language` | Supported language (code, slug, flag emoji) |
| `Skill` | Skill category: reading, listening, dictation, grammar, vocabulary |
| `Level` | CEFR level: A1–C2 |
| `Lesson` | Core content unit with status lifecycle (DRAFT → REVIEW → PUBLISHED → ARCHIVED) |
| `Question` | Multiple types: SINGLE_CHOICE, MULTIPLE_CHOICE, FILL_BLANK, DICTATION |
| `AnswerOption` | Answer choices for a question (one or more may be correct) |
| `Attempt` | A user's completed attempt at a lesson with score/percentage |
| `AttemptAnswer` | Per-question answer within an attempt |
| `Progress` | User's ongoing status and best score per lesson |
| `MediaAsset` | Uploaded file reference (audio, image, PDF) with storage key and public URL |
| `AudioTrack` | Audio track for a lesson, linked to a media asset |
| `VocabularyTopic` | A themed grouping of vocabulary items |
| `VocabularyItem` | A term with translation, example sentence, and optional audio |
| `WorkerJob` | Async background job queue with idempotency key |

---

## API Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register` | Create a new user account | — |
| `POST` | `/api/auth/login` | Authenticate and set session cookie | — |
| `POST` | `/api/auth/logout` | Clear session cookie | ✅ |
| `GET` | `/api/languages` | List active languages | — |
| `GET` | `/api/skills` | List all skills | — |
| `GET` | `/api/lessons` | List/search published lessons | — |
| `POST` | `/api/lessons` | Create a new lesson | Editor / Admin |
| `GET` | `/api/lessons/[slug]` | Get a single lesson with questions | — |
| `PATCH` | `/api/lessons/[slug]` | Update a lesson | Editor / Admin |
| `POST` | `/api/attempts` | Submit a lesson attempt | Optional (guest allowed) |

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- PostgreSQL database
- `pnpm`, `npm`, or `yarn`

### 1. Clone & Install

```bash
git clone <repository-url>
cd lingua-platform
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values (see [Environment Variables](#environment-variables)).

### 3. Set Up the Database

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

Create a `.env` file at the project root:

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/lingua_platform"

# JWT secret (change this in production!)
JWT_SECRET="your-super-secret-jwt-key"

# Node environment
NODE_ENV="development"
```

> ⚠️ **Never commit `.env` to version control.** The `.gitignore` already excludes it.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx prisma studio` | Open Prisma Studio (DB GUI) |
| `npx prisma migrate dev` | Run database migrations |
| `npx prisma generate` | Regenerate Prisma client |
| `npx prisma db push` | Push schema changes without migrations |

---

## Roles & Permissions

| Role | Capabilities |
|---|---|
| `LEARNER` | Browse lessons, submit attempts, track personal progress |
| `EDITOR` | All Learner capabilities + create/edit/publish lessons, manage questions and media |
| `ADMIN` | All Editor capabilities + manage users, languages, skills, levels, worker jobs |

Premium content (`isPremium: true` on Lesson or AudioTrack) is only accessible to users with `isPremium: true`.

Guest users (unauthenticated) can submit attempts — `userId` is stored as `null` on the `Attempt` record.

---

## Roadmap

- [ ] Frontend UI — lesson browser, lesson detail page, quiz flow
- [ ] Admin dashboard — lesson management, user management
- [ ] Vocabulary flashcard mode
- [ ] Audio playback with dictation grading
- [ ] Leaderboard & streaks
- [ ] Email verification & password reset
- [ ] Worker job processor (PDF export, audio transcoding)
- [ ] Search powered by full-text indexing
- [ ] OAuth (Google / GitHub) login
- [ ] Mobile-responsive design

---

## License

This project is private. All rights reserved.
