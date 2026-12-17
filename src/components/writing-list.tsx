"use client";

import { analyticsAttributes } from "@/lib/portfolio-analytics";
import type { Article } from "@/lib/content";
import { motion, useReducedMotion } from "motion/react";
import { useGuideLayout } from "./guide-layout";
import { timing } from "./motion";
import "./writing-list.css";

export function WritingList({ articles }: { articles: Article[] }) {
  const { layout, stories = [] } = useGuideLayout();
  const reduced = useReducedMotion();
  const ranked =
    layout < 0
      ? articles
      : [...new Set([...stories, ...articles.keys()])]
          .map((i) => articles[i])
          .filter(Boolean);
  const order = stories.join(",");
  return (
    <div className="writing-list">
      {ranked.map(({ date, title, url, excerpt, cover }) => (
        <motion.article
          layoutDependency={order}
          layout={layout >= 0 && !reduced ? "position" : false}
          transition={{ layout: { duration: timing.reveal } }}
          className="writing-card"
          key={url}
        >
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
        </motion.article>
      ))}
    </div>
  );
}
