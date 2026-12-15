"use client";
import { motion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
export const timing = {
  switch: 0.22,
  reveal: 0.48,
  guideMs: 1450,
  reducedMs: 250,
  header: { type: "spring", stiffness: 320, damping: 26, mass: 0.85 },
} as const;
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: timing.switch, ease: "easeOut" }}
    >
      {children}
    </MotionConfig>
  );
}
export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={false}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
    >
      {children}
    </motion.div>
  );
}
