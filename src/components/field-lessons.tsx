import { useState } from "react";
import { Button } from "./ui/button";
import { analyticsAttributes } from "@/lib/portfolio-analytics";

type Choice = [label: string, heading: string, explanation: string];
const lessons: Record<string, [Choice, Choice]> = {
  "snap-and-solve": [
    [
      "Pinch",
      "Hold for 100 milliseconds",
      "A brief wobble in the webcam image can look like a gesture. The game waits for the pinch to hold before it grabs the tile.",
    ],
    [
      "Release",
      "Open a little wider",
      "The fingers have to move farther apart to release a tile. The gap between the two thresholds prevents small movements from dropping it.",
    ],
  ],
  "vision-workshop": [
    [
      "Test suite",
      "23 checks passed",
      "Kah Shin applied the answer key to a fresh copy of the starter. The automated checks verified that the completed exercises worked together.",
    ],
    [
      "Live camera",
      "Check the physical gesture",
      "The tests can't measure camera lag or recognise a hand in poor light. Students still need to try dragging and releasing a tile on a webcam.",
    ],
  ],
  "deep-learning-workshop": [
    [
      "Validation loss",
      "Save epoch three",
      "The workshop notebook kept the checkpoint with the lowest validation loss. That score accounts for how confident the model was.",
    ],
    [
      "Accuracy",
      "Peak at epoch five",
      "Counting correct classifications would have picked a different checkpoint. The rehearsal shows why the choice of metric matters.",
    ],
  ],
  "mcp-workshop": [
    [
      "Description",
      "Change one instruction",
      "Keep the Python tool and the request fixed. Edit only what the description tells the model about when to use that tool.",
    ],
    [
      "Tool choice",
      "Repeat the same request",
      "Check which tool the model selects. The exercise isolates how a description can influence a decision, even when the code stays the same.",
    ],
  ],
  "builders-lodge": [
    [
      "Team goals",
      "Set a milestone",
      "Each team chose a goal for its own demo. That gave reviewers a concrete way to judge what changed over the programme.",
    ],
    [
      "Peer testing",
      "Swap projects",
      "Teams tried each other's builds before the final bug hunt. That gave the original builders time to act on feedback before demo night.",
    ],
  ],
};

// These are schematic illustrations, not simulated model outputs or training curves.
function Drawing({ slug, second }: { slug: string; second: boolean }) {
  return (
    <svg
      viewBox="0 0 288 154"
      className="fv-illustration"
      aria-hidden="true"
      stroke="var(--drawing-ink)"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      {slug === "snap-and-solve" ? (
        <>
          <g fill="var(--drawing-paper)">
            {[0, 1, 2, 3, 5].map((i) => (
              <rect
                key={i}
                x={76 + (i % 3) * 47}
                y={31 + Math.floor(i / 3) * 47}
                width="42"
                height="42"
                rx="3"
              />
            ))}
          </g>
          <g
            transform={
              second
                ? "translate(123 78)"
                : "translate(123 55) rotate(-9 21 21)"
            }
          >
            <rect
              width="42"
              height="42"
              x="3"
              y="4"
              fill="var(--drawing-ink)"
            />
            <rect width="42" height="42" fill="var(--feature-label)" />
            <path d="m11 22 7 7 14-17" />
          </g>
          <g stroke="var(--feature-label)" strokeWidth="4">
            <path
              d={
                second
                  ? "M31 77h30m-19-12L30 77l12 12M255 77h-30m18-12 12 12-12 12"
                  : "M30 77h30M48 65l12 12-12 12M256 77h-30m12-12-12 12 12 12"
              }
            />
          </g>
        </>
      ) : slug === "deep-learning-workshop" ? (
        <>
          <path d="M27 79H260" stroke="white" />
          {Array.from({ length: 5 }, (_, i) => {
            const x = 34 + i * 55,
              selected = i === (second ? 4 : 2);
            return (
              <g key={i} transform={"translate(" + x + " 79)"}>
                {selected && (
                  <path d="M-9-42H9L0-30Z" fill="var(--feature-label)" />
                )}
                <circle
                  r={selected ? 19 : 14}
                  fill={
                    selected ? "var(--feature-label)" : "var(--drawing-paper)"
                  }
                />
                <text
                  textAnchor="middle"
                  y="5"
                  stroke="none"
                  fontSize="15"
                  fontWeight="bold"
                  fill="var(--drawing-ink)"
                >
                  {i + 1}
                </text>
              </g>
            );
          })}
          <text
            x="144"
            y="132"
            textAnchor="middle"
            fontSize="15"
            stroke="none"
            fill="white"
          >
            Training epoch
          </text>
        </>
      ) : slug === "vision-workshop" ? (
        <>
          <rect
            x="46"
            y="20"
            width="199"
            height="121"
            fill="var(--drawing-ink)"
          />
          <rect
            x="42"
            y="15"
            width="199"
            height="121"
            fill="var(--drawing-paper)"
          />
          <path d="M42 35H240M51 25H54M61 25H64M71 25H74" />
          {second ? (
            <>
              <path d="M85 71V52h19m73 0h19v19m0 28v19h-19m-73 0H85V99" />
              <circle cx="141" cy="85" r="29" fill="var(--feature-label)" />
              <circle cx="141" cy="85" r="15" fill="var(--drawing-ink)" />
              <circle cx="148" cy="78" r="4" fill="white" stroke="none" />
            </>
          ) : (
            Array.from({ length: 23 }, (_, i) => (
              <path
                key={i}
                transform={
                  "translate(" +
                  (64 + (i % 8) * 21) +
                  " " +
                  (55 + Math.floor(i / 8) * 27) +
                  ")"
                }
                d="m0 6 5 5 8-10"
              />
            ))
          )}
        </>
      ) : slug === "mcp-workshop" ? (
        <>
          <rect
            x="26"
            y="39"
            width="135"
            height="83"
            fill="var(--drawing-ink)"
          />
          <rect
            x="22"
            y="34"
            width="135"
            height="83"
            fill="var(--drawing-paper)"
          />
          <path d="M37 52h62m-62 41h93" />
          <path d="M37 73h97" strokeWidth="15" stroke="var(--feature-label)" />
          <path d="M37 73h85" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path
                d={"M158 74L216 " + (28 + 47 * i)}
                stroke="white"
                strokeDasharray={second && i === 1 ? "none" : "3 6"}
              />
              <rect
                x="216"
                y={13 + 47 * i}
                width="42"
                height="32"
                fill={
                  second && i === 1
                    ? "var(--feature-label)"
                    : "var(--drawing-paper)"
                }
              />
            </g>
          ))}
          {second && <path d="m228 75 6 7 12-14" />}
        </>
      ) : (
        <>
          {[0, 1].map((i) => (
            <g key={i} transform={"translate(" + (27 + i * 154) + " 26)"}>
              <rect
                x="4"
                y="5"
                width="80"
                height="102"
                fill="var(--drawing-ink)"
              />
              <rect width="80" height="102" fill="var(--drawing-paper)" />
              <path d="M14 57h52M14 72h35M14 86h45" />
              {(second ? 1 - i : i) === 0 ? (
                <circle cx="40" cy="28" r="15" fill="var(--feature-label)" />
              ) : (
                <path d="M40 10 58 42H22Z" fill="var(--feature-label)" />
              )}
            </g>
          ))}
          {second && (
            <path
              d="M123 60h44l-11-10m11 10-11 10m11 22h-44l11-10m-11 10 11 10"
              stroke="white"
            />
          )}
        </>
      )}
    </svg>
  );
}

export function Lesson({ slug }: { slug: string }) {
  const [index, choose] = useState(0);
  const steps = lessons[slug];
  if (!steps) return null;
  const [, heading, body] = steps[index];
  return (
    <div className="fv-lesson">
      <div className="fv-art">
        <Drawing slug={slug} second={index === 1} />
      </div>
      <div className="fv-reading">
        <div className="fv-switch" role="group" aria-label="Explore the lesson">
          {steps.map(([label], i) => (
            <Button
              variant="ghost"
              key={label}
              aria-pressed={index === i}
              onClick={() => choose(i)}
              {...analyticsAttributes(
                "guide_action",
                slug,
                "lesson_" + (i + 1),
              )}
            >
              {label}
            </Button>
          ))}
        </div>
        <div key={index} aria-live="polite" className="fv-enter">
          <h3>{heading}</h3>
          <p>{body}</p>
        </div>
      </div>
    </div>
  );
}
