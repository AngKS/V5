"use client";

import { analyticsAttributes } from "@/lib/portfolio-analytics";
import type { Article } from "@/lib/content";
import "./writing-list.css";

export function WritingList({ articles }: { articles: Article[] }) {
  return (
    <div className="writing-list">
      {articles.map(({ date, title, url, excerpt, cover }) => (
        <article className="writing-card" key={url}>
          {cover && (
            <img
              src={cover}
              alt=""
              width={720}
              height={450}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              ref={(image) => {
                if (image?.complete && image.naturalWidth === 0)
                  image.hidden = true;
              }}
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
          )}
          <div className="writing-card-body">
            <p className="writing-date">
              {date === "On Medium" ? "Medium" : `${date} · Medium`}
            </p>
            <h3>
              <a
                href={url}
                {...analyticsAttributes(
                  "outbound_clicked",
                  "medium_story",
                  "writing",
                )}
              >
                {title}
              </a>
            </h3>
            {excerpt && <p className="writing-excerpt">{excerpt}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}
