import { useEffect, useState } from "react";
import { referral, score, signals, type Signal } from "@/lib/guide";

const key = "portfolio.playground.activity.v1";

export function useSuggestions(accepted: boolean) {
  const [history, setHistory] = useState<Signal[] | null>(null);
  function save(next: Signal[] | null) {
    setHistory(next);
    try {
      if (next) sessionStorage.setItem(key, JSON.stringify(next));
      else sessionStorage.removeItem(key);
    } catch {}
  }
  function toggleSuggestions(on: boolean) {
    const source = on ? referral(document.referrer) : undefined;
    save(on ? (source ? [source] : []) : null);
  }
  useEffect(() => {
    if (!accepted) return;
    try {
      const data = JSON.parse(sessionStorage.getItem(key) ?? "null");
      if (Array.isArray(data))
        setHistory(
          data.filter(
            (s) => typeof s === "string" && Object.hasOwn(signals, s),
          ),
        );
    } catch {}
  }, [accepted]);
  useEffect(() => {
    if (!history || !accepted) return;
    const record = (s: Signal) => {
      if (!history.includes(s)) {
        save([...history, s]);
      }
    };
    const click = (e: Event) => {
      if (!(e.target instanceof Element)) return;
      const href = e.target.closest("a")?.getAttribute("href");
      if (href === "/resume.pdf") record("Résumé link");
      else if (href === "/engine") record("Engine Room");
      else if (href?.startsWith("https://github.com/")) record("GitHub link");
      else if (href === "#contact" || href?.startsWith("mailto:"))
        record("Contact link");
      else if (href === "#writing") record("Writing");
      else if (href === "#about") record("About");
      else if (e.target.closest(".career-chapter:not([open]) summary"))
        record("Experience expanded");
    };
    let timer = 0;
    const hover = (e: Event) => {
      if (!(e.target instanceof Element)) return;
      const card = e.target.closest(".repo-card");
      if (!card) return;
      const id = card.querySelector("h3")?.dataset.portfolioView;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (
          !document.hidden &&
          card.isConnected &&
          (card.matches(":hover") || card.matches(":focus-within"))
        ) {
          if (id === "mocha-docs") record("Mocha Docs");
          if (id === "lychee-ai") record("Lychee AI");
        }
      }, 1800);
    };
    document.addEventListener("click", click, true);
    document.addEventListener("pointerover", hover);
    document.addEventListener("focusin", hover);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("focusin", hover);
      clearTimeout(timer);
    };
  }, [history, accepted]);

  return {
    suggested: score(history ?? []).index,
    enabled: !!history,
    toggleSuggestions,
  };
}
