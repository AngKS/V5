import { analyticsAttributes } from "@/lib/portfolio-analytics";
import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { EngineFactory } from "@/components/engine-factory";
import { DiscoveryAward } from "@/components/discoveries";
import { SiteFooter } from "@/components/site-footer";
import { TerminalHatch } from "@/components/terminal-hatch";
import { PortfolioWebMCP } from "@/components/portfolio-webmcp";
import "./engine.css";

export const metadata: Metadata = {
  title: { absolute: "Engine room | Kah Shin Ang" },
  description:
    "Choose a station to see how I built the portfolio. I explain how it retrieves GitHub projects and answers questions about my work.",
  alternates: { canonical: "/engine" },
};

export default function EnginePage() {
  // The procedural factory remains usable before the authored Blender asset is
  // delivered. A valid export at this path is picked up at the next build.
  const modelUrl = existsSync(
    join(process.cwd(), "public/models/engine-room.glb"),
  )
    ? "/models/engine-room.glb"
    : undefined;
  const breachModelUrl = existsSync(
    join(process.cwd(), "public/models/engine-room-breach.glb"),
  )
    ? "/models/engine-room-breach.glb"
    : undefined;
  return (
    <>
      {modelUrl && (
        <link
          rel="preload"
          href={modelUrl}
          as="fetch"
          crossOrigin="anonymous"
        />
      )}
      <DiscoveryAward id="engine" />
      <PortfolioWebMCP />
      <a
        className="skip-link"
        href="#engine-station-select"
        {...analyticsAttributes(
          "navigation_clicked",
          "station_selector",
          "engine_skip_link",
        )}
      >
        Skip to station selector
      </a>
      <main className="engine-page">
        <EngineFactory modelUrl={modelUrl} breachModelUrl={breachModelUrl} />
      </main>
      <SiteFooter />
      <TerminalHatch />
    </>
  );
}
