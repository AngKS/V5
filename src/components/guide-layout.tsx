"use client";
import { createContext, useContext, type ReactNode } from "react";
import { original } from "@/lib/view-plan";

export type Sections = {
  work: ReactNode;
  about: ReactNode;
  writing: ReactNode;
  career: ReactNode;
};
export const GuideLayout = createContext({
  ...original,
  pick: (_project: number) => {},
});
export const useGuideLayout = () => useContext(GuideLayout);
