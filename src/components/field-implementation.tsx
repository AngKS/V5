import { useState } from "react";
import {
  AppWindow,
  ArrowRight,
  AudioLines,
  Bot,
  Camera,
  CheckCheck,
  Cloud,
  CodeXml,
  Database,
  FileInput,
  FileText,
  FolderGit2,
  GalleryHorizontalEnd,
  GitMerge,
  Hand,
  Headphones,
  Image as Photo,
  Layers,
  ListOrdered,
  MessagesSquare,
  Mic,
  MousePointerClick,
  Package,
  Pause,
  ScanFace,
  Send,
  ShieldCheck,
  Timer,
  Users,
  Webhook,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { Button } from "./ui/button";
import { analyticsAttributes } from "@/lib/portfolio-analytics";

type Step = [icon: LucideIcon, name: string, detail: string];
const flows: Record<string, [Step, Step, Step]> = {
  "service-forms": [
    [
      FileInput,
      "Submission",
      "A form triggers a webhook when someone submits a response. The form owner can skip the manual export.",
    ],
    [
      Database,
      "DynamoDB",
      "The database keeps forms and submissions in separate records. Saving a new response leaves the rest of the team's data untouched.",
    ],
    [
      AppWindow,
      "Vue dashboard",
      "Team members can open one dashboard to review submissions across forms.",
    ],
  ],
  "service-cloud": [
    [
      MessagesSquare,
      "Message",
      "An incoming chat message starts the work. Between messages, the bot has nothing to process.",
    ],
    [
      Webhook,
      "Webhook",
      "The messaging service calls the webhook on arrival. That replaces the loop that kept checking for messages.",
    ],
    [
      Cloud,
      "AWS Lambda",
      "A function handles the event. Kah Shin kept release environments separate with CloudFormation templates.",
    ],
  ],
  "service-vision": [
    [
      Photo,
      "Photo",
      "Each photo needs a mask to separate the person from the background. Kah Shin compared MediaPipe, SegFormer and Segment Anything.",
    ],
    [
      ListOrdered,
      "Job queue",
      "The app puts each image job in a queue. It can respond to the person who submitted the photo while processing continues.",
    ],
    [
      ScanFace,
      "Segmentation",
      "AWS Lambda processes each job with MediaPipe. A container packages the model with its native libraries.",
    ],
  ],
  "service-pdf": [
    [
      FileText,
      "Template",
      "The server opens the existing blank PDF with pdf-lib. That preserves the original layout.",
    ],
    [
      MousePointerClick,
      "Field positions",
      "Each field has a measured position. A change to the form layout means checking those coordinates again.",
    ],
    [
      FileInput,
      "Filled form",
      "The server draws values directly onto the template, so the form needs no separate HTML layout.",
    ],
  ],
  "ndp-robotics": [
    [
      GalleryHorizontalEnd,
      "Tray grid",
      "Kah Shin programmed an Epson robot arm to work through the item positions in a tray.",
    ],
    [
      Hand,
      "Pick and place",
      "The arm moves through the grid one position at a time. The last pick marks the end of a cycle.",
    ],
    [
      Pause,
      "Refill pause",
      "The program pauses at the end of the tray. An operator can refill it before starting the next cycle.",
    ],
  ],
  "lychee-background": [
    [
      Timer,
      "Short request",
      "A Chrome service worker stayed alive for the 45-second request in Kah Shin's test.",
    ],
    [
      Pause,
      "Long request",
      "Chrome stopped the worker during a six-minute request. A task could lose its place while it waited.",
    ],
    [
      AppWindow,
      "Offscreen page",
      "Kah Shin moved longer tasks to a hidden document so they could continue independently of the worker and the side panel.",
    ],
  ],
  "agents-workshop": [
    [
      Users,
      "Shared canvas",
      "A student mentions one crew on the shared board. Each laptop connects out to the board over workshop Wi-Fi.",
    ],
    [
      Bot,
      "Five agents",
      "The crew has a single identity on the board. One specialist answers a mention on behalf of the crew.",
    ],
    [
      Send,
      "Reply",
      "A Playwright test paired two browser sessions with a simulated crew to check that the reply appeared on the board.",
    ],
  ],
  webmcp: [
    [
      Workflow,
      "Register",
      "The team verified that a page could register a WebMCP tool in Chromium with experimental support enabled.",
    ],
    [
      ShieldCheck,
      "Check access",
      "A member's role can change between discovery and execution. The platform checks current permissions each time an agent calls a tool.",
    ],
    [
      CheckCheck,
      "Remove",
      "The browser test also covered removing the tool. That checks the end of its lifetime as well as the first call.",
    ],
  ],
  "project-publishing": [
    [
      CodeXml,
      "Draft",
      "Students keep editing the working copy. Those edits stay out of the public gallery.",
    ],
    [
      Layers,
      "Review copy",
      "A submission captures a separate version. A version check keeps an old tab from approving changes the reviewer hasn't seen.",
    ],
    [
      AppWindow,
      "Public page",
      "Visitors see the approved copy. Later edits can go through review while that version stays online.",
    ],
  ],
  "pose-controls": [
    [
      Camera,
      "Local video",
      "The prototype keeps each player's webcam frames and body landmarks on their device.",
    ],
    [
      Hand,
      "MediaPipe",
      "A browser worker translates body movement into the same commands that the keyboard and touch controls use.",
    ],
    [
      Send,
      "Game state",
      "Only commands and match state travel over the network. The team can test the game rules independently of the camera.",
    ],
  ],
  "fwd-whatsapp": [
    [
      MessagesSquare,
      "WhatsApp",
      "Kah Shin adapted the common questions that Dialogflow returned for Fi Chatbot to the WhatsApp conversation.",
    ],
    [
      Users,
      "Availability",
      "If someone asked to talk to a person, the prototype checked whether an agent was available.",
    ],
    [
      Webhook,
      "LiveChat",
      "A webhook brought the agent's reply back into the same WhatsApp conversation.",
    ],
  ],
  "fwd-voicebot": [
    [
      Mic,
      "Record",
      "The testing tool records the tester's speech before transcription so the original audio stays available.",
    ],
    [
      AudioLines,
      "Transcribe",
      "The browser's speech recognition turns the recording into text for review.",
    ],
    [
      Headphones,
      "Replay",
      "The tester can play the recording in the chat history and check exactly where the transcript differs.",
    ],
  ],
  "fwd-inference": [
    [
      CodeXml,
      "Python",
      "Kah Shin started with a single prediction from a Hugging Face sentiment model on his laptop.",
    ],
    [
      Package,
      "Docker",
      "He worked on packaging the model in a container for the AWS Lambda experiment.",
    ],
    [
      Cloud,
      "CloudFormation",
      "A template would let him repeat the setup. His journal describes a prototype.",
    ],
  ],
  "git-gud": [
    [
      FolderGit2,
      "Poster",
      "Each student edited a poster in a separate folder, which kept changes easy to review.",
    ],
    [
      GitMerge,
      "Merge",
      "When a pull request merged, GitHub Actions rebuilt the gallery and published it on GitHub Pages.",
    ],
    [
      AppWindow,
      "Gallery",
      "Each poster has its own iframe. The CSS for one design can't change its neighbours.",
    ],
  ],
};

export function ImplementationMap({ slug }: { slug: string }) {
  const steps = flows[slug];
  const [index, select] = useState(0);
  if (!steps) return null;
  const [, name, body] = steps[index];
  return (
    <>
      <div className="fv-flow" role="group" aria-label="Implementation steps">
        {steps.map(([Icon, label], i) => (
          <div className="fv-stop" key={label}>
            <Button
              variant="ghost"
              aria-pressed={index === i}
              onClick={() => select(i)}
              {...analyticsAttributes("guide_action", slug, "step_" + (i + 1))}
            >
              <span className="fv-window" aria-hidden="true">
                <Icon />
              </span>
              <span>{label}</span>
            </Button>
            {i < steps.length - 1 && (
              <ArrowRight className="fv-arrow" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="fv-inspector" aria-live="polite">
        <div>
          <span>0{index + 1}</span>
          <h3>{name}</h3>
        </div>
        <p key={index} className="fv-enter">
          {body}
        </p>
      </div>
    </>
  );
}
