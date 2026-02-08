"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizResult {
  correctCount: number;
  total: number;
  scorePercent: number;
  passed: boolean;
}

interface QuizAttemptState {
  questions: QuizQuestion[];
  signature: string;
  answers: Record<string, number>;
  result: QuizResult | null;
  message: string | null;
}

interface LessonMiniQuizProps {
  lessonTitle: string;
  questionBank: QuizQuestion[];
  canPersist: boolean;
}

function shuffleQuestions<T>(values: T[]): T[] {
  const copy = [...values];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    const current = copy[index];
    copy[index] = copy[randomIndex];
    copy[randomIndex] = current;
  }

  return copy;
}

function signatureFor(questions: QuizQuestion[]): string {
  return questions
    .map((question) => question.id)
    .sort()
    .join("|");
}

function buildAttemptState(
  questionBank: QuizQuestion[],
  previousSignature: string | null = null,
): QuizAttemptState {
  if (questionBank.length === 0) {
    return {
      questions: [],
      signature: "",
      answers: {},
      result: null,
      message: "Geen vragen beschikbaar voor deze les.",
    };
  }

  const questionCount = Math.min(3, questionBank.length);
  let selected = shuffleQuestions(questionBank).slice(0, questionCount);
  let nextSignature = signatureFor(selected);

  if (questionBank.length > questionCount && previousSignature) {
    let retry = 0;
    while (nextSignature === previousSignature && retry < 8) {
      selected = shuffleQuestions(questionBank).slice(0, questionCount);
      nextSignature = signatureFor(selected);
      retry += 1;
    }
  }

  return {
    questions: selected,
    signature: nextSignature,
    answers: {},
    result: null,
    message: null,
  };
}

export function LessonMiniQuiz({
  lessonTitle,
  questionBank,
  canPersist,
}: LessonMiniQuizProps) {
  const [attempt, setAttempt] = useState<QuizAttemptState>(() => buildAttemptState(questionBank));

  if (attempt.questions.length === 0) {
    return (
      <div className="mb-3 rounded-md border border-[var(--brand-border)] bg-white p-3">
        <p className="text-sm text-[var(--brand-blue-muted)]">
          Geen toetsvragen beschikbaar voor deze les.
        </p>
      </div>
    );
  }

  const allAnswered = attempt.questions.every(
    (question) => Number.isInteger(attempt.answers[question.id]),
  );

  const handleOptionSelect = (questionId: string, optionIndex: number) => {
    if (attempt.result) {
      return;
    }

    setAttempt((current) => ({
      ...current,
      answers: {
        ...current.answers,
        [questionId]: optionIndex,
      },
      message: null,
    }));
  };

  const handleSubmit = () => {
    if (!allAnswered) {
      setAttempt((current) => ({
        ...current,
        message: "Beantwoord eerst alle 3 vragen.",
      }));
      return;
    }

    const correctCount = attempt.questions.reduce((count, question) => {
      return count + (attempt.answers[question.id] === question.correctIndex ? 1 : 0);
    }, 0);
    const total = attempt.questions.length;
    const scorePercent = Math.round((correctCount / total) * 100);
    const passed = scorePercent >= 67;

    setAttempt((current) => ({
      ...current,
      result: {
        correctCount,
        total,
        scorePercent,
        passed,
      },
      message: passed
        ? "Toets behaald. Je kunt doorgaan naar de volgende les."
        : "Toets nog niet behaald. Start een nieuwe set en probeer opnieuw.",
    }));
  };

  const handleNewSet = () => {
    setAttempt((current) => buildAttemptState(questionBank, current.signature));
  };

  return (
    <div className="mb-3 rounded-md border border-[var(--brand-border)] bg-white p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[var(--brand-blue)]">
            Mini-toets na les: {lessonTitle}
          </h4>
          <p className="text-xs text-[var(--brand-blue-soft)]">
            Elke poging toont 3 willekeurige vragen uit een pool van 9.
          </p>
        </div>
        <Badge className="bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue)]">
          3 uit 9 vragen
        </Badge>
      </div>

      <div className="space-y-3">
        {attempt.questions.map((question, questionIndex) => (
          <div
            key={`${question.id}-${questionIndex + 1}`}
            className="rounded-md border border-[var(--brand-border)] bg-[var(--brand-surface-muted)] p-3"
          >
            <p className="mb-2 text-sm font-semibold text-[var(--brand-blue)]">
              Vraag {questionIndex + 1}: {question.prompt}
            </p>
            <div className="space-y-2">
              {question.options.map((option, optionIndex) => {
                const selected = attempt.answers[question.id] === optionIndex;
                const showResult = Boolean(attempt.result);
                const isCorrectOption = optionIndex === question.correctIndex;
                const isWrongSelection = showResult && selected && !isCorrectOption;
                const isCorrectHighlight = showResult && isCorrectOption;

                return (
                  <button
                    key={`${question.id}-option-${optionIndex + 1}`}
                    type="button"
                    className={`w-full rounded border px-3 py-2 text-left text-sm ${
                      isCorrectHighlight
                        ? "border-[var(--brand-green)] bg-[var(--brand-green)] text-white"
                        : isWrongSelection
                          ? "border-[var(--brand-orange)] bg-[var(--brand-orange)] text-white"
                          : selected
                            ? "border-[var(--brand-orange)] bg-[var(--brand-surface-soft)] text-[var(--brand-blue)]"
                            : "border-[var(--brand-border)] bg-white text-[var(--brand-blue-muted)]"
                    }`}
                    onClick={() => handleOptionSelect(question.id, optionIndex)}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {attempt.result ? (
              <p className="mt-2 text-xs text-[var(--brand-blue-soft)]">
                Uitleg: {question.explanation}
              </p>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={Boolean(attempt.result)}
          className="bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue-hover)]"
        >
          Toets nakijken
        </Button>
        <Button type="button" variant="outline" className="bg-white" onClick={handleNewSet}>
          Nieuwe willekeurige set
        </Button>
      </div>

      {attempt.result ? (
        <p className="mt-2 text-sm font-medium text-[var(--brand-blue)]">
          Score: {attempt.result.correctCount}/{attempt.result.total} ({attempt.result.scorePercent}%)
        </p>
      ) : null}
      {attempt.message ? <p className="mt-1 text-xs text-[var(--brand-blue-soft)]">{attempt.message}</p> : null}
      {!canPersist ? (
        <p className="mt-1 text-xs text-[var(--brand-blue-subtle)]">
          Je werkt nu in demo-/previewmodus. Toetsresultaat wordt lokaal beoordeeld.
        </p>
      ) : null}
    </div>
  );
}
