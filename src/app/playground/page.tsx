import type { Metadata } from "next";
import { PortfolioGuide } from "@/components/portfolio-guide";
import { WorkSection, WritingSection } from "@/components/portfolio-sections";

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
    />
  );
}
