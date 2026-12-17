"use client";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import { projectWebsite } from "@/lib/demos";

// Render markdown as React nodes. Only GitHub-hosted images can load inline.
// Links open independently, never as a new iframe source.
export default function ProjectDocument({
  repo,
  markdown,
}: {
  repo: string;
  markdown: string;
}) {
  return (
    <article
      className="demo-document"
      tabIndex={0}
      aria-label={repo + " README"}
    >
      <Markdown
        remarkPlugins={[gfm]}
        skipHtml
        urlTransform={(url, key) => {
          const image = key === "src";
          if (!url || url.startsWith("//") || url.includes("\\")) return "";
          const base = image
            ? "https://raw.githubusercontent.com/AngKS/" + repo + "/HEAD/"
            : "https://github.com/AngKS/" + repo + "/blob/HEAD/";
          try {
            const target = new URL(url, base);
            if (target.protocol !== "https:" || !projectWebsite(target.href))
              return "";
            if (
              image &&
              target.hostname !== "raw.githubusercontent.com" &&
              target.hostname !== "user-images.githubusercontent.com"
            )
              return "";
            return target.href;
          } catch {
            return "";
          }
        }}
        components={{
          a: ({ href, children }) =>
            href ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <>{children}</>
            ),
          img: ({ src, alt }) =>
            src ? (
              <img
                src={src}
                loading="lazy"
                alt={alt ?? ""}
                referrerPolicy="no-referrer"
              />
            ) : null,
        }}
      >
        {markdown}
      </Markdown>
    </article>
  );
}
