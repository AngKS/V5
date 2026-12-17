import type { PageConfig } from "next";
import Head from "next/head";
import { site } from "@/content/site";
import { Icon } from "@/components/icon";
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

// The contents, disclosure and permalinks use native HTML. Keep this single
// document out of React hydration, including on the first pointer event.
export const config: PageConfig = { unstable_runtimeJS: false };

export async function getStaticProps() {
  const { build } = await import("esbuild");
  const result = await build({
    entryPoints: ["src/lib/field-notes-browser.ts"],
    bundle: true,
    write: false,
    minify: true,
    platform: "browser",
    target: "es2020",
    define: {
      "process.env.VERCEL_ENV": JSON.stringify(process.env.VERCEL_ENV ?? ""),
    },
  });
  return { props: { script: result.outputFiles[0].text } };
}

const title = "Field notes | Kah Shin Ang";
const description =
  "Kah Shin Ang explains his research at FWD and how he built his projects.";
const canonical = site.url + "/knowledge";
const image = site.url + site.image;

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

export default function Knowledge({ script }: { script: string }) {
  return (
    <main id="main" className="field-edition">
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonical} />
        <meta name="author" content="Kah Shin Ang" />
        <meta name="application-name" content={site.name} />
        <meta name="category" content="technology" />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:site_name" content={site.name} />
        <meta property="og:locale" content="en_SG" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={image} />
        <meta property="og:image:alt" content={site.imageAlt} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />
        <meta name="twitter:image:alt" content={site.imageAlt} />
        <link rel="icon" href="/icon.png" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />
        <link
          rel="alternate"
          type="text/markdown"
          href="/KNOWLEDGE.md"
          title="Kah Shin Ang's field notes"
        />
        <link
          rel="alternate"
          type="application/json"
          href="/api/agent"
          title="Public portfolio data for agents"
        />
        <link
          rel="alternate"
          type="text/plain"
          href="/llms.txt"
          title="Portfolio information for AI agents"
        />
      </Head>
      <nav className="field-nav" aria-label="Portfolio">
        <a href="/">
          <ArrowLeft size={16} /> Home
        </a>
        <a href="/" className="wordmark" aria-label="Kah Shin Ang home">
          ANGKS
          <span>
            <Icon name="starburst" />
          </span>
        </a>
        <a href="/playground">
          Playground <ArrowRight size={16} />
        </a>
      </nav>
      <header>
        <div>
          <h1>
            Field notes<span className="accent">.</span>
          </h1>
          <p>
            Could a model pick up frustration in a Thai insurance chat? That was
            one of my questions at FWD. Here are a few of the experiments and
            design decisions behind my work.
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
          <a className="text-link" href="/playground">
            Open the playground
          </a>
        </div>
      </div>
      {/* Only the bundled local entry point, never article text or visitor input. */}
      <script type="module" dangerouslySetInnerHTML={{ __html: script }} />
    </main>
  );
}
