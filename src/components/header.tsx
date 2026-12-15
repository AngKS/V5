"use client";
import { timing } from "./motion";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { useGuideLayout } from "./adaptive-page";
import { blocks } from "@/lib/view-plan";
import { Icon } from "@/components/icon";
import { profile } from "@/content/profile";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
export function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const reduced = useReducedMotion();
  const menuRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const concealed = hidden && !open && !keyboardFocus;

  useEffect(() => {
    setHidden(false);
    // Clamp Safari's elastic overscroll so an edge bounce cannot reverse the
    // intended direction. Accumulate small deltas without reacting to jitter.
    const position = () =>
      Math.max(
        0,
        Math.min(
          window.scrollY,
          document.documentElement.scrollHeight - window.innerHeight,
        ),
      );
    let last = position();
    let isCompact = last > 96;
    setCompact(isCompact);
    let distance = 0;
    let isHidden = false;
    let frame = 0;
    const update = () => {
      frame = 0;
      const current = position();
      const delta = current - last;
      last = current;
      const nextCompact = isCompact ? current > 32 : current > 96;
      if (nextCompact !== isCompact) {
        isCompact = nextCompact;
        setCompact(nextCompact);
      }
      if (open || keyboardFocus) return;
      if (Math.sign(delta) !== Math.sign(distance)) distance = 0;
      distance += delta;
      const next =
        current <= 96
          ? false
          : distance >= 32
            ? true
            : distance <= -10
              ? false
              : isHidden;
      if (current <= 96) distance = 0;
      if (next !== isHidden) {
        isHidden = next;
        distance = 0;
        setHidden(next);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [open, keyboardFocus]);
  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !menuRef.current?.contains(target) &&
        !toggleRef.current?.contains(target)
      )
        setOpen(false);
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", dismissOutside, true);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside, true);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [open]);
  const view = useGuideLayout();
  const names = {
    Career: ["Experience", "experience"],
    Work: ["Work", "portfolio"],
    Repos: ["Projects", "projects"],
    Evidence: ["Results", "results"],
    Bio: ["About", "about"],
    Writing: ["Writing", "writing"],
  };
  const links =
    view.layout >= 0
      ? [
          ...blocks(view)
            .slice(0, 3)
            .map((k) => names[k]),
          ["Contact", "contact"],
        ]
      : [
          ["Work", "portfolio"],
          ["About", "about"],
          ["Writing", "writing"],
          ["Contact", "contact"],
        ];
  return (
    <div className="header-slot">
      <motion.header
        className="header"
        data-hidden={concealed}
        data-compact={compact}
        initial={false}
        animate={{ y: concealed ? "-110%" : "0%" }}
        transition={reduced ? { duration: 0 } : timing.header}
        onFocusCapture={(event) => {
          if (event.target.matches(":focus-visible")) setKeyboardFocus(true);
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setKeyboardFocus(false);
        }}
      >
        <a
          className="wordmark"
          data-cyber="ANGKS"
          href="#home"
          {...analyticsAttributes("navigation_clicked", "home", "header")}
          aria-label="Kah Shin, home"
        >
          ANGKS
          <span>
            <Icon name="starburst" />
          </span>
        </a>
        <noscript>
          <span className="static-navigation" hidden />
        </noscript>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              data-cyber={label}
              {...analyticsAttributes(
                "navigation_clicked",
                id === "portfolio" ? "selected_work" : id,
                "header",
              )}
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          className="header-note"
          href="#contact"
          {...analyticsAttributes(
            "navigation_clicked",
            "contact",
            "header_cta",
          )}
        >
          LET’S TALK{" "}
          <span>
            <Icon name="arrow-up-right" />
          </span>
        </a>
        <button
          ref={toggleRef}
          className="menu-button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          {...analyticsAttributes(
            "interface_action",
            open ? "close" : "open",
            "mobile_menu",
          )}
          onClick={() => setOpen(!open)}
        >
          {open ? "CLOSE" : "MENU"} <Icon name={open ? "minus" : "plus"} />
        </button>
        <AnimatePresence>
          {open && (
            <motion.nav
              ref={menuRef}
              id="mobile-menu"
              className="mobile-nav"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: reduced ? 0 : -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {links.map(([label, id]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  {...analyticsAttributes(
                    "navigation_clicked",
                    id === "portfolio" ? "selected_work" : id,
                    "mobile_menu",
                  )}
                  onClick={() => setOpen(false)}
                >
                  {label} <Icon name="arrow-up-right" />
                </a>
              ))}
              <a
                className="mobile-resume-button"
                href={profile.resume}
                {...analyticsAttributes("resume_clicked", "pdf", "mobile_menu")}
                onClick={() => setOpen(false)}
              >
                Résumé (PDF) <Icon name="arrow-up-right" />
              </a>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
    </div>
  );
}
