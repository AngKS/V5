"use client";
import { createContext, useContext, type ReactNode } from "react";
import { original } from "@/lib/view-plan";

export type Sections = {
  work: ReactNode;
  about: ReactNode;
  writing: ReactNode;
};
export const GuideLayout = createContext({
  ...original,
  intentId: 0,
  pick: (_project: number) => {},
});
export const useGuideLayout = () => useContext(GuideLayout);
