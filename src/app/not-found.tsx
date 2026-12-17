import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { Icon } from "@/components/icon";
import Link from "next/link";
import { TerminalHatch } from "@/components/terminal-hatch";
import { DiscoveryAward, Discoveries } from "@/components/discoveries";
import { LostDetector } from "@/components/lost-detector";
import { ComicInk } from "@/components/comic-ink";
export default function NotFound() {
  return (
    <main className="not-detected wrap">
      <DiscoveryAward id="lost" />
      <Link
        className="wordmark"
        href="/"
        {...analyticsAttributes(
          "navigation_clicked",
          "home",
          "not_found_wordmark",
        )}
      >
        ANGKS
        <span>
          <Icon name="starburst" />
        </span>
      </Link>
      <LostDetector />
      <h1 className="breach-heading">
        <ComicInk>Page not</ComicInk>
        <br />
        <ComicInk>found</ComicInk>
        <span className="accent">.</span>
      </h1>
      <p>Check the address or return to the home page.</p>
      <Link
        href="/"
        className="text-link"
        {...analyticsAttributes("navigation_clicked", "home", "not_found")}
      >
        Back to home <Icon name="arrow-up-right" />
      </Link>
      <Discoveries />
      <TerminalHatch />
    </main>
  );
}
