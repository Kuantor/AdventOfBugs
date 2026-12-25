import { useState } from "react";
import type { Progress } from "./progress";
import { toHash } from "./share";

export function ShareButton({ progress, score }: { progress: Progress; score: number }) {
  const [copied, setCopied] = useState<string>();
  const [manual, setManual] = useState<string>();
  const url = location.origin + location.pathname + toHash(progress);

  async function share() {
    // Desktop browsers may have a share menu too, but there a copied link is handier.
    if (typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: "Advent of Bugs", text: `I lit ${score} of 24 windows. Can you light more?`, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // the menu was closed
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
    } catch {
      setManual(url);
    }
  }

  return (
    <div className="share" aria-live="polite">
      <button onClick={share}>{copied === url ? "Link copied" : "Share my house"}</button>
      {manual === url && <input readOnly value={url} aria-label="Link to my house" onFocus={(e) => e.target.select()} />}
    </div>
  );
}
