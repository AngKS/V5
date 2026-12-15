"use client";

import { useRef, useState } from "react";
import { useBreachMode } from "@/lib/breach-mode";
import dynamic from "next/dynamic";

const CyberPanda = dynamic(() =>
  import("./cyber-panda").then((module) => module.CyberPanda),
);

export function LostDetector() {
  const breached = useBreachMode();
  const [found, setFound] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={field}
      className="detector-field"
      data-found={breached && found}
      onPointerMove={(event) => {
        if (
          !breached ||
          event.pointerType !== "mouse" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty(
          "--track-x",
          `${((event.clientX - rect.left) / rect.width - 0.5) * 12}px`,
        );
        event.currentTarget.style.setProperty(
          "--track-y",
          `${((event.clientY - rect.top) / rect.height - 0.5) * 8}px`,
        );
      }}
      onPointerLeave={() => {
        field.current?.style.removeProperty("--track-x");
        field.current?.style.removeProperty("--track-y");
      }}
    >
      <span className="lost-digits" data-text="404" aria-hidden="true">
        404
      </span>
      <div className="searching-box" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      {breached && (
        <>
          <div className="lost-panda">
            <CyberPanda />
          </div>
          <button
            className="lost-reveal"
            type="button"
            aria-label="Reveal hidden signal"
            aria-pressed={found}
            onClick={() => setFound((value) => !value)}
          >
            <svg
              viewBox="0 0 32 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="4" />
              <circle cx="24" cy="8" r="4" />
              <rect x="5" y="7" width="22" height="21" rx="9" />
              <path d="M10 14h12v6H10zm6 9v2M12 14v6m8-6v6" />
            </svg>
          </button>
          <span className="sr-only" role="status">
            {found ? "Cyber-panda detected." : ""}
          </span>
        </>
      )}
    </div>
  );
}
