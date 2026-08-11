# AGENTS.md

## Project Overview

This is a Next.js application for reading real news in different emotional styles.

The app fetches real news from open sources, stores them, displays them as a grid, and lets users view each article rewritten in a selected mood, such as neutral, happy, sad, ironic, or dramatic.

## Main Requirements

- Use at least 10 real news articles from an open source.
- Store original articles in a database or structured storage.
- Display articles as a grid.
- Add a mood switcher.
- On article click, show the original text and rewritten text side by side.
- Always show a link to the original source.

## Important Rules

- Do not use fake or manually written news.
- Do not hardcode rewritten versions.
- AI may change the tone, but must preserve facts.
- Names, dates, numbers, places, organizations, quotes, and source information must not be changed.
- AI calls must happen on the server side only.
- API keys must never be exposed to the client.

## Basic Flow

```txt
Fetch real news
→ Save original articles
→ Show articles in UI
→ User selects mood
→ Rewrite article with AI
→ Save rewritten version
→ Show original and rewritten text side by side
```

## Suggested Stack

- Next.js
- TypeScript
- Prisma
- PostgreSQL
- Tailwind CSS
- shadcn/ui
- OpenAI API or another AI provider
- News API, RSS, or another open news source

## MVP Goal

Build a simple working version that imports real articles, displays them, rewrites selected articles by mood, and clearly shows both the original source and the AI-rewritten version.

## Workflow Rules

- Do not rebuild the project automatically after making changes.
- Run only targeted checks when they are useful for the change, such as linting a touched file.
- If a package manager is needed, use npm only.
- On Windows, use CMD wrappers for Node.js commands to avoid PowerShell ExecutionPolicy issues: use `npm.cmd` instead of `npm`, `npx.cmd` instead of `npx`, and `node.exe` instead of `node`.
- Do not use yarn or pnpm in this project.
- If text appears to have broken character encoding, ignore it unless the user explicitly asks to fix encoding issues.
