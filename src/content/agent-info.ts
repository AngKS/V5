import { interests } from "./interests";
import {
  education,
  experience,
  featuredProjects,
  linkedinSnapshot,
  profile,
} from "./profile";
import { site } from "./site";
import { resumeDocument } from "./resume";

export const agentResources = {
  profile: {
    name: "Kah Shin Ang",
    shortName: profile.name,
    biography:
      "Kah Shin builds AI tools and the infrastructure they run on. In his computer vision research, he used heatmaps to see which strokes in a hand-drawn spiral influenced a model's prediction.",
    interests: interests.map(({ name }) => name),
    source: `${site.url}/#about`,
  },
  experience: {
    entries: experience,
    status: experience.length ? "available" : "not_supplied",
    ...linkedinSnapshot,
    linkedin: profile.linkedin,
  },
  education: {
    entries: education,
    status: "available",
    ...linkedinSnapshot,
  },
  contact: {
    email: profile.email,
    emailUrl: `mailto:${profile.email}`,
    linkedin: profile.linkedin,
    github: profile.github,
    resume: new URL(profile.resume, site.url).href,
    resumeContents: {
      ...resumeDocument,
      source: new URL(profile.resume, site.url).href,
    },
    sourceCode: "https://github.com/AngKS/V5",
    source: `${site.url}/#contact`,
  },
  featuredProjects: featuredProjects.map(
    ({ repo, title, description, category }) => ({
      repo,
      title,
      description,
      category,
      url: `${profile.github}/${repo}`,
    }),
  ),
};
