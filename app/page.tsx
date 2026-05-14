"use client"

import { useState } from "react"
import { ERDDiagram } from "@/components/erd-diagram"
import { TechStack } from "@/components/tech-stack"
import { BuildPlan } from "@/components/build-plan"
import { LoomScript } from "@/components/loom-script"
import { Assumptions } from "@/components/assumptions"

type Tab = {
  id: string
  label: string
  shortLabel: string
  number: string
}

const tabs: Tab[] = [
  { id: "erd", label: "Entity Relationship Diagram", shortLabel: "ERD", number: "01" },
  { id: "stack", label: "Tools & Tech Stack", shortLabel: "Tech Stack", number: "02" },
  { id: "plan", label: "1-Week Build Plan", shortLabel: "Build Plan", number: "03" },
  { id: "assumptions", label: "Assumptions & Questions", shortLabel: "Assumptions", number: "04" },
  { id: "loom", label: "Loom Script", shortLabel: "Loom Script", number: "05" },
]

export default function Page() {
  const [activeTab, setActiveTab] = useState("erd")

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Header */}
      <header className="border-b border-border sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-accent" />
              <span className="font-mono text-xs text-muted-foreground hidden sm:block">Trial Project Brief</span>
            </div>
            <span className="text-foreground/30 hidden sm:block">/</span>
            <span className="font-semibold text-sm text-foreground truncate">
              Hey Monika — Architecture Blueprint
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-muted-foreground hidden md:block">Junior Full Stack Developer · 2026</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Hero */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-accent font-mono uppercase tracking-widest">
              Minimal Viable Launch
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground text-balance leading-tight">
            Scenario: Client Chat &{" "}
            <span style={{ color: "oklch(0.65 0.13 160)" }}>Document Request</span>
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
            A complete architecture plan for the core interaction loop in Hey Monika — the feature that makes it feel
            like real bookkeeping practice, not a quiz.
          </p>

          {/* Meta strip */}
          <div className="flex flex-wrap gap-3 pt-1">
            {[
              { label: "Scope", value: "Single feature" },
              { label: "Time budget", value: "~2 hours" },
              { label: "Code required", value: "No — thinking only" },
              { label: "Actual time", value: "~1h 50min" },
            ].map((m) => (
              <div
                key={m.label}
                className="flex items-center gap-2 rounded-md border border-border bg-secondary/40 px-3 py-1.5 text-xs"
              >
                <span className="text-muted-foreground">{m.label}</span>
                <span className="text-foreground font-medium">{m.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Feature summary */}
        <section className="rounded-lg border border-border overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border bg-secondary/30">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              The Feature in One Sentence
            </h2>
          </div>
          <div className="px-5 py-5 space-y-3">
            <p className="text-sm text-foreground leading-relaxed">
              A learner is assigned a fictional bookkeeping client (e.g. <strong className="text-foreground">Adele</strong>). They
              open a chat window and message her directly. Adele is powered by a GPT-4o agent with a specific persona and
              awareness of a defined set of documents. When the learner successfully requests a required document,
              it{" "}
              <strong style={{ color: "oklch(0.65 0.13 160)" }}>unlocks in their Document Vault</strong> in real time.
              The scenario cannot be marked complete until all required documents have been obtained by asking for them.
            </p>
            <div
              className="rounded-md border p-4 text-sm"
              style={{
                borderColor: "oklch(0.65 0.13 160 / 0.3)",
                backgroundColor: "oklch(0.65 0.13 160 / 0.07)",
              }}
            >
              <strong className="text-foreground">Why this matters:</strong>{" "}
              <span className="text-muted-foreground">
                This is not a chat feature. It&apos;s a state machine layered on top of a conversation — and the
                architectural challenge is keeping those two concerns cleanly separated so neither bleeds into the other.
              </span>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <section className="space-y-6">
          {/* Tab nav */}
          <div className="flex gap-1 overflow-x-auto pb-1 border-b border-border scrollbar-hide -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="shrink-0 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px"
                style={
                  activeTab === tab.id
                    ? {
                        color: "oklch(0.65 0.13 160)",
                        borderColor: "oklch(0.65 0.13 160)",
                      }
                    : {
                        color: "oklch(0.55 0 0)",
                        borderColor: "transparent",
                      }
                }
              >
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div>
            {activeTab === "erd" && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-foreground">01 — Entity Relationship Diagram</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    7 entities, 8 relationships. The data model that powers the full feature.
                  </p>
                </div>
                <ERDDiagram />
              </div>
            )}
            {activeTab === "stack" && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-foreground">02 — Tools & Technology Stack</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Every choice with a reason, not just a name. Click to expand.
                  </p>
                </div>
                <TechStack />
              </div>
            )}
            {activeTab === "plan" && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-foreground">03 — 1-Week Build Plan</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    5 phases. Sequenced to de-risk the AI integration early.
                  </p>
                </div>
                <BuildPlan />
              </div>
            )}
            {activeTab === "assumptions" && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-foreground">04 — Assumptions & Open Questions</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    What I assumed, what I&apos;d validate first, and the risks already scoped.
                  </p>
                </div>
                <Assumptions />
              </div>
            )}
            {activeTab === "loom" && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-foreground">05 — Loom Video Script</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Word-for-word script with director notes. Target: 2&apos;45&quot;.
                  </p>
                </div>
                <LoomScript />
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>
            This brief and all work produced are kept confidential and will not be used for any commercial purpose.
          </span>
          <a
            href="mailto:zoe.makin@minimalviablelaunch.io"
            className="text-accent hover:underline shrink-0"
          >
            zoe.makin@minimalviablelaunch.io
          </a>
        </footer>
      </main>
    </div>
  )
}
