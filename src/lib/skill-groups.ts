import { resumeFacts } from "./insight-data";
import { skillAreas } from "./resume-stories";

export type AreaId = (typeof skillAreas)[number]["id"];

// The résumé owns the entries and their qualifiers. Only the grouping and
// short tab labels are specific to the playground.
const categories: Record<
  AreaId,
  { tab: string; headings: [string, string]; first: string[] }
> = {
  languages: {
    tab: "Languages",
    headings: ["Programming", "Web, data & docs"],
    first: ["Python", "JavaScript", "TypeScript", "Swift"],
  },
  ml: {
    tab: "AI & ML",
    headings: ["Frameworks & libraries", "Techniques"],
    first: ["TensorFlow", "Keras", "PyTorch", "scikit-learn"],
  },
  llms: {
    tab: "GenAI",
    headings: ["Tools & APIs", "Models & agents"],
    first: [
      "LangChain",
      "LlamaIndex",
      "OpenAI API",
      "Anthropic API",
      "Hugging Face",
      "Vercel AI SDK",
    ],
  },
  data: {
    tab: "Data",
    headings: ["Analysis", "Data engineering"],
    first: ["pandas", "NumPy", "Statsmodels", "Tableau"],
  },
  devops: {
    tab: "DevOps",
    headings: ["Cloud & infrastructure", "Delivery & versioning"],
    first: ["AWS", "Serverless", "Terraform"],
  },
  web: {
    tab: "Web & apps",
    headings: ["Interfaces", "Backend & storage"],
    first: ["ReactJS", "VueJS", "TailwindCSS", "SwiftUI"],
  },
  design: {
    tab: "Design",
    headings: ["Interface design", "Graphics"],
    first: ["Figma", "Adobe XD"],
  },
};

const facts = resumeFacts().filter((f) => f.detail === "Skills");
export const skills = skillAreas.map((area) => {
  const { tab, headings, first } = categories[area.id];
  const content = facts.find((f) => f.title === area.title)?.text;
  const entries =
    content?.split(" · ").map((raw) => {
      const [name, detail] = raw.split(" (");
      return { name, detail: detail?.replace(/\)$/, "") };
    }) ?? [];
  return {
    ...area,
    tab,
    groups: headings
      .map((heading, i) => ({
        heading,
        entries: entries.filter(
          ({ name }) => first.includes(name) === (i === 0),
        ),
      }))
      .filter((group) => group.entries.length),
  };
});
