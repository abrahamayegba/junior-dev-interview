"use client"

import { useState } from "react"

type StackItem = {
  category: string
  tech: string
  badge: string
  why: string
  tradeoff?: string
}

const stack: StackItem[] = [
  {
    category: "Framework",
    tech: "Next.js 15 (App Router)",
    badge: "Core",
    why: "Hey Monika is a full-stack product, not a static site. The App Router gives us React Server Components for fast initial renders (important for learner dashboards loading session state), Server Actions for form submissions and session mutations, and co-located API routes for the AI chat endpoint — all in one repo. The alternative (separate backend + React SPA) would add unnecessary operational complexity for a two-founder company.",
    tradeoff: "Cold starts on serverless can add latency to the first AI response. Mitigated by keeping the chat route warm via Vercel's fluid compute.",
  },
  {
    category: "Database",
    tech: "Supabase (PostgreSQL)",
    badge: "Core",
    why: "The data model has clear relational structure — sessions belong to users, vault items belong to sessions, messages belong to sessions. PostgreSQL handles this naturally. Supabase adds two features critical to this specific feature: (1) Row Level Security lets us enforce 'a learner can only see their own session messages' at the database layer with zero application code, and (2) Realtime subscriptions let the chat UI update live when new messages are inserted — which is exactly what streaming AI responses need.",
    tradeoff: "Supabase Realtime adds a WebSocket connection per user. At scale, this is fine; at very high concurrency it's worth monitoring.",
  },
  {
    category: "AI / LLM",
    tech: "OpenAI GPT-4o with Tool Calling",
    badge: "Core",
    why: "The client persona needs to do two things: hold a believable conversation AND deterministically unlock documents when the learner asks for them. GPT-4o's tool calling (function calling) is the right primitive here — the model decides when to call an `unlock_document` tool, which our backend then executes. This keeps the unlock logic server-side and auditable, not buried in a prompt. The persona's backstory, personality, and document awareness all live in the system prompt, giving content editors full control without touching code.",
    tradeoff: "GPT-4o is more expensive than GPT-4o-mini. Since this is a subscription product and scenario chats are bounded in length, the cost per session is predictable and acceptable.",
  },
  {
    category: "AI SDK",
    tech: "Vercel AI SDK (useChat)",
    badge: "Core",
    why: "The AI SDK's `useChat` hook handles the full streaming lifecycle — sending the message, streaming tokens to the UI, and managing the message history array — in about 10 lines of client code. Without it, we'd write custom EventSource handling, error recovery, and abort logic. The `streamText` server function with tool support maps directly to our `unlock_document` tool. It's the right abstraction level for this product: not too low-level, not a locked-in opinionated framework.",
  },
  {
    category: "Auth",
    tech: "Supabase Auth",
    badge: "Core",
    why: "Since we're already on Supabase, using its native auth means user IDs from `auth.users` are available directly in RLS policies — no JWT parsing, no syncing user tables. Learners log in once and every database query is automatically scoped to their data. For a subscription product, the social login providers (Google, Apple) ship out of the box and reduce signup friction.",
  },
  {
    category: "File Storage",
    tech: "Supabase Storage / Vercel Blob",
    badge: "Secondary",
    why: "The `scenario_documents` table stores a `file_url`. The actual PDF or image files for the documents (purchase invoices, statements, etc.) need to live somewhere. Supabase Storage integrates with RLS — a learner can only download a document file after their vault item record exists, enforced at the storage policy level. Vercel Blob is an equally valid alternative if the team prefers keeping all Vercel-native.",
  },
  {
    category: "Deployment",
    tech: "Vercel",
    badge: "Infra",
    why: "Next.js is optimised for Vercel and the preview deployment workflow is invaluable for a product in active development — Zoe and Jo can click a link to review any feature branch before it merges. Edge caching for static assets, automatic scaling for the AI API routes, and zero-config CI/CD. The operational overhead is near zero, which matters for a small team.",
  },
  {
    category: "TypeScript",
    tech: "TypeScript (strict)",
    badge: "Infra",
    why: "The AI tool-calling contract between the LLM and our unlock logic is a critical data flow. TypeScript strict mode means if the tool schema changes (e.g. we rename a document field), the compiler surfaces every affected callsite before it reaches production. For a subscription product where a broken document unlock is a direct UX failure, this is non-negotiable.",
  },
]

const badgeColors: Record<string, string> = {
  Core: "oklch(0.65 0.13 160)",
  Secondary: "oklch(0.65 0.18 240)",
  Infra: "oklch(0.72 0.15 55)",
}

export function TechStack() {
  const [expanded, setExpanded] = useState<number | null>(null)

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground leading-relaxed">
        Every choice below is made in the context of Hey Monika specifically — a small team, a subscription SaaS, an
        AI-native feature, and a need to move fast without accumulating infra debt.
      </p>
      <div className="space-y-2">
        {stack.map((item, i) => (
          <div
            key={i}
            className="rounded-lg border border-border overflow-hidden"
            style={{ background: "oklch(0.13 0 0)" }}
          >
            <button
              onClick={() => setExpanded(expanded === i ? null : i)}
              className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-secondary/30 transition-colors"
            >
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded shrink-0"
                style={{
                  color: badgeColors[item.badge],
                  backgroundColor: badgeColors[item.badge] + "22",
                  border: `1px solid ${badgeColors[item.badge]}44`,
                }}
              >
                {item.category}
              </span>
              <span className="font-semibold text-sm text-foreground flex-1">{item.tech}</span>
              <svg
                className="shrink-0 text-muted-foreground transition-transform"
                style={{ transform: expanded === i ? "rotate(180deg)" : "rotate(0deg)" }}
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
              >
                <path d="M2 5L7 10L12 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {expanded === i && (
              <div className="px-4 pb-4 pt-1 space-y-3 border-t border-border">
                <p className="text-sm text-foreground leading-relaxed">{item.why}</p>
                {item.tradeoff && (
                  <div className="rounded-md border border-yellow-500/20 bg-yellow-500/5 px-3 py-2.5">
                    <span className="text-xs font-semibold text-yellow-400 block mb-1">Trade-off</span>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.tradeoff}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
