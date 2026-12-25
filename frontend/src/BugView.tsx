import { useEffect, useRef, useState } from "react";
import { getQuestion, sendAnswer, type Question, type Verdict } from "./api";

interface Props {
  number: number;
  /** The result from an earlier visit, if there was one. */
  earlier: boolean | undefined;
  next: number | undefined;
  onAnswer: (number: number, correct: boolean) => void;
  onOpen: (number: number) => void;
  onClose: () => void;
}

/** Rendered with key={number}, so every window starts with fresh state. */
export function BugView({ number, earlier, next, onAnswer, onOpen, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [question, setQuestion] = useState<Question>();
  const [picked, setPicked] = useState<number>();
  const [verdict, setVerdict] = useState<Verdict>();
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [firstTime] = useState(earlier === undefined);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    const request = new AbortController();
    setError(undefined);
    getQuestion(number, request.signal).then(setQuestion, (e: unknown) => {
      if (!request.signal.aborted) setError(e instanceof Error ? e.message : "Something went wrong");
    });
    return () => request.abort();
  }, [number, attempt]);

  async function choose(choice: number) {
    if (picked !== undefined) return;
    setPicked(choice);
    setError(undefined);
    try {
      const result = await sendAnswer(number, choice);
      setVerdict(result);
      if (firstTime) onAnswer(number, result.correct);
    } catch (e) {
      setPicked(undefined);
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  function optionClass(i: number) {
    if (!verdict) return i === picked ? "option waiting" : "option";
    if (i === verdict.answer) return "option right";
    return i === picked ? "option wrong" : "option faded";
  }

  return (
    <dialog
      ref={dialog}
      className="bug"
      aria-labelledby="bug-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sheet">
        <header>
          <p className="where">
            Window {number}
            {question && `, ${question.lang}`}
          </p>
          <button className="close" onClick={onClose}>
            Close
          </button>
        </header>

        <h2 id="bug-title">{question?.title ?? (error ? "The window is stuck" : "Opening the window…")}</h2>

        {question && (
          <>
            <pre tabIndex={0}>
              <code>{question.code}</code>
            </pre>
            <h3>What is the result?</h3>
            <div className="options">
              {question.options.map((option, i) => (
                <button key={option} className={optionClass(i)} aria-disabled={picked !== undefined} onClick={() => choose(i)}>
                  <code>{option}</code>
                  {verdict?.answer === i && <span className="mark">right answer</span>}
                  {verdict && picked === i && !verdict.correct && <span className="mark">your choice</span>}
                </button>
              ))}
            </div>
          </>
        )}

        {error && (
          <p className="error" role="alert">
            {error}. {question ? "Choose again." : <button onClick={() => setAttempt((n) => n + 1)}>Try again</button>}
          </p>
        )}

        <div aria-live="polite">
          {verdict && (
            <section className={verdict.correct ? "verdict good" : "verdict bad"}>
              <h3>{verdict.correct ? "Right. The light is on." : "Not this time. The bug got you."}</h3>
              <p>{verdict.why}</p>
              <h4>The fix</h4>
              <p className="fix">{verdict.fix}</p>
              {!firstTime && <p className="note">Your first answer is the one that counts.</p>}
            </section>
          )}
        </div>

        {verdict && (
          <button className="primary" onClick={() => (next === undefined ? onClose() : onOpen(next))}>
            {next === undefined ? "Back to the house" : `Open window ${next}`}
          </button>
        )}
      </div>
    </dialog>
  );
}
