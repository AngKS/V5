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
  title: { absolute: "Engine room — Kah Shin Ang" },
  description:
    "An interactive factory floor exploring the design, code, content, infrastructure and AI behind this portfolio.",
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
      <a className="skip-link" href="#engine-station-select">
        Skip to station selector
      </a>
      <main className="engine-page">
        <EngineFactory modelUrl={modelUrl} breachModelUrl={breachModelUrl} />
        <SiteFooter />
      </main>
      <TerminalHatch />
    </>
  );
}
