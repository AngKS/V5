import { useState, type ReactNode } from "react";
import {
  browserTrial as steps,
  gpuTrial as gpu,
  routingTrial as prompts,
  storageTrial as io,
  startupTrial as js,
  traffic,
} from "@/content/lychee-benchmarks";
import { Button } from "./ui/button";
import { analyticsAttributes } from "@/lib/portfolio-analytics";

export const testNames = {
  "lychee-decisions": "Decisions",
  "lychee-webgpu": "WebGPU",
  "lychee-routing": "Prompts",
  "lychee-storage": "IndexedDB",
  "lychee-startup": "Startup",
};

function Chart({
  value,
  label,
  context,
  title,
  children,
  finding,
}: {
  value: string;
  label: string;
  context: string;
  title: string;
  children: ReactNode;
  finding: string;
}) {
  return (
    <figure className="fv-chart" aria-label={title}>
      <div className="fv-result">
        <span className="fv-stamp">Lychee AI</span>
        <strong>{value}</strong>
        <b>{label}</b>
        <span>{context}</span>
      </div>
      <div className="fv-plot" aria-live="polite">
        <h3>{title}</h3>
        {children}
      </div>
      <figcaption>{finding}</figcaption>
    </figure>
  );
}

function Decisions() {
  const groups = [
    ["Correct", steps.correct, "correct"],
    ["Incorrect", steps.selected - steps.correct, "incorrect"],
    ["Below threshold", steps.total - steps.selected, "excluded"],
  ] as const;
  return (
    <Chart
      title={steps.total + " browser steps"}
      value={((100 * steps.correct) / steps.selected).toFixed(1) + "%"}
      label="Accuracy at or above the threshold"
      context={
        steps.selected +
        " steps met the " +
        steps.threshold +
        " confidence threshold."
      }
      finding={
        "A fast decision didn't guarantee a faster task. In a separate Gemma trial, the model made no errors in " +
        steps.gemmaSteps +
        " steps, yet the median task took " +
        steps.taskDeltaSeconds +
        " seconds longer."
      }
    >
      <div className="fv-matrix" aria-hidden="true">
        {groups.map(([, n, mark]) =>
          Array.from({ length: n }, (_, i) => (
            <i key={mark + i} data-mark={mark} />
          )),
        )}
      </div>
      <ul className="fv-key">
        {groups.map(([name, n, mark]) => (
          <li key={mark}>
            <i data-mark={mark} />
            <b>{n}</b> {name}
          </li>
        ))}
      </ul>
      <div className="fv-median">
        Median decision time after warmup{" "}
        <strong>{steps.warmMedianMs} ms</strong>
      </div>
    </Chart>
  );
}

function Routing() {
  const variants = [
    ["Original prompt", prompts.original],
    ["Tool order specified", prompts.ordered],
    ["Document tool named", prompts.explicit],
  ] as const;
  return (
    <Chart
      value={prompts.explicit + "/" + prompts.total}
      label="Scenarios passed"
      title="Correct tool choices"
      context="Gemma with the revised instructions."
      finding="Gemma sometimes wrote markup in chat. The final prompt explained that only the CreateArtifact tool could create a document."
    >
      {variants.map(([name, count]) => (
        <div className="fv-row" key={name}>
          <div>
            {name}
            <strong>
              {count} of {prompts.total}
            </strong>
          </div>
          <div className="fv-strip" aria-hidden="true">
            {Array.from({ length: prompts.total }, (_, i) => (
              <i key={i} data-mark={i < count ? "correct" : "excluded"} />
            ))}
          </div>
        </div>
      ))}
    </Chart>
  );
}

// Both marks share a zero baseline. A very small value still has a numeric label.
function Bars({
  names,
  values,
  format,
}: {
  names: [string, string];
  values: readonly [number, number];
  format: (v: number) => string;
}) {
  const max = Math.max(...values);
  return (
    <div className="fv-bars">
      {values.map((v, i) => (
        <div key={names[i]} className="fv-row">
          <div>
            {names[i]}
            <strong>{format(v)}</strong>
          </div>
          <div className="fv-track" aria-hidden="true">
            <i style={{ width: (100 * v) / max + "%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Storage() {
  const [mode, setMode] = useState<"reads" | "writes">("writes");
  const [before, after] = io[mode];
  return (
    <Chart
      value={((1 - after / before) * 100).toFixed(1) + "%"}
      label={
        "Less data " + (mode === "writes" ? "written" : "read") + " per second"
      }
      context={"Measured during a " + io.turns + "-turn chat."}
      title="IndexedDB traffic"
      finding="Kah Shin saved the instructions once and stored progress separately. Updating a task no longer meant rewriting its instructions."
    >
      <div className="fv-switch" role="group" aria-label="Database operation">
        {(["writes", "reads"] as const).map((key) => (
          <Button
            variant="ghost"
            key={key}
            aria-pressed={mode === key}
            onClick={() => setMode(key)}
            {...analyticsAttributes("guide_action", key, "benchmarks")}
          >
            {key === "writes" ? "Writes" : "Reads"}
          </Button>
        ))}
      </div>
      <Bars
        names={["Combined record", "Separate records"]}
        values={io[mode]}
        format={(v) => traffic(v) + "/s"}
      />
    </Chart>
  );
}

export function BenchmarkChart({ slug }: { slug: string }) {
  switch (slug) {
    case "lychee-decisions":
      return <Decisions />;
    case "lychee-routing":
      return <Routing />;
    case "lychee-storage":
      return <Storage />;
    case "lychee-webgpu":
      return (
        <Chart
          title="Median time per decision"
          value={gpu.int8Ms - gpu.fp16Ms + " ms"}
          label="Saved per decision"
          context={
            "Both versions chose the right element in " +
            gpu.correct +
            " of " +
            gpu.total +
            " cases."
          }
          finding="On longer pages the 8-bit version still needed a 32-bit intermediate calculation. Its memory use exceeded the GPU buffer limit."
        >
          <Bars
            names={["8-bit model", "Fused 16-bit model"]}
            values={[gpu.int8Ms, gpu.fp16Ms]}
            format={(v) => v + " ms"}
          />
        </Chart>
      );
    case "lychee-startup":
      return (
        <Chart
          title="JavaScript at panel startup"
          value={js.beforeKB - js.afterKB + " KB"}
          label="Deferred until needed"
          context={
            ((1 - js.afterKB / js.beforeKB) * 100).toFixed(1) +
            "% smaller initial load in this audit."
          }
          finding="Kah Shin traced imports across the whole panel and deferred the maths renderer, HTML parser and Model Context Protocol client."
        >
          <Bars
            names={["Original bundle", "With lazy loading"]}
            values={[js.beforeKB, js.afterKB]}
            format={(v) => v.toLocaleString("en-GB") + " KB"}
          />
        </Chart>
      );
    default:
      return null;
  }
}
