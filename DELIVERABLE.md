# Hey Monika — Trial Project Deliverable
**Feature:** Scenario Client Chat & Document Request  
**Submitted by:** [Your Name]  
**Date:** May 2026

---

## Contents

1. [Entity Relationship Diagram](#1-entity-relationship-diagram)
2. [Tech Stack & Reasoning](#2-tech-stack--reasoning)
3. [1-Week Build Plan](#3-1-week-build-plan)
4. [Assumptions & Open Questions](#4-assumptions--open-questions)

---

## 1. Entity Relationship Diagram

### Design Philosophy

The schema is split into two distinct layers:

- **Template layer** — created once by content editors: `scenarios`, `client_personas`, `scenario_documents`
- **Runtime layer** — created per learner per session: `scenario_sessions`, `chat_messages`, `document_vault_items`

This means a scenario can be reused by any number of learners without duplication. Every entity uses `uuid` primary keys for distributed-safe ID generation.

---

### `users`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| email | text | unique |
| full_name | text | |
| subscription_status | enum | active \| trial \| expired |
| created_at | timestamptz | |

---

### `client_personas`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| name | text | e.g. "Adele" |
| business_name | text | |
| backstory | text | |
| personality_traits | jsonb | |
| system_prompt | text | Full AI agent instructions |
| ai_model | text | e.g. "gpt-4o" |
| created_at | timestamptz | |

---

### `scenarios`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| title | text | |
| description | text | |
| client_persona_id | uuid | FK → client_personas |
| is_published | boolean | |
| created_at | timestamptz | |

---

### `scenario_documents`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| scenario_id | uuid | FK → scenarios |
| name | text | e.g. "Purchase Invoices Q3" |
| document_type | enum | invoice \| receipt \| statement… |
| file_url | text | |
| is_required | boolean | |
| trigger_keywords | jsonb | Phrases that cause an unlock |
| created_at | timestamptz | |

---

### `scenario_sessions`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK → users |
| scenario_id | uuid | FK → scenarios |
| status | enum | in_progress \| completed \| abandoned |
| started_at | timestamptz | |
| completed_at | timestamptz | nullable |

---

### `chat_messages`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| session_id | uuid | FK → scenario_sessions |
| sender_type | enum | learner \| ai_client |
| content | text | |
| triggered_unlock | uuid | FK → document_vault_items (nullable) |
| created_at | timestamptz | |

---

### `document_vault_items`

| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| session_id | uuid | FK → scenario_sessions |
| document_id | uuid | FK → scenario_documents |
| unlocked_by_message_id | uuid | FK → chat_messages |
| unlocked_at | timestamptz | |

---

### Relationships Summary

| From | Relationship | To |
|---|---|---|
| scenarios | has one | client_personas |
| scenarios | has many | scenario_documents |
| scenario_sessions | belongs to | users |
| scenario_sessions | belongs to | scenarios |
| chat_messages | belongs to | scenario_sessions |
| document_vault_items | belongs to | scenario_sessions |
| document_vault_items | references | scenario_documents |
| document_vault_items | triggered by | chat_messages |

**Key design decision:** `document_vault_items.unlocked_by_message_id` links every document unlock back to the exact message that triggered it. This makes the unlock auditable and powers the "triggered by" UI annotation if needed.

---

## 2. Tech Stack & Reasoning

Every choice is made in the context of Hey Monika specifically — a small team, a subscription SaaS, an AI-native feature, and a need to move fast without accumulating infrastructure debt.

---

### Framework — Next.js 15 (App Router)

Hey Monika is a full-stack product, not a static site. The App Router gives us React Server Components for fast initial renders (important for learner dashboards loading session state), Server Actions for form submissions and session mutations, and co-located API routes for the AI chat endpoint — all in one repo. The alternative (separate backend + React SPA) would add unnecessary operational complexity for a two-founder company.

**Trade-off:** Cold starts on serverless can add latency to the first AI response. Mitigated by keeping the chat route warm via Vercel's fluid compute.

---

### Database — Supabase (PostgreSQL)

The data model has clear relational structure — sessions belong to users, vault items belong to sessions, messages belong to sessions. PostgreSQL handles this naturally. Supabase adds two features critical to this specific feature:

1. **Row Level Security** — enforce "a learner can only see their own session messages" at the database layer with zero application code
2. **Realtime subscriptions** — the chat UI updates live when new messages are inserted, which is exactly what streaming AI responses need

**Trade-off:** Supabase Realtime adds a WebSocket connection per user. At scale, this is worth monitoring at high concurrency.

---

### AI / LLM — OpenAI GPT-4o with Tool Calling

The client persona needs to do two things: hold a believable conversation AND deterministically unlock documents when the learner asks for them. GPT-4o's tool calling (function calling) is the right primitive here — the model decides when to call an `unlock_document` tool, which the backend then executes. This keeps the unlock logic server-side and auditable, not buried in a prompt. The persona's backstory, personality, and document awareness all live in the system prompt, giving content editors full control without touching code.

**Trade-off:** GPT-4o is more expensive than GPT-4o-mini. Since this is a subscription product and scenario chats are bounded in length, the cost per session is predictable and acceptable.

---

### AI SDK — Vercel AI SDK (`useChat`)

The AI SDK's `useChat` hook handles the full streaming lifecycle — sending the message, streaming tokens to the UI, and managing the message history array — in about 10 lines of client code. Without it, we'd write custom EventSource handling, error recovery, and abort logic from scratch. The `streamText` server function with tool support maps directly to our `unlock_document` tool.

---

### Auth — Supabase Auth

Since we're already on Supabase, using its native auth means user IDs from `auth.users` are available directly in RLS policies — no JWT parsing, no syncing user tables. Learners log in once and every database query is automatically scoped to their data. Social login providers (Google, Apple) ship out of the box and reduce signup friction.

---

### File Storage — Supabase Storage

The `scenario_documents` table stores a `file_url`. The actual PDF files need to live somewhere. Supabase Storage integrates with RLS — a learner can only download a document file after their `document_vault_items` row exists, enforced at the storage policy level.

---

### Deployment — Vercel

Next.js is optimised for Vercel and the preview deployment workflow is invaluable for a product in active development — Zoe and Jo can click a link to review any feature branch before it merges. Zero-config CI/CD and automatic scaling for the AI API routes. Operational overhead is near zero, which matters for a small team.

---

### TypeScript — strict mode

The AI tool-calling contract between the LLM and the unlock logic is a critical data flow. TypeScript strict mode means if the tool schema changes (e.g. a document field is renamed), the compiler surfaces every affected callsite before it reaches production. For a subscription product where a broken document unlock is a direct UX failure, this is non-negotiable.

---

## 3. 1-Week Build Plan

**Sequencing rationale:** The AI tool-calling mechanic is the technical unknown. It gets tackled on Day 4 — after the scaffolding is solid, but with one full day remaining for polish and edge cases. Never put the riskiest unknown on the last day.

---

### Day 1 — Foundation: Database Schema + Seed Data

**Tasks:**
1. Create Supabase project, write SQL migrations for all 7 tables
2. Write Row Level Security policies: users see only their own sessions, messages, and vault items. Admins bypass all policies. Test with two dummy users.
3. Seed the database: insert one complete scenario — "Adele's Bookkeeping" with persona config, 3 required documents (purchase invoices, sales receipts, bank statement), and a test user account
4. Run `supabase gen types typescript` to generate DB types. Verify every FK resolves. Fix any mismatches.

**End of day deliverable:** A live Supabase project with schema, RLS, and seed data. TypeScript types generated.

---

### Day 2 — Auth + Session Management

**Tasks:**
1. Configure Supabase Auth: email + Google login. Build login page and auth callback route. Protect all `/scenario/*` routes with middleware.
2. Build the scenario listing page (Server Component): fetches available scenarios for the logged-in user, shows title, description, client name, and a "Start" button
3. Session creation Server Action: when user clicks "Start", create a `scenario_sessions` row with `status='in_progress'`. Redirect to `/scenario/[sessionId]`. Prevent duplicate sessions for the same scenario.
4. Session resume logic: if the user re-visits a scenario they started, load the existing in-progress session rather than creating a new one

**End of day deliverable:** A user can log in, see available scenarios, start a session, and re-enter an existing one.

---

### Day 3 — Chat UI

**Tasks:**
1. Build `/scenario/[sessionId]` page layout: left panel (chat interface), right panel (Document Vault, initially empty). Mobile: tabbed view.
2. Build `POST /api/chat/[sessionId]`: loads persona system prompt from DB, calls GPT-4o via AI SDK `streamText` with `unlock_document` tool defined, streams response back
3. Build the client chat component using `useChat` hook: learner messages on right, AI client on left with avatar. Streaming tokens appear in real time. Input disabled while streaming.
4. Message persistence: after each exchange, insert both user message and AI response into `chat_messages` via Server Action, linked to the session

**End of day deliverable:** A learner can open a scenario, send a message, and receive a streaming AI response from the client persona.

---

### Day 4 — Document Unlock Logic (the core mechanic)

**Tasks:**
1. Define the `unlock_document` tool: `{ document_id: string, confirmation_message: string }`. The system prompt instructs the AI to call this tool only when the learner has clearly and specifically requested that document.
2. Tool execution handler: when the AI calls `unlock_document` — (a) verify document belongs to this scenario, (b) check it hasn't already been unlocked in this session, (c) insert `document_vault_items` row, (d) mark the triggering message with `triggered_unlock` FK
3. Document Vault real-time updates: subscribe to `document_vault_items` via Supabase Realtime. When a new row appears for the current session, animate the document into the vault panel. Show document name, type, and a download/preview button.
4. Keyword fallback (belt-and-braces): if the LLM misses a trigger, the server checks the learner's message against `trigger_keywords` in `scenario_documents` and unlocks automatically

**End of day deliverable:** When a learner asks "Can you send me your purchase invoices?", the document appears in their vault in real time.

---

### Day 5 — Completion + Polish

**Tasks:**
1. Scenario completion check: after each document unlock, check if all required documents are now in the vault. If yes, update `session.status = 'completed'` and set `completed_at`.
2. Completion UI: show a summary state (documents obtained, duration, "Return to Dashboard" CTA). Prevent sending new messages once complete.
3. Progress indicator: show "X of Y required documents collected" in the vault panel at all times. Visual progress bar updates in real time.
4. Error handling: AI API timeout (retry with exponential backoff), Supabase connection drop (graceful reconnect message), message send failure (show error, keep message in input). Never lose a learner's message.
5. End-to-end test: new user → login → start scenario → chat with Adele → request all 3 documents → scenario marked complete. Run through twice, fix anything brittle.

**End of day deliverable:** The full feature loop works end-to-end. Ready for internal review.

---

### Definition of Done

- [ ] A learner can log in with an existing account
- [ ] They can open an available scenario and start a session
- [ ] They can send messages to the AI client persona and receive contextually appropriate, in-character responses
- [ ] When the learner successfully requests a required document by name, it appears in their Document Vault in real time
- [ ] The AI will not unlock a document that was not explicitly requested
- [ ] Once all required documents are collected, the session is marked complete and the learner cannot continue chatting
- [ ] All session data (messages, vault items) persists across page refreshes
- [ ] A learner cannot access another learner's session data

---

## 4. Assumptions & Open Questions

### Assumptions Made

**A1 — The AI client can withhold documents and respond naturally across multiple turns**  
The persona doesn't hand over a document on first mention if the message is vague. "Can you send me stuff?" wouldn't trigger an unlock, but "Can you send me your Q3 purchase invoices?" would. This keeps the simulation realistic and prevents trivially bypassing the learning objective.

**A2 — Documents are static files, not learner-editable artefacts**  
Once unlocked, a document is available to preview/download. The learner does not annotate, fill in, or submit documents as part of this feature. That is a separate product scope.

**A3 — One scenario has one client persona (no multi-client scenarios in scope)**  
The ERD supports many personas per scenario via FK, but the brief describes a single client relationship per scenario. If multi-client scenarios are on the roadmap, the schema accommodates them without a migration.

**A4 — Subscription access control is handled upstream**  
The scenario listing page shows only scenarios the learner has access to. The gating logic (which subscription tier sees which scenarios) is not part of this feature build.

---

### Open Questions (I'd raise these before writing code)

**Q1 — Should a polite paraphrase trigger an unlock, or must the learner use specific terms?**  
"Can you send your invoices?" vs "Could you possibly forward me the purchase invoice documents when you get a chance?" — both are reasonable. The system prompt and keyword fallback can be tuned either way, but the answer affects how strictly the AI is calibrated.

**Q2 — Can the AI client refuse on the first request?**  
In real-world bookkeeping, clients often delay. Does Hey Monika want to simulate that friction, or should the first correct request always succeed? The former is more realistic; the latter is less frustrating for early-stage learners.

---

### Risks & Mitigations

**Risk 1 — LLM non-determinism (the model calls `unlock_document` too eagerly or not at all)**  
Mitigation: (1) carefully crafted system prompt with explicit instructions on when to call the tool, (2) keyword fallback as a server-side safety net, (3) a test suite of 10–15 prompt/response pairs before shipping to verify unlock accuracy.

**Risk 2 — Token cost compounding if conversations run long**  
GPT-4o charges per token. If a learner sends 50 messages and the full history is sent with each request (required for conversational memory), costs compound. Mitigation: summarise old messages after a threshold (e.g. 20 turns) using a lightweight model call, keeping the context window manageable.
