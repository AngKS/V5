import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  FileText,
  List,
  Link2,
} from "lucide-react";
import { fieldNotes, knowledgeDate } from "@/content/knowledge";
import { profile } from "@/content/profile";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import "./knowledge.css";

export const metadata: Metadata = {
  title: "Field notes",
  description:
    "Kah Shin Ang explains his research at FWD and how he built his projects.",
  alternates: { canonical: "/knowledge" },
};

const number = (index: number) => String(index + 1).padStart(2, "0");

function Contents() {
  return (
    <ol>
      {fieldNotes.map((note, i) => (
        <li key={note.slug}>
          <a href={"#" + note.slug}>
            <span>{number(i)}</span>
            {note.slug.startsWith("fwd-") ? note.title : note.subject}
          </a>
        </li>
      ))}
    </ol>
  );
}

export default function Knowledge() {
  return (
    <main id="main" className="field-edition">
      <nav className="field-nav" aria-label="Portfolio">
        <Link href="/">
          <ArrowLeft size={16} /> Home
        </Link>
        <Link href="/" className="wordmark" aria-label="Kah Shin Ang home">
          ANGKS
          <span>
            <Icon name="starburst" />
          </span>
        </Link>
        <Link href="/playground">
          Playground <ArrowRight size={16} />
        </Link>
      </nav>
      <header>
        <div>
          <h1>
            Field notes<span className="accent">.</span>
          </h1>
          <p>
            At FWD, I studied how customers expressed frustration in Thai
            chatbot messages. These notes cover that research and the design
            choices in my projects.
          </p>
          <div className="field-meta">
            <span>Kah Shin Ang</span>
            <time dateTime={knowledgeDate}>
              {new Date(knowledgeDate).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: "UTC",
              })}
            </time>
            <a
              href="/KNOWLEDGE.md"
              {...analyticsAttributes(
                "navigation_clicked",
                "markdown",
                "knowledge",
              )}
            >
              <FileText size={15} />
              Markdown
            </a>
          </div>
        </div>
        <div className="field-art" aria-hidden="true" />
      </header>
      <div className="field-columns">
        <nav className="field-index" aria-label="Field notes">
          <h2>Contents</h2>
          <Contents />
        </nav>
        <details className="field-mobile-index">
          <summary>
            <List size={18} /> Contents
          </summary>
          <Contents />
        </details>
        <div>
          {fieldNotes.map((note, i) => (
            <article
              key={note.slug}
              id={note.slug}
              aria-labelledby={note.slug + "-title"}
            >
              <div className="field-kicker">
                <b>{number(i)}</b>
                <span>
                  {note.subject} · {note.kind}
                </span>
                <a aria-label={"Link to " + note.title} href={"#" + note.slug}>
                  <Link2 size={20} />
                </a>
              </div>
              <h2 id={note.slug + "-title"}>{note.title}</h2>
              <p>{note.summary}</p>
              <p>{note.detail}</p>
              <footer>
                <span>{note.basis}</span>
                {note.repo && (
                  <a
                    href={profile.github + "/" + note.repo}
                    {...analyticsAttributes(
                      "outbound_clicked",
                      note.slug,
                      "knowledge",
                    )}
                  >
                    GitHub <ArrowUpRight size={15} />
                  </a>
                )}
              </footer>
            </article>
          ))}
          <Link className="text-link" href="/playground">
            Open the playground
          </Link>
        </div>
      </div>
    </main>
  );
}
