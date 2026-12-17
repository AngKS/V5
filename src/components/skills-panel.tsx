"use client";

import {
  memo,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Braces,
  BrainCircuit,
  Sparkles,
  Database,
  CloudCog,
  PanelsTopLeft,
  PenTool,
  ChevronDown,
  ScanEye,
  TextCursor,
  Network,
  MessageSquareCode,
  Bot,
  ChartSpline,
  ChartNoAxesCombined,
  Workflow,
  Cloud,
  GitBranch,
  ServerCog,
  Boxes,
  Image as ImageIcon,
  PenLine,
  Layers,
  LibraryBig,
  Settings2,
  DatabaseZap,
  Server,
  CodeXml,
  AppWindow,
} from "lucide-react";
import {
  SiPython,
  SiJavascript,
  SiTypescript,
  SiHtml5,
  SiCss,
  SiSwift,
  SiMarkdown,
  SiTensorflow,
  SiKeras,
  SiPytorch,
  SiScikitlearn,
  SiHuggingface,
  SiLangchain,
  SiAnthropic,
  SiVercel,
  SiModelcontextprotocol,
  SiPandas,
  SiNumpy,
  SiApachespark,
  SiDocker,
  SiTerraform,
  SiGit,
  SiReact,
  SiVuedotjs,
  SiNodedotjs,
  SiExpress,
  SiTailwindcss,
  SiMysql,
  SiSupabase,
  SiFigma,
} from "@icons-pack/react-simple-icons";
import { skills, type AreaId } from "@/lib/skill-groups";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { useGuideLayout } from "./guide-layout";
import { Panel } from "./portfolio-metrics";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "./ui/dropdown-menu";
import { timing } from "./motion";
import { SkillArt } from "./skill-art";
import styles from "./skills-panel.module.css";

const symbols = {
  languages: Braces,
  ml: BrainCircuit,
  llms: Sparkles,
  data: Database,
  devops: CloudCog,
  web: PanelsTopLeft,
  design: PenTool,
} satisfies Record<AreaId, typeof Braces>;
const marks: Record<string, ComponentType<{ size: number }>> = {
  Python: SiPython,
  JavaScript: SiJavascript,
  TypeScript: SiTypescript,
  HTML5: SiHtml5,
  CSS: SiCss,
  Swift: SiSwift,
  SQL: Database,
  Markdown: SiMarkdown,
  TensorFlow: SiTensorflow,
  Keras: SiKeras,
  PyTorch: SiPytorch,
  "scikit-learn": SiScikitlearn,
  "Computer Vision": ScanEye,
  NLP: TextCursor,
  "Reinforcement Learning": Network,
  "Prompt Engineering": MessageSquareCode,
  LangChain: SiLangchain,
  LlamaIndex: LibraryBig,
  RAG: DatabaseZap,
  "Fine-tuning": Settings2,
  "OpenAI API": Boxes,
  "Anthropic API": SiAnthropic,
  "Hugging Face": SiHuggingface,
  "Transformer Architecture": Layers,
  "Vercel AI SDK": SiVercel,
  "Model Context Protocol": SiModelcontextprotocol,
  "Agentic Tool Use": Bot,
  pandas: SiPandas,
  NumPy: SiNumpy,
  Statsmodels: ChartSpline,
  Tableau: ChartNoAxesCombined,
  "ETL Pipelines": Workflow,
  "Apache Spark": SiApachespark,
  MSSQL: Server,
  Docker: SiDocker,
  "CI/CD": GitBranch,
  AWS: Cloud,
  Serverless: ServerCog,
  Terraform: SiTerraform,
  Git: SiGit,
  ReactJS: SiReact,
  VueJS: SiVuedotjs,
  "Node.js": SiNodedotjs,
  Express: SiExpress,
  TailwindCSS: SiTailwindcss,
  SwiftUI: SiSwift,
  MySQL: SiMysql,
  Supabase: SiSupabase,
  Figma: SiFigma,
  "Adobe XD": AppWindow,
  "Adobe Photoshop": ImageIcon,
  Canva: PenLine,
};

// The tables occupy the same grid cell. Only the selected one is interactive
// and only it needs to render the brand icons.
const SkillTable = memo(function SkillTable({
  area,
  active,
}: {
  area: (typeof skills)[number];
  active: boolean;
}) {
  return (
    <div className={styles.columns} aria-hidden={!active} inert={!active}>
      {area.groups.length === 0 && <p>{area.summary}</p>}
      {area.groups.map((group) => (
        <div key={group.heading}>
          <h4>{group.heading}</h4>
          <ul>
            {group.entries.map(({ name, detail }) => {
              const Mark = marks[name] ?? CodeXml;
              return (
                <li key={name}>
                  <span aria-hidden>{active && <Mark size={23} />}</span>
                  <span>
                    {name}
                    {detail && <small>{detail}</small>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
});

export function SkillsPanel() {
  const { spotlight, intentId } = useGuideLayout();
  const initial = skills.find((area) => area.id === spotlight) ?? skills[0];
  const [item, select] = useState(initial);
  const tabs = useRef<HTMLDivElement>(null);
  const id = useId();
  const reduced = useReducedMotion();
  // A fresh question can request the same area after the visitor browsed away.
  useEffect(() => select(initial), [initial, intentId]);
  function step(key: string, index: number) {
    switch (key) {
      case "ArrowLeft":
        return (index + skills.length - 1) % skills.length;
      case "ArrowRight":
        return (index + 1) % skills.length;
      case "Home":
        return 0;
      case "End":
        return skills.length - 1;
    }
  }
  return (
    <Panel id="skills" title="Technical skills" source="Résumé">
      <div className={styles.frame}>
        <div
          ref={tabs}
          className={styles.tabs}
          role="tablist"
          aria-label="Skill areas"
        >
          {skills.map((area, index) => {
            const Icon = symbols[area.id];
            return (
              <Button
                type="button"
                variant="ghost"
                key={area.id}
                role="tab"
                aria-selected={area === item}
                aria-label={area.heading}
                aria-controls={id}
                tabIndex={area === item ? 0 : -1}
                onClick={() => select(area)}
                onKeyDown={(e) => {
                  const next = step(e.key, index);
                  if (next === undefined) return;
                  e.preventDefault();
                  select(skills[next]);
                  tabs.current?.querySelectorAll("button")[next]?.focus();
                }}
                {...analyticsAttributes("guide_action", area.id, "skills")}
              >
                <Icon aria-hidden />
                {area.tab}
              </Button>
            );
          })}
        </div>
        <div
          className={styles.spread}
          role="tabpanel"
          aria-label={item.heading}
          id={id}
        >
          <div className={styles.plate}>
            <motion.div
              key={item.id}
              className={styles.art}
              aria-hidden
              initial={reduced ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: timing.switch }}
            >
              <SkillArt area={item.id} />
            </motion.div>
            <h3>
              {skills.map((area) => (
                <span key={area.id} aria-hidden={area !== item}>
                  {area.heading}
                </span>
              ))}
            </h3>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className={styles.picker}
                  aria-label={"Choose skill area, " + item.heading}
                >
                  <ChevronDown aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className={styles.menu}
                collisionPadding={12}
              >
                <DropdownMenuRadioGroup
                  value={item.id}
                  onValueChange={(value) =>
                    select(skills.find((area) => area.id === value) ?? item)
                  }
                  aria-label="Skill areas"
                >
                  {skills.map((area) => {
                    const Icon = symbols[area.id];
                    return (
                      <DropdownMenuRadioItem
                        key={area.id}
                        value={area.id}
                        {...analyticsAttributes(
                          "guide_action",
                          area.id,
                          "skills",
                        )}
                      >
                        <Icon aria-hidden />
                        {area.heading}
                      </DropdownMenuRadioItem>
                    );
                  })}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className={styles.tables}>
            {skills.map((area) => (
              <SkillTable key={area.id} area={area} active={area === item} />
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}
