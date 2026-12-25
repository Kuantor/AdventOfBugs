export interface Door {
  number: number;
  lang: string;
}

export interface Question extends Door {
  title: string;
  code: string;
  options: string[];
}

export interface Verdict {
  correct: boolean;
  answer: number;
  why: string;
  fix: string;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  if (!response.ok) throw new Error(`The server answered ${response.status}`);
  return (await response.json()) as T;
}

export const getDoors = () => call<Door[]>("/api/doors");

export const getQuestion = (number: number, signal: AbortSignal) =>
  call<Question>(`/api/doors/${number}`, { signal });

export const sendAnswer = (number: number, choice: number) =>
  call<Verdict>(`/api/doors/${number}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ choice }),
  });
