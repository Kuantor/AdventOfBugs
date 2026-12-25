import { useEffect, useState } from "react";

/** Window number -> was the answer right. */
export type Progress = Record<number, boolean>;

const KEY = "advent-of-bugs";

function load(): Progress {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (typeof saved !== "object" || saved === null) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(([n, ok]) => +n >= 1 && +n <= 24 && typeof ok === "boolean"),
    );
  } catch {
    return {}; // damaged or blocked storage: start with a dark house
  }
}

export function useProgress() {
  const [progress, setProgress] = useState(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      // storage is blocked: the game still works until the page is closed
    }
  }, [progress]);
  return {
    progress,
    record: (number: number, correct: boolean) => setProgress((old) => ({ ...old, [number]: correct })),
    reset: () => setProgress({}),
  };
}
