"use client"

import { useState } from "react"

type ScriptSection = {
  time: string
  label: string
  speaker: string
  detail: string
}

const script: ScriptSection[] = [
  {
    time: "0:00 – 0:25",
    label: "Opening — Frame the problem clearly",
    speaker:
      "Hi Zoe, hi Jo — thanks for the brief. Before I get into the deliverables, I want to make sure I understood the problem correctly, because that shaped every decision I made.\n\nThe feature is deceptively simple on the surface — it's a chat window. But what makes it interesting is the constraint: documents only unlock when the learner asks for them correctly. That's not just a chat feature, that's a state machine sitting on top of a conversation. Those two concerns — the conversational flow and the document unlock logic — need to be cleanly separated in the architecture, which is the first thing I'll show you.",
    detail:
      "Framing matters. Open by demonstrating you understood the core design intent — not just 'build a chat', but 'simulate the real-world dynamic of chasing a client'. This tells them you read the brief carefully.",
  },
  {
    time: "0:25 – 1:00",
    label: "ERD — Walk through the data model",
    speaker:
      "The data model has two layers. There's the template layer — scenarios, client personas, and documents. These are what an admin or content team creates once. Then there's the runtime layer — sessions, messages, and vault items. These are created per learner, per run.\n\nThe key design decision here: a scenario_session is what ties a specific learner to a specific scenario. Every chat message and every document unlock lives under a session, not directly under a user or scenario. That means the same learner can attempt the same scenario twice, and the data stays clean.\n\nThe other thing I want to flag is the trigger_keywords field on scenario_documents. That's a safety net — if the LLM misses the cue, we have a string-matching fallback. Belt and braces.",
    detail:
      "Point at the diagram as you talk. Emphasise the template/runtime split — it shows architectural thinking. The trigger_keywords point shows you thought about failure modes.",
  },
  {
    time: "1:00 – 1:40",
    label: "Tech Stack — Lead with why, not what",
    speaker:
      "The most important choice in this feature is the AI layer. The client persona needs to do two things simultaneously: maintain a believable, in-character conversation, and know when to unlock a document. The cleanest way to separate those two concerns is GPT-4o's tool calling — I define an unlock_document tool on the server, and the LLM calls it when the learner asks for a document. The unlock logic stays server-side, it's auditable, and it's not buried in a prompt that could drift.\n\nFor real-time updates to the Document Vault — that's Supabase Realtime. When the server inserts a vault item row, the client gets a push event and animates the document in. No polling, no page refresh.\n\nEverything else — Next.js, Supabase for the database and auth, Vercel for deployment — is in service of moving fast with a small team, not accumulating infra debt.",
    detail:
      "Do NOT just list tech. Lead every choice with 'this specific feature needs X because...' That's exactly what the brief asked for. The tool-calling explanation is the technical centrepiece — spend the most time here.",
  },
  {
    time: "1:40 – 2:10",
    label: "Build Plan — Sequence and de-risking",
    speaker:
      "One week, one developer. The sequencing is intentional. Days 1 and 2 are foundations — schema, auth, session management. Nothing exciting, but everything that follows depends on it being solid. Day 3 is the chat UI with streaming. Day 4 is where the risk lives — the AI tool-calling mechanic. I put it on Day 4 rather than Day 5 deliberately, so if the tool-calling integration turns out to be messier than expected, there's still a full day to resolve it without breaking the deadline.\n\nDefinition of done is explicit: a learner can complete the full loop — log in, chat with the AI client, request all required documents, have them appear in the vault, and have the session marked complete. All of that persists across page refreshes, and a learner cannot access another learner's data.",
    detail:
      "Explain the WHY behind the sequencing, not just the order. Mentioning that you put the risky part on Day 4 not Day 5 shows senior thinking about de-risking.",
  },
  {
    time: "2:10 – 2:40",
    label: "Assumptions & Questions",
    speaker:
      "I made a few assumptions I'd want to validate before writing a line of code. First: I assumed the AI client persona can refuse to hand over a document — for example, Adele might say 'I'll dig those out later' the first time, and only produce them when the learner follows up. That makes the simulation realistic. Is that the intended behaviour, or should the first correct request always unlock?\n\nSecond: I assumed documents are PDFs or images that the learner previews in the vault — not editable. If learners need to annotate or submit documents, that's a different scope.\n\nAnd third: what does 'required document' mean from the AI's perspective — is the trigger purely conversational (the learner has to use the right words), or can a polite paraphrase work? The system prompt and keyword fallback handle this, but I'd want to align with you on the intended difficulty level.",
    detail:
      "Asking smart questions is more impressive than having all the answers. These three questions show you thought about edge cases, UX, and product intent — not just implementation.",
  },
  {
    time: "2:40 – 3:00",
    label: "Close",
    speaker:
      "This took me just under two hours. I spent most of that time thinking through the AI integration — specifically how to make the document unlock deterministic without making the conversation feel scripted. I enjoyed the brief. It's a genuinely interesting design problem and I'd love to talk through any of this in more detail.",
    detail:
      "End warm and genuine. Mention the time as asked, and signal enthusiasm for the product problem specifically. Don't end with a generic 'let me know if you have questions'.",
  },
]

export function LoomScript() {
  const [expanded, setExpanded] = useState<number | null>(0)

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-secondary/20 px-4 py-3 text-sm text-muted-foreground leading-relaxed">
        <strong className="text-foreground">Format:</strong> Record your screen showing this deliverable page as you talk.
        You don&apos;t need to be on camera. Keep energy up — speak at a slightly faster pace than feels natural, Loom
        videos compress well at ~1.1x pace. Target: 2&apos;45&quot; to leave a 15-second buffer.
      </div>

      <div className="space-y-2">
        {script.map((section, i) => (
          <div
            key={i}
            className="rounded-lg border border-border overflow-hidden"
            style={{ background: "oklch(0.13 0 0)" }}
          >
            <button
              onClick={() => setExpanded(expanded === i ? null : i)}
              className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-secondary/30 transition-colors"
            >
              <span className="font-mono text-xs text-accent bg-accent/15 px-2 py-0.5 rounded shrink-0 border border-accent/25">
                {section.time}
              </span>
              <span className="text-sm font-semibold text-foreground flex-1">{section.label}</span>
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
              <div className="border-t border-border">
                {/* What to say */}
                <div className="px-4 py-4 space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    What to say
                  </span>
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-line mt-1.5">{section.speaker}</p>
                </div>
                {/* Director note */}
                <div className="px-4 pb-4 pt-0">
                  <div className="rounded-md border border-accent/20 bg-accent/8 px-3 py-2.5">
                    <span className="text-xs font-semibold text-accent block mb-1">Director note</span>
                    <p className="text-xs text-muted-foreground leading-relaxed">{section.detail}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
