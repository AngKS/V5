"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import {
  fieldNotes,
  noteById,
  noteRepository,
  type FieldPanel,
} from "@/content/knowledge";
import {
  analyticsAttributes,
  trackPortfolioEvent,
} from "@/lib/portfolio-analytics";
import { useGuideLayout } from "./guide-layout";
import { PreviewButton } from "./live-preview";
import { Panel } from "./portfolio-metrics";
import { Button } from "./ui/button";
import { BenchmarkChart, testNames } from "./field-benchmarks";
import { ImplementationMap } from "./field-implementation";
import { Lesson } from "./field-lessons";
import "./field-panels.css";

const sections = {
  Benchmarks: ["benchmarks", "Benchmarks"],
  Implementation: ["implementation", "Implementation"],
  Lessons: ["lessons", "Lessons"],
} as const;

function FieldPanelView({ kind }: { kind: FieldPanel }) {
  const { matches, intentId } = useGuideLayout();
  const selected = matches
    ?.map(noteById)
    .filter((note) => note?.panel === kind);
  const first = selected?.[0];
  // Reset on a new answer, but retain reader choices through puzzle moves.
  return first ? (
    <Edition key={intentId + first.slug} kind={kind} start={first.slug} />
  ) : null;
}

function Edition({ kind, start }: { kind: FieldPanel; start: string }) {
  const [slug, setSlug] = useState(start);
  const note = noteById("note." + slug)!;
  const [id, title] = sections[kind];
  const repo = noteRepository(note);
  function select(next: string) {
    if (noteById("note." + next)?.panel !== kind) return;
    setSlug(next);
    trackPortfolioEvent("guide_action", next, id);
  }
  return (
    <Panel
      id={id}
      title={title}
      source={
        <a
          href={"/knowledge#" + slug}
          {...analyticsAttributes("guide_action", slug, "field_notes")}
        >
          Field notes <ArrowUpRight size={16} />
        </a>
      }
    >
      <div className="field-visual" data-note={slug}>
        <div className="fv-frame">
          {kind === "Benchmarks" ? (
            <div
              className="fv-tests"
              role="group"
              aria-label="Lychee AI benchmark"
            >
              {Object.entries(testNames).map(([key, name]) => (
                <Button
                  key={key}
                  variant="ghost"
                  aria-pressed={key === slug}
                  onClick={() => select(key)}
                >
                  {name}
                </Button>
              ))}
            </div>
          ) : (
            <div className="fv-picker">
              <label>
                <strong>{note.subject}</strong>
                <select
                  aria-label={
                    kind === "Lessons"
                      ? "Choose a lesson"
                      : "Choose an implementation"
                  }
                  value={slug}
                  onChange={(e) => select(e.target.value)}
                >
                  {fieldNotes
                    .filter((n) => n.panel === kind)
                    .map((n) => (
                      <option key={n.slug} value={n.slug}>
                        {n.subject} · {n.title}
                      </option>
                    ))}
                </select>
                <span aria-hidden="true">
                  {note.title} <ChevronDown size={20} />
                </span>
              </label>
              {note.repo && <PreviewButton repo={note.repo} />}
              {repo && (
                <a
                  href={repo}
                  {...analyticsAttributes("outbound_clicked", slug, id)}
                >
                  GitHub <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          )}
          <div key={slug} className="fv-enter">
            {kind === "Benchmarks" ? (
              <BenchmarkChart slug={slug} />
            ) : kind === "Implementation" ? (
              <ImplementationMap slug={slug} />
            ) : (
              <Lesson slug={slug} />
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
}

export function BenchmarkPanel() {
  return <FieldPanelView kind="Benchmarks" />;
}
export function ImplementationPanel() {
  return <FieldPanelView kind="Implementation" />;
}
export function LessonsPanel() {
  return <FieldPanelView kind="Lessons" />;
}
