import "./comic-ink.css";

/** Static text with a breach-only decorative layer and one accessible text copy. */
export function ComicInk({ children }: { children: string }) {
  return (
    <span className="comic-ink">
      <span className="comic-ink__text">{children}</span>
      <span className="comic-ink__film" data-text={children} aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
