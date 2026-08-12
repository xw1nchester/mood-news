# AGENTS.md

Guidance for AI coding agents working in this repository. Keep it factual and based on the current codebase.

## Project Overview

`mood-news` is a small Next.js app for showing imported Habr RSS articles and generating mood-based rewritten versions through an OpenAI-compatible API on OpenRouter.

- App Router application in `src/app`.
- PostgreSQL persistence through Prisma 7 and `@prisma/adapter-pg`.
- Generated Prisma client in `generated/prisma`.
- API route handlers in `src/app/api`.
- AI rewrite helpers in `src/lib/ai`.
- Shared Prisma client in `src/lib/db/prisma.ts`.
- RSS import script in `scripts/import-habr-rss.ts`.

Not present: auth/authz, middleware, queues, cron, tests, CI, Prettier config, formal repository/service/use-case layers, or `pages` directory.

## Tech Stack

- Package manager: npm (`package-lock.json`, lockfile version 3).
- Next.js `16.3.0`, React `19.2.8`, React DOM `19.2.8`.
- TypeScript `^5` with `strict: true`.
- Prisma / Prisma Client `^7.9.1`.
- PostgreSQL with `@prisma/adapter-pg`.
- OpenAI SDK `^7.4.0`, configured for OpenRouter.
- `fast-xml-parser` and `html-to-text` for RSS import.
- Tailwind CSS v4 through `@tailwindcss/postcss`.
- ESLint 9 with Next core web vitals and TypeScript configs.

## Repository Structure

- `src/app`: App Router routes, layouts, pages, route handlers, and route-local components.
- `src/app/layout.tsx`: root layout, metadata, Fira Sans via `next/font/google`, and `modal` parallel route slot.
- `src/app/page.tsx`: home page server component; fetches `/api/articles`.
- `src/app/articles/[id]`: article detail route and route-local article components.
- `src/app/@modal`: parallel route for modal article display.
- `src/app/@modal/(.)articles/[id]/page.tsx`: intercepting modal route.
- `src/app/api/articles/route.ts`: `GET /api/articles`.
- `src/app/api/articles/[id]/route.ts`: `GET /api/articles/:id`.
- `src/app/api/rewrite/route.ts`: `POST /api/rewrite`.
- `src/components`: shared UI components; currently `MoodSelect`.
- `src/lib/db/prisma.ts`: shared app/server Prisma client.
- `src/lib/ai`: OpenRouter client, prompt building, rewrite orchestration, protected fact extraction, fact validation.
- `prisma/schema.prisma`: Prisma schema.
- `prisma/migrations`: migration history.
- `generated/prisma`: generated Prisma client; never edit manually.
- `scripts/import-habr-rss.ts`: RSS import script.

## Architecture

- Server components fetch data from internal route handlers using absolute URLs built from `next/headers`.
- Route handlers call Prisma directly for article reads.
- `POST /api/rewrite` calls `rewriteArticle` from `src/lib/ai/rewrite-article.ts`.
- `rewriteArticle` performs cache lookup, AI generation, fact validation, and `RewrittenArticle` persistence.
- Client components call route handlers with `fetch`.
- Do not add repository/service/use-case layers unless the task clearly requires a broader redesign.

Current client components:

- `src/components/mood-select.tsx`
- `src/app/articles/[id]/article-rewrite-panel.tsx`
- `src/app/@modal/modal-scroll-lock.tsx`

## Commands

Commands from `package.json`:

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run import:habr
```

Dependency commands:

```bash
npm install
npm ci
```

Do not install or update dependencies unless the user explicitly asks.

Prisma and typecheck commands:

```bash
npx prisma generate
npx prisma migrate dev --name <migration_name>
npx tsc --noEmit
```

There are no package scripts for `typecheck`, `format`, `test`, `e2e`, Prisma generate, Prisma migrate, or seed. There is no configured `prisma db seed`; `npm run import:habr` is the existing data import command.

## Next.js Rules

- Use App Router under `src/app`; do not introduce `pages`.
- Preserve the `@modal` parallel route and `(.)articles/[id]` intercepting route structure.
- `params` and `searchParams` are currently typed as `Promise<...>` in pages/routes.
- `src/app/page.tsx`, `src/app/api/articles/route.ts`, and `src/app/api/articles/[id]/route.ts` export `dynamic = 'force-dynamic'`.
- Current server data fetching uses `fetch(..., { cache: 'no-store' })`.
- `headers()` is used to build absolute internal API URLs.
- `notFound()` is used for invalid/missing article detail data.
- Add `'use client'` only for components that need hooks, browser APIs, client navigation, or client state.
- Never import Prisma or OpenRouter server helpers into client components.
- No server actions, `loading.tsx`, `error.tsx`, `not-found.tsx`, middleware, redirects, or revalidation helpers are currently used.

## Prisma & Database

- Schema: `prisma/schema.prisma`.
- Config: `prisma.config.ts`.
- Provider: PostgreSQL.
- Datasource URL: `process.env["DATABASE_URL"]`.
- Generator provider: `prisma-client`.
- Generated output: `generated/prisma`.
- `Article` maps to `articles`; `sourceUrl` maps to unique `source_url`; `pubDate` maps to `pub_date`.
- `RewrittenArticle` maps to `rewritten_articles`; belongs to `Article` with `onDelete: Cascade`.
- `Mood`: `NEUTRAL`, `HAPPY`, `SAD`, `IRONIC`, `DRAMATIC`.

Rules:

- In app/server code, import `prisma` from `@/src/lib/db/prisma`.
- Do not create new `PrismaClient` instances in route handlers or React components.
- Standalone scripts may create their own client, but must disconnect in `finally`.
- Import generated Prisma enums/types from `@/generated/prisma/...`.
- Do not edit `generated/prisma` manually.
- Schema changes must update `prisma/schema.prisma` and create a migration.
- Preserve existing `@map` and `@@map` snake_case table/column mappings unless intentionally migrating them.
- No explicit transactions or Prisma error-code handling are currently implemented.

Current query patterns:

- Article list: `findMany` ordered by `pubDate: 'desc'`.
- Article detail: `findUnique` with latest rewrite included for selected mood.
- Rewrite generation: `findFirst` cache lookup, then `rewrittenArticle.create` on cache miss.
- RSS import: `upsert` by unique `sourceUrl`.

## API Rules

- `GET /api/articles` returns `{ articles }`.
- `GET /api/articles/:id` accepts `mood`, returns `{ article }`, uses `400` for invalid id and `404` for missing article.
- `POST /api/rewrite` accepts `{ articleId: number, mood: Mood }`, returns `{ rewrite }`, uses `400` for invalid input and generic `500` for unexpected failures.
- Validation is manual; there is no Zod/Valibot/Yup.
- Use `NextResponse.json`, matching existing route handlers.
- Preserve current status-code behavior unless the task explicitly changes API semantics.

## TypeScript, React, Style

- `strict: true`; avoid `any` unless there is no practical local alternative.
- Use local `type` aliases for props, API response shapes, and helper params.
- Prefer Prisma-generated enums/types over duplicate string unions.
- Keep route-specific components beside their route; shared reusable components go in `src/components`.
- Components use PascalCase; helpers use camelCase.
- Next pages/layouts use default exports; regular components usually use named exports.
- Styling is Tailwind utility classes with the existing dark, sharp-bordered visual style.
- Follow surrounding indentation and quote style; most `src` files use semicolons and single quotes.
- Some Russian UI/prompt strings are currently mojibake-encoded; do not normalize them unless asked.

## Environment & Security

- `DATABASE_URL`: server-only PostgreSQL connection string.
- `HABR_RSS_URL`: server/script-only RSS feed URL.
- `OPENROUTER_API_KEY`: server-only secret.
- `OPENROUTER_MODEL`: server-only model config.
- Never copy real `.env` values into code, docs, logs, commits, or PR text.
- Do not expose server-only variables to client components.
- Only `NEXT_PUBLIC_` variables may intentionally enter the client bundle; none are currently used.
- Keep OpenRouter calls server-side.
- `.gitignore` ignores `.env*`; preserve this.

## Testing, Build, Git

- No test framework or test files are configured.
- Verification options: `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- No CI, commit convention, branch convention, or PR template is present.
- Git may report a safe-directory ownership issue in this environment; do not change global Git config without user approval.

## Rules for AI Agents

1. Inspect existing code before adding modules.
2. Change only files required by the task; avoid opportunistic refactors.
3. Keep App Router code under `src/app`; do not add `pages`.
4. Put route handlers under `src/app/api/<route>/route.ts`.
5. Put reusable UI in `src/components`; keep route-specific UI near the route.
6. Put shared server helpers under `src/lib`, following existing `db` and `ai` folders.
7. Use `'use client'` only when the component needs client-side behavior.
8. Never import database/OpenRouter helpers into client components.
9. Use `@/src/lib/db/prisma` for app/server database access.
10. Use generated Prisma imports from `@/generated/prisma/...`.
11. Do not hand-edit `generated/prisma`.
12. Before changing schema, inspect current mappings and create a Prisma migration.
13. Reuse the Prisma `Mood` enum; do not create parallel mood constants.
14. Validate route input explicitly and return JSON errors with suitable status codes.
15. Keep secrets server-only and out of logs/docs.
16. Do not add dependencies, tests, formatters, auth, or CI unless the user asks.
17. Run the narrowest relevant check after changes: lint, typecheck, or build.
18. If a command is unavailable in the environment, report it instead of changing project files to work around it.
