type Assumption = {
  title: string
  body: string
  type: "assumed" | "question" | "risk"
}

const assumptions: Assumption[] = [
  {
    type: "assumed",
    title: "AI client can withhold documents and respond naturally across multiple turns",
    body: "The persona doesn't hand over a document on first mention if the message is vague — e.g. 'can you send me stuff?' wouldn't trigger an unlock, but 'can you send me your Q3 purchase invoices?' would. This keeps the simulation realistic and prevents trivially bypassing the learning objective.",
  },
  {
    type: "assumed",
    title: "Documents are static files, not learner-editable artefacts",
    body: "Once unlocked, a document is available to preview/download in the vault. The learner does not annotate, fill in, or submit documents as part of this feature. That's a separate product scope.",
  },
  {
    type: "assumed",
    title: "One scenario has one client persona (no multi-client scenarios in scope)",
    body: "The ERD supports many personas per scenario via a FK, but the brief describes a single client relationship per scenario. If multi-client scenarios are on the roadmap, the schema accommodates them without migration.",
  },
  {
    type: "assumed",
    title: "Subscription access control is handled upstream",
    body: "The scenario listing page shows only scenarios the learner has access to. The gating logic (which subscription tier sees which scenarios) is not part of this feature build.",
  },
  {
    type: "question",
    title: "Should a polite paraphrase trigger an unlock, or must the learner use specific terms?",
    body: "This is a pedagogical decision. 'Can you send your invoices?' vs 'Could you possibly forward me the purchase invoice documents when you get a chance?' — both are reasonable. The system prompt and keyword fallback can be tuned either way, but I'd want clarity before calibrating.",
  },
  {
    type: "question",
    title: "Can the AI client refuse to hand over a document on the first request?",
    body: "In real-world bookkeeping, clients often delay. Does Hey Monika want to simulate that friction, or should the first correct request always succeed? The former is more realistic; the latter is less frustrating for early-stage learners.",
  },
  {
    type: "risk",
    title: "LLM non-determinism — the model might call unlock_document too eagerly or not at all",
    body: "Tool calling is reliable but not 100% consistent. Mitigation: (1) a carefully crafted system prompt with explicit instructions on when to call the tool, (2) the keyword fallback as a server-side safety net, (3) a test suite of 10–15 prompt/response pairs before shipping to verify unlock accuracy.",
  },
  {
    type: "risk",
    title: "Cost per session if conversations run long",
    body: "GPT-4o charges per token. If a learner sends 50 messages in a session and the full history is sent with each request (required for conversational memory), token costs compound. Mitigation: summarise old messages after a threshold (e.g. 20 turns) using a lightweight model call.",
  },
]

const typeStyles = {
  assumed: {
    label: "Assumed",
    color: "oklch(0.65 0.13 160)",
    bg: "oklch(0.65 0.13 160 / 0.12)",
    border: "oklch(0.65 0.13 160 / 0.25)",
  },
  question: {
    label: "Open Question",
    color: "oklch(0.72 0.15 55)",
    bg: "oklch(0.72 0.15 55 / 0.12)",
    border: "oklch(0.72 0.15 55 / 0.25)",
  },
  risk: {
    label: "Risk",
    color: "oklch(0.65 0.2 30)",
    bg: "oklch(0.65 0.2 30 / 0.12)",
    border: "oklch(0.65 0.2 30 / 0.25)",
  },
}

export function Assumptions() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground leading-relaxed">
        These are the assumptions made when producing this plan, plus open questions I&apos;d want answered before
        writing code, and risks with mitigations already scoped.
      </p>
      <div className="space-y-3">
        {assumptions.map((a, i) => {
          const style = typeStyles[a.type]
          return (
            <div
              key={i}
              className="rounded-lg border p-4 space-y-2"
              style={{
                borderColor: style.border,
                backgroundColor: style.bg,
              }}
            >
              <div className="flex items-start gap-3">
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded shrink-0 mt-0.5"
                  style={{ color: style.color, backgroundColor: style.bg, border: `1px solid ${style.border}` }}
                >
                  {style.label}
                </span>
                <h4 className="text-sm font-semibold text-foreground leading-snug">{a.title}</h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed pl-0">{a.body}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
