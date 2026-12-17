import type { Metadata } from "next";
import { PortfolioGuide } from "@/components/portfolio-guide";
import { CareerOverview } from "@/components/career-overview";
import {
  WorkSection,
  WritingSection,
  AboutSection,
} from "@/components/portfolio-sections";
import { AdaptiveIntro, AdaptiveVisual } from "@/components/adaptive-page";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Playground",
  alternates: { canonical: "/playground" },
};
export default function Playground() {
  return (
    <PortfolioGuide
      preview={process.env.VERCEL_ENV === "preview"}
      remoteEnabled={process.env.VERCEL === "1"}
      work={<WorkSection />}
      writing={<WritingSection />}
      career={<CareerOverview />}
      about={
        <AboutSection>
          <div className="play-lens">
            <AdaptiveIntro>{null}</AdaptiveIntro>
            <AdaptiveVisual>{null}</AdaptiveVisual>
          </div>
        </AboutSection>
      }
    />
  );
}
