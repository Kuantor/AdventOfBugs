import { useCallback, useEffect, useState } from "react";
import { getDoors, type Door } from "./api";
import { BugView } from "./BugView";
import { House } from "./House";
import { useProgress } from "./progress";
import { fromHash } from "./share";
import { ShareButton } from "./ShareButton";

function santaSays(score: number) {
  if (score === 24) return "Nobody has ever done this. Santa would like you to review his code.";
  if (score >= 18) return "Firmly on the nice list. Your gift has passed CI.";
  if (score >= 12) return "Nice, with comments. Santa has left a few notes on your pull request.";
  if (score >= 6) return "The elves have opened a ticket. Your gift ships in the next sprint.";
  return "Coal it is. But every one of these bugs now knows you by name, and you know it too.";
}

export function App() {
  const [doors, setDoors] = useState<Door[]>();
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<number>();
  const { progress, record, reset } = useProgress();
  const [visited, setVisited] = useState(() => fromHash(location.hash));

  const load = useCallback(() => {
    setFailed(false);
    getDoors().then(setDoors, () => setFailed(true));
  }, []);
  useEffect(load, [load]);

  // A link pasted into an open tab changes only the hash, and the page does not reload.
  useEffect(() => {
    const visit = () => {
      setVisited(fromHash(location.hash));
      setOpen(undefined);
    };
    addEventListener("hashchange", visit);
    return () => removeEventListener("hashchange", visit);
  }, []);

  function goHome() {
    history.replaceState(null, "", location.pathname);
    setVisited(undefined);
  }

  const answered = Object.keys(progress).length;
  const score = Object.values(progress).filter(Boolean).length;
  const closed = doors?.map((d) => d.number).filter((n) => progress[n] === undefined) ?? [];
  const next = closed.find((n) => open !== undefined && n > open) ?? closed.find((n) => n !== open);

  function close() {
    const last = open;
    setOpen(undefined);
    requestAnimationFrame(() => document.getElementById(`window-${last}`)?.focus());
  }

  return (
    <>
      <div className="snow" aria-hidden="true" />
      <main>
        <h1>Advent of Bugs</h1>
        <p className="intro">
          There is a bug behind every window. Say what the code really does, and the light comes on.
        </p>

        {!doors && !failed && <p className="status">Waking the elves… The first visit can take a minute.</p>}
        {failed && (
          <p className="status" role="alert">
            The house does not answer. <button onClick={load}>Knock again</button>
          </p>
        )}

        {doors && visited && (
          <>
            <section className="final">
              <h2>{Object.values(visited).filter(Boolean).length} of 24</h2>
              <p>You are looking at somebody else's house. Can you light more windows?</p>
              <button onClick={goHome}>{answered === 0 ? "Play" : "Back to my house"}</button>
            </section>
            <House doors={doors} progress={visited} />
          </>
        )}

        {doors && !visited && (
          <>
            <p className="status" aria-live="polite">
              {answered === 0 ? "The house is dark. Pick any window." : `${score} lit, ${answered - score} missed, ${24 - answered} still dark`}
            </p>
            {answered === 24 && (
              <section className="final">
                <h2>{score} of 24</h2>
                <p>{santaSays(score)}</p>
                <button onClick={reset}>Turn off the lights and start again</button>
              </section>
            )}
            {answered > 0 && <ShareButton progress={progress} score={score} />}
            <House doors={doors} progress={progress} onOpen={setOpen} />
          </>
        )}
      </main>
      {open !== undefined && (
        <BugView key={open} number={open} earlier={progress[open]} next={next} onAnswer={record} onOpen={setOpen} onClose={close} />
      )}
    </>
  );
}
