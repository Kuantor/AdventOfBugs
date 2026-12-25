import type { Door } from "./api";
import type { Progress } from "./progress";

interface Props {
  doors: Door[];
  progress: Progress;
  /** Without it the house is only for looking. */
  onOpen?: (number: number) => void;
}

export function House({ doors, progress, onOpen }: Props) {
  return (
    <div className="house">
      <div className="roof" aria-hidden="true" />
      <ol className="wall">
        {doors.map(({ number, lang }) => {
          const result = progress[number];
          const state = result === undefined ? "dark" : result ? "lit" : "missed";
          const label = { dark: "not opened yet", lit: "solved", missed: "missed" }[state];
          return (
            <li key={number}>
              <button
                id={`window-${number}`}
                className={`window ${state}`}
                disabled={!onOpen}
                onClick={() => onOpen?.(number)}
                aria-label={`Window ${number}, ${lang}, ${label}`}
              >
                <span className="number">{number}</span>
                <span className="lang">{lang}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
