"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LessonProgressButtonProps {
  lessonId: string;
  initialProgress: number;
  canEdit: boolean;
}

export function LessonProgressButton({
  lessonId,
  initialProgress,
  canEdit,
}: LessonProgressButtonProps) {
  const [progress, setProgress] = useState(initialProgress);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isComplete = progress >= 100;

  const handleToggle = () => {
    if (!canEdit) {
      setMessage("Log in om voortgang op te slaan.");
      return;
    }

    const nextProgress = isComplete ? 0 : 100;

    startTransition(async () => {
      setMessage(null);

      try {
        const response = await fetch(`/api/lessons/${lessonId}/progress`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ progressPercent: nextProgress }),
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          throw new Error(data?.error?.message ?? "Opslaan van voortgang is mislukt.");
        }

        setProgress(nextProgress);
        setMessage("Voortgang opgeslagen.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Onbekende fout.");
      }
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant={isComplete ? "outline" : "default"}
        onClick={handleToggle}
        disabled={isPending}
        className={
          isComplete
            ? "border-[var(--brand-green)] text-[var(--brand-green)]"
            : "bg-[var(--brand-green)] text-white hover:bg-[var(--brand-green-hover)]"
        }
      >
        {isComplete ? (
          <CheckCircle2 className="size-4" />
        ) : (
          <Circle className="size-4" />
        )}
        {isComplete ? "Afgerond" : "Markeer afgerond"}
      </Button>
      {message ? <p className="text-xs text-[var(--brand-blue-subtle)]">{message}</p> : null}
    </div>
  );
}
