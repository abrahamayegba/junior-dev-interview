"use client"

import { useState } from "react"

type Entity = {
  name: string
  color: string
  fields: { name: string; type: string; note?: string }[]
}

const entities: Entity[] = [
  {
    name: "users",
    color: "oklch(0.65 0.13 160)",
    fields: [
      { name: "id", type: "uuid", note: "PK" },
      { name: "email", type: "text", note: "unique" },
      { name: "full_name", type: "text" },
      { name: "subscription_status", type: "enum", note: "active | trial | expired" },
      { name: "created_at", type: "timestamptz" },
    ],
  },
  {
    name: "scenarios",
    color: "oklch(0.65 0.18 240)",
    fields: [
      { name: "id", type: "uuid", note: "PK" },
      { name: "title", type: "text" },
      { name: "description", type: "text" },
      { name: "client_persona_id", type: "uuid", note: "FK → client_personas" },
      { name: "is_published", type: "boolean" },
      { name: "created_at", type: "timestamptz" },
    ],
  },
  {
    name: "client_personas",
    color: "oklch(0.72 0.15 55)",
    fields: [
      { name: "id", type: "uuid", note: "PK" },
      { name: "name", type: "text", note: 'e.g. "Adele"' },
      { name: "business_name", type: "text" },
      { name: "backstory", type: "text" },
      { name: "personality_traits", type: "jsonb" },
      { name: "system_prompt", type: "text", note: "AI agent instructions" },
      { name: "ai_model", type: "text", note: 'e.g. "gpt-4o"' },
      { name: "created_at", type: "timestamptz" },
    ],
  },
  {
    name: "scenario_documents",
    color: "oklch(0.65 0.2 30)",
    fields: [
      { name: "id", type: "uuid", note: "PK" },
      { name: "scenario_id", type: "uuid", note: "FK → scenarios" },
      { name: "name", type: "text", note: 'e.g. "Purchase Invoices Q3"' },
      { name: "document_type", type: "enum", note: "invoice | receipt | statement…" },
      { name: "file_url", type: "text" },
      { name: "is_required", type: "boolean" },
      { name: "trigger_keywords", type: "jsonb", note: "phrases that unlock it" },
      { name: "created_at", type: "timestamptz" },
    ],
  },
  {
    name: "scenario_sessions",
    color: "oklch(0.6 0.18 300)",
    fields: [
      { name: "id", type: "uuid", note: "PK" },
      { name: "user_id", type: "uuid", note: "FK → users" },
      { name: "scenario_id", type: "uuid", note: "FK → scenarios" },
      { name: "status", type: "enum", note: "in_progress | completed | abandoned" },
      { name: "started_at", type: "timestamptz" },
      { name: "completed_at", type: "timestamptz", note: "nullable" },
    ],
  },
  {
    name: "chat_messages",
    color: "oklch(0.65 0.13 160)",
    fields: [
      { name: "id", type: "uuid", note: "PK" },
      { name: "session_id", type: "uuid", note: "FK → scenario_sessions" },
      { name: "sender_type", type: "enum", note: "learner | ai_client" },
      { name: "content", type: "text" },
      { name: "triggered_unlock", type: "uuid", note: "FK → vault_items (nullable)" },
      { name: "created_at", type: "timestamptz" },
    ],
  },
  {
    name: "document_vault_items",
    color: "oklch(0.72 0.15 55)",
    fields: [
      { name: "id", type: "uuid", note: "PK" },
      { name: "session_id", type: "uuid", note: "FK → scenario_sessions" },
      { name: "document_id", type: "uuid", note: "FK → scenario_documents" },
      { name: "unlocked_by_message_id", type: "uuid", note: "FK → chat_messages" },
      { name: "unlocked_at", type: "timestamptz" },
    ],
  },
]

const relationships = [
  { from: "scenarios", to: "client_personas", label: "has one", type: "many-to-one" },
  { from: "scenarios", to: "scenario_documents", label: "has many", type: "one-to-many" },
  { from: "scenario_sessions", to: "users", label: "belongs to", type: "many-to-one" },
  { from: "scenario_sessions", to: "scenarios", label: "instance of", type: "many-to-one" },
  { from: "chat_messages", to: "scenario_sessions", label: "belongs to", type: "many-to-one" },
  { from: "document_vault_items", to: "scenario_sessions", label: "belongs to", type: "many-to-one" },
  { from: "document_vault_items", to: "scenario_documents", label: "references", type: "many-to-one" },
  { from: "document_vault_items", to: "chat_messages", label: "triggered by", type: "many-to-one" },
]

export function ERDDiagram() {
  const [activeEntity, setActiveEntity] = useState<string | null>(null)

  const getRelated = (name: string) => {
    return relationships
      .filter((r) => r.from === name || r.to === name)
      .map((r) => (r.from === name ? r.to : r.from))
  }

  const isHighlighted = (name: string) => {
    if (!activeEntity) return true
    return name === activeEntity || getRelated(activeEntity).includes(name)
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground leading-relaxed">
        Hover over an entity to highlight its relationships. Every entity uses{" "}
        <code className="bg-secondary text-foreground px-1.5 py-0.5 rounded text-xs">uuid</code> primary keys for
        distributed-safe ID generation. The design intentionally separates the{" "}
        <em>template layer</em> (scenarios, personas, documents) from the{" "}
        <em>runtime layer</em> (sessions, messages, vault items) so scenarios are fully reusable.
      </p>

      {/* Relationship legend */}
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-px border-t border-dashed border-muted-foreground inline-block" />
          FK relationship
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-accent" />
          Hover to explore connections
        </span>
      </div>

      {/* Entity grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {entities.map((entity) => (
          <div
            key={entity.name}
            onMouseEnter={() => setActiveEntity(entity.name)}
            onMouseLeave={() => setActiveEntity(null)}
            className="rounded-lg border overflow-hidden cursor-default transition-all duration-200"
            style={{
              borderColor: isHighlighted(entity.name) ? entity.color : "oklch(0.22 0 0)",
              opacity: isHighlighted(entity.name) ? 1 : 0.35,
              background: "oklch(0.13 0 0)",
            }}
          >
            {/* Header */}
            <div
              className="px-4 py-2.5 flex items-center justify-between"
              style={{ backgroundColor: entity.color + "22", borderBottom: `1px solid ${entity.color}33` }}
            >
              <span className="font-mono text-sm font-semibold" style={{ color: entity.color }}>
                {entity.name}
              </span>
              <span className="text-xs text-muted-foreground font-mono">
                {entity.fields.filter((f) => f.note?.includes("FK")).length > 0
                  ? `${entity.fields.filter((f) => f.note?.includes("FK")).length} FK`
                  : "root"}
              </span>
            </div>
            {/* Fields */}
            <div className="divide-y divide-border">
              {entity.fields.map((field) => (
                <div key={field.name} className="px-4 py-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {field.note === "PK" && (
                      <span className="text-yellow-500 text-xs shrink-0">🔑</span>
                    )}
                    {field.note?.includes("FK") && (
                      <span className="text-blue-400 text-xs shrink-0">🔗</span>
                    )}
                    {field.note !== "PK" && !field.note?.includes("FK") && (
                      <span className="w-3.5 shrink-0" />
                    )}
                    <span className="font-mono text-xs text-foreground truncate">{field.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs text-muted-foreground">{field.type}</span>
                    {field.note && !["PK"].includes(field.note) && !field.note.includes("FK") && (
                      <span className="text-xs text-muted-foreground italic hidden lg:block truncate max-w-28">
                        {field.note}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Relationships list */}
      <div className="rounded-lg border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-secondary/40">
          <h4 className="text-sm font-semibold text-foreground">Relationships</h4>
        </div>
        <div className="divide-y divide-border">
          {relationships.map((rel, i) => (
            <div key={i} className="px-4 py-2.5 flex items-center gap-3 text-sm">
              <span className="font-mono text-xs text-foreground bg-secondary px-2 py-0.5 rounded shrink-0">
                {rel.from}
              </span>
              <span className="text-muted-foreground text-xs shrink-0">{rel.label} →</span>
              <span className="font-mono text-xs text-foreground bg-secondary px-2 py-0.5 rounded shrink-0">
                {rel.to}
              </span>
              <span className="text-xs text-muted-foreground ml-auto hidden sm:block">{rel.type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
