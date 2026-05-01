# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev -- -p 3001   # dev server (Turbopack) — use port 3001 to avoid conflicts
npm run build            # production build + type check
npm run lint             # ESLint

# Tests (Vitest)
npx vitest               # run all tests (watch mode)
npx vitest run           # run once
npx vitest run src/test/ui/Button.test.tsx   # run single file
```

Tests are split into two environments via `vitest.config.ts`:
- `src/test/ui/` and `src/test/layout/` — jsdom (React component tests)
- `src/test/database/` — node (Supabase integration tests, require live DB)

## Required Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=            # GPT-4o-mini: proofread, minutes generation, research summarization
ASSEMBLYAI_API_KEY=        # speech-to-text for minutes
PERPLEXITY_API_KEY=        # web search for research feature
```

## Architecture

### Request flow
Every protected page goes through `src/middleware.ts` (guards `/dashboard/**`), which validates the Supabase session cookie. API routes call `createServerSupabaseClient()` then `supabase.auth.getUser()` — all route handlers must do this auth check at the top.

### Supabase data layer
- `src/lib/supabase/client.ts` — browser client (singleton)
- `src/lib/supabase/server.ts` — async server client (cookie-based, use in API routes and Server Components)
- `src/lib/supabase/documents.ts` — shared CRUD for the `documents` table, used by all three document features (proofread / minutes / research)
- `src/types/database.ts` — generated type definitions for all tables (`Database`, `Json`, `Document`, `DocumentUpdate`, etc.)

### Documents table pattern
All three AI document features (proofread #08, minutes #09, research #10) reuse a single `documents` table with `type: 'proofread' | 'minutes' | 'research'`. Feature-specific data lives in the `metadata` JSONB column. Each API route defines a local `parseMetadata()` function to safely cast the raw JSON.

### Feature structure (each feature follows this pattern)
```
src/
  app/api/<feature>/          # API routes (auth check + business logic)
  lib/<feature>/              # Pure business logic (AI calls, external APIs)
  hooks/<feature>/            # Client-side state hooks (fetch wrappers)
  components/<feature>/       # UI components
  types/<feature>.ts          # TypeScript interfaces
```

### AI pipeline: minutes (#09)
1. **Upload** — `POST /api/documents/upload` → Supabase Storage (signed URL, 6h expiry), creates document row
2. **Transcribe** — `POST /api/documents/transcribe` → AssemblyAI `transcripts.submit` (ja, `speech_models: ['universal-3-pro', 'universal-2']`), stores `transcriptionId` in metadata
3. **Poll** — `GET /api/documents/transcribe/[id]` — polled every 3s by `useTranscription` hook; on AssemblyAI completion, updates DB status to `generating` and returns transcription text
4. **Generate** — `POST /api/documents/minutes` — called once by the hook (guarded by `minutesGeneratedRef`) → GPT-4o-mini → saves `metadata.minutes` + `status: completed`

Polling loop prevention: `minutesGeneratedRef` in `useTranscription.ts` ensures minutes generation is triggered exactly once even if multiple poll responses come back with `status: generating`.

### AI pipeline: research (#10)
1. `optimizePrompt()` — GPT-4o-mini rewrites query with current year injected
2. `searchWeb()` — Perplexity `sonar` model via direct `fetch` (not OpenAI SDK) with `search_recency_filter: 'year'` and `return_citations: true`
3. `generateResearchSummary()` — GPT-4o-mini structures raw text into `{ overview, keyPoints, details, relatedTopics }` + builds `Source[]` from citations

### AI pipeline: proofread (#08)
Single call: `proofreadText()` in `src/lib/ai/openai.ts` → GPT-4o-mini returns JSON suggestions array → `applyCorrections()` applies diffs to original text.

## Design System Rules

**Never use hardcoded hex values or Tailwind `gray-*` / `blue-*` classes.** All colors, shadows, spacing, and radii must come from CSS variables.

Key tokens: `--color-primary`, `--color-foreground`, `--color-surface`, `--color-border`, `--color-success`, `--color-warning`, `--color-destructive`, `--space-{1-24}`, `--radius-{sm|md|lg|xl|2xl|full}`, `--shadow-elevation-{1-4}`.

Components use **inline `style={{...}}`** props (not className for layout). The `src/components/ui/` barrel export provides: `Button`, `Card`, `CardContent`, `Input`, `Textarea`, `Select`, `Badge`, `Spinner`, `Alert`, `Modal`, `Tabs`.

`Alert` takes `variant`, `title`, `message` props — no `children`.

## Key Constraints

- **`src/app/layout.tsx` は編集しない。**
- `PUT /api/documents/minutes/[id]` must update both `processed_content` AND `metadata` (the `metadata.minutes` field is what `MinutesDisplay` reads — updating only `processed_content` causes stale UI after save).
- Perplexity API requires direct `fetch`, not the OpenAI SDK, to pass `search_recency_filter`.
- AssemblyAI `speech_models` must be an array: `['universal-3-pro', 'universal-2']`. The singular `speech_model` field is deprecated and causes API errors.
- Audio files in Supabase Storage require signed URLs (`createSignedUrl`, 6h expiry). Public URLs are not accessible to AssemblyAI.
