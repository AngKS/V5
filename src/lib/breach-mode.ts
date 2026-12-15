"use client";

import { useSyncExternalStore } from "react";

const key = "v5:cyber-breach";
let initialized = false;
let active = false;
const listeners = new Set<() => void>();

function snapshot() {
  if (!initialized && typeof window !== "undefined") {
    initialized = true;
    try {
      active = window.sessionStorage.getItem(key) === "on";
    } catch {
      // The theme still works for this page when storage is unavailable.
    }
  }
  return active;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  document.documentElement.classList.toggle("cyber-breach", snapshot());
  return () => {
    listeners.delete(listener);
  };
}

export function setBreachMode(value: boolean) {
  initialized = true;
  active = value;
  document.documentElement.classList.toggle("cyber-breach", value);
  try {
    window.sessionStorage.setItem(key, value ? "on" : "off");
  } catch {}
  listeners.forEach((listener) => listener());
}

// One snapshot across routes and the canvas; SSR always starts with normal mode.
export function useBreachMode() {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
