"use client";

import { useId, useState } from "react";
import type { QuizQuestion } from "@/content/learn/types";

// One self-check question per lesson. State is local only: no accounts, no
// storage, so every learner sees the same free content.
export function LessonQuiz({ quiz }: { quiz: QuizQuestion }) {
  const name = useId();
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const correct = picked === quiz.answer;

  return (
    <fieldset className="mt-8 rounded-md border p-4 print:hidden">
      <legend className="px-1 text-sm font-medium">Check yourself</legend>
      <p className="mt-1">{quiz.question}</p>
      <div className="mt-2 space-y-1">
        {quiz.options.map((opt, i) => (
          <label key={opt} className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name={name}
              value={i}
              checked={picked === i}
              onChange={() => setPicked(i)}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
      <p role="status" aria-live="polite" className="mt-3 text-sm">
        {answered && (
          <span className={correct ? "text-success" : "text-destructive"}>
            {correct ? "Correct. " : "Not quite. "}
            <span className="text-foreground">{quiz.explanation}</span>
          </span>
        )}
      </p>
    </fieldset>
  );
}
