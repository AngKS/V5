"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Compass } from "lucide-react";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import "./playground-link.css";

export function PlaygroundLink() {
  const hero = useRef<HTMLAnchorElement>(null);
  const [past, setPast] = useState(false);
  const [expanded, expand] = useState(false);
  const touch = useRef(false);
  useEffect(() => {
    const node = hero.current?.closest(".intro-hero");
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPast(entry.boundingClientRect.bottom <= 0);
      expand(false);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const timer = setTimeout(() => expand(false), 4500);
    return () => clearTimeout(timer);
  }, [expanded]);
  return (
    <>
      <Link
        href="/playground"
        className="guide-trigger"
        ref={hero}
        {...analyticsAttributes("navigation_clicked", "playground", "hero")}
      >
        <Compass size={19} />
        Personalise your visit
        <ArrowRight size={16} />
      </Link>
      {past &&
        createPortal(
          <Link
            className="guide-float"
            href="/playground"
            aria-label="Personalise visit"
            data-expanded={expanded}
            onPointerDown={(e) => {
              touch.current =
                e.pointerType === "touch" || e.pointerType === "pen";
            }}
            onBlur={() => expand(false)}
            onClick={(e) => {
              if (touch.current && e.detail !== 0 && !expanded) {
                e.preventDefault();
                expand(true);
              }
              touch.current = false;
            }}
            {...analyticsAttributes(
              "navigation_clicked",
              "playground",
              "floating",
            )}
          >
            <Compass size={23} />
            <span>Personalise visit</span>
          </Link>,
          document.body,
        )}
    </>
  );
}
