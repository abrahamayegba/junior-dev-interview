"use client"

import { useState } from "react"

type Task = {
  label: string
  detail: string
  type: "build" | "test" | "deploy"
}

type Day = {
  day: string
  phase: string
  focus: string
  tasks: Task[]
  deliverable: string
}

const plan: Day[] = [
  {
    day: "Day 1",
    phase: "Foundation",
    focus: "Database schema + seed data",
    tasks: [
      {
        label: "Create Supabase project, apply migrations",
        detail: "Write SQL migrations for all 7 tables: users, scenarios, client_personas, scenario_documents, scenario_sessions, chat_messages, document_vault_items.",
        type: "build",
      },
      {
        label: "Row Level Security policies",
        detail: "Write RLS policies: users see only their own sessions, messages, and vault items. Admins bypass all policies. Test with two dummy users.",
        type: "build",
      },
      {
        label: "Seed the database",
        detail: "Insert one complete scenario: 'Adele's Bookkeeping' with persona config, 3 required documents (purchase invoices, sales receipts, bank statement), and a test user account.",
        type: "build",
      },
      {
        label: "Validate schema with TypeScript types",
        detail: "Run `supabase gen types typescript` to generate DB types. Verify every relation resolves correctly. Fix any FK mismatches.",
        type: "test",
      },
    ],
    deliverable: "A live Supabase project with schema, RLS, and seed data. TypeScript types generated.",
  },
  {
    day: "Day 2",
    phase: "Auth + Session Management",
    focus: "User auth flow and scenario session creation",
    tasks: [
      {
        label: "Supabase Auth setup",
        detail: "Configure email + Google login. Build login page and auth callback route. Protect all /scenario/* routes with middleware.",
        type: "build",
      },
      {
        label: "Scenario listing page",
        detail: "Server Component that fetches available scenarios for the logged-in user. Shows scenario title, description, client name, and a 'Start' button.",
        type: "build",
      },
      {
        label: "Session creation Server Action",
        detail: "When a user clicks 'Start', create a scenario_session row with status='in_progress'. Redirect to /scenario/[sessionId]. Prevent duplicate sessions for the same scenario.",
        type: "build",
      },
      {
        label: "Session resume logic",
        detail: "If the user re-visits a scenario they started, load the existing in_progress session rather than creating a new one.",
        type: "build",
      },
    ],
    deliverable: "A user can log in, see available scenarios, start a session, and re-enter an existing one.",
  },
  {
    day: "Day 3",
    phase: "Chat UI",
    focus: "Real-time chat interface with streaming AI responses",
    tasks: [
      {
        label: "Chat page layout",
        detail: "Build /scenario/[sessionId] page. Left panel: chat interface. Right panel: Document Vault (initially empty). Mobile: tabbed view.",
        type: "build",
      },
      {
        label: "AI chat API route",
        detail: "POST /api/chat/[sessionId]. Accepts message array. Loads persona system prompt from DB. Calls OpenAI GPT-4o via AI SDK streamText with `unlock_document` tool defined. Streams response back.",
        type: "build",
      },
      {
        label: "Client chat component",
        detail: "Use AI SDK useChat hook. Renders message history (learner on right, AI client on left with avatar). Streaming tokens appear in real time. Disabled state while streaming.",
        type: "build",
      },
      {
        label: "Message persistence",
        detail: "After each exchange, insert both the user message and AI response into chat_messages table via a Server Action, linked to the session.",
        type: "build",
      },
    ],
    deliverable: "A learner can open a scenario, send a message, and receive a streaming AI response from the client persona.",
  },
  {
    day: "Day 4",
    phase: "Document Unlock Logic",
    focus: "The core mechanic — AI tool calling to unlock documents",
    tasks: [
      {
        label: "Define unlock_document tool",
        detail: "Tool schema: { document_id: string, confirmation_message: string }. The AI must call this tool when the learner successfully requests a required document. System prompt instructs the AI to only call the tool when the learner has asked for that specific document clearly.",
        type: "build",
      },
      {
        label: "Tool execution handler",
        detail: "When the AI calls unlock_document: (1) verify document_id belongs to this scenario, (2) check it hasn't already been unlocked in this session, (3) insert document_vault_items row, (4) mark the triggering message with triggered_unlock FK.",
        type: "build",
      },
      {
        label: "Document Vault real-time updates",
        detail: "Subscribe to document_vault_items table via Supabase Realtime. When a new row appears for the current session, animate the document into the vault panel. Show document name, type, and a download/preview button.",
        type: "build",
      },
      {
        label: "Keyword fallback (optional)",
        detail: "As a safety net: if the LLM misses a trigger, the server checks the learner's message against trigger_keywords in the scenario_documents table and unlocks automatically. Belt-and-braces.",
        type: "build",
      },
    ],
    deliverable: "When a learner asks 'Can you send me your purchase invoices?', the document appears in their vault in real time.",
  },
  {
    day: "Day 5",
    phase: "Completion + Polish",
    focus: "Session completion, progress tracking, and edge cases",
    tasks: [
      {
        label: "Scenario completion check",
        detail: "After each document unlock, server checks if all required documents for this scenario are now in the vault. If yes, update session status to 'completed' and timestamp completed_at.",
        type: "build",
      },
      {
        label: "Completion UI",
        detail: "Show a completion state when all documents are collected: summary of documents obtained, duration, and a 'Return to Dashboard' CTA. Prevent sending new messages once complete.",
        type: "build",
      },
      {
        label: "Progress indicator",
        detail: "Show 'X of Y required documents collected' in the vault panel at all times. Visual progress bar updates in real time as documents unlock.",
        type: "build",
      },
      {
        label: "Error handling",
        detail: "Handle: AI API timeout (retry with exponential backoff), Supabase connection drop (graceful reconnect message), message send failure (show error, keep message in input). Never lose a learner's message.",
        type: "build",
      },
      {
        label: "End-to-end test of full flow",
        detail: "New user → login → start scenario → chat with Adele → request all 3 documents → scenario marked complete. Run through twice, fix anything brittle.",
        type: "test",
      },
    ],
    deliverable: "The full feature loop works end-to-end. Ready for internal review by Zoe and Jo.",
  },
]

const phaseColors: Record<string, string> = {
  Foundation: "oklch(0.65 0.18 240)",
  "Auth + Session Management": "oklch(0.72 0.15 55)",
  "Chat UI": "oklch(0.65 0.13 160)",
  "Document Unlock Logic": "oklch(0.65 0.2 30)",
  "Completion + Polish": "oklch(0.6 0.18 300)",
}

const taskTypeStyles: Record<string, string> = {
  build: "oklch(0.65 0.13 160)",
  test: "oklch(0.72 0.15 55)",
  deploy: "oklch(0.65 0.2 30)",
}

export function BuildPlan() {
  const [activeDay, setActiveDay] = useState<number>(0)
  const [expandedTask, setExpandedTask] = useState<string | null>(null)

  const day = plan[activeDay]
  const phaseColor = phaseColors[day.phase]

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground leading-relaxed">
        Sequenced to de-risk the hardest part early. The AI tool-calling mechanic is the technical unknown — it gets
        tackled on Day 4, after the scaffolding is solid but with 1 full day remaining for polish and edge cases.
      </p>

      {/* Day tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {plan.map((d, i) => (
          <button
            key={i}
            onClick={() => setActiveDay(i)}
            className="shrink-0 px-3 py-2 rounded-lg text-xs font-semibold transition-all"
            style={
              activeDay === i
                ? {
                    backgroundColor: phaseColors[d.phase] + "33",
                    color: phaseColors[d.phase],
                    border: `1px solid ${phaseColors[d.phase]}55`,
                  }
                : {
                    backgroundColor: "oklch(0.13 0 0)",
                    color: "oklch(0.55 0 0)",
                    border: "1px solid oklch(0.22 0 0)",
                  }
            }
          >
            {d.day}
          </button>
        ))}
      </div>

      {/* Active day detail */}
      <div className="rounded-lg border overflow-hidden" style={{ borderColor: phaseColor + "55", background: "oklch(0.13 0 0)" }}>
        {/* Header */}
        <div className="px-5 py-4 border-b" style={{ borderColor: phaseColor + "33", backgroundColor: phaseColor + "11" }}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{ color: phaseColor, backgroundColor: phaseColor + "22" }}>
                  {day.day} · {day.phase}
                </span>
              </div>
              <h3 className="text-base font-semibold text-foreground">{day.focus}</h3>
            </div>
            <span className="text-xs text-muted-foreground shrink-0">{day.tasks.length} tasks</span>
          </div>
        </div>

        {/* Tasks */}
        <div className="divide-y divide-border">
          {day.tasks.map((task, i) => {
            const taskKey = `${activeDay}-${i}`
            const isOpen = expandedTask === taskKey
            return (
              <div key={i}>
                <button
                  onClick={() => setExpandedTask(isOpen ? null : taskKey)}
                  className="w-full px-5 py-3.5 flex items-start gap-3 text-left hover:bg-secondary/20 transition-colors"
                >
                  <span
                    className="mt-0.5 w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: taskTypeStyles[task.type] }}
                  />
                  <span className="text-sm text-foreground flex-1">{task.label}</span>
                  <svg
                    className="shrink-0 text-muted-foreground mt-0.5 transition-transform"
                    style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                    width="12"
                    height="12"
                    viewBox="0 0 14 14"
                    fill="none"
                  >
                    <path d="M2 5L7 10L12 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {isOpen && (
                  <div className="px-5 pb-3.5 pt-0.5 ml-5">
                    <p className="text-sm text-muted-foreground leading-relaxed">{task.detail}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Deliverable */}
        <div className="px-5 py-3.5 border-t" style={{ borderColor: phaseColor + "33", backgroundColor: phaseColor + "08" }}>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mr-2">End of day deliverable</span>
          <span className="text-sm text-foreground">{day.deliverable}</span>
        </div>
      </div>

      {/* Definition of Done */}
      <div className="rounded-lg border border-accent/40 overflow-hidden">
        <div className="px-5 py-3 border-b border-accent/20 bg-accent/10">
          <h4 className="text-sm font-semibold text-accent">Definition of Done</h4>
        </div>
        <div className="px-5 py-4 space-y-2">
          {[
            "A learner can log in with an existing account",
            "They can open an available scenario and start a session",
            "They can send messages to the AI client persona (Adele) and receive contextually appropriate, in-character responses",
            "When the learner successfully requests a required document by name, it appears in their Document Vault in real time",
            "The AI will not unlock a document that was not explicitly requested",
            "Once all required documents are collected, the session is marked complete and the learner cannot continue chatting",
            "All session data (messages, vault items) persists across page refreshes",
            "A learner cannot access another learner's session data",
          ].map((criterion, i) => (
            <div key={i} className="flex items-start gap-2.5 text-sm text-foreground">
              <span className="mt-0.5 text-accent shrink-0">✓</span>
              <span>{criterion}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
