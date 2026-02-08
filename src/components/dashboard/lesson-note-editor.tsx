"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface LessonNoteEditorProps {
  lessonId: string;
  initialNote: string | null;
  canEdit: boolean;
}

export function LessonNoteEditor({ lessonId, initialNote, canEdit }: LessonNoteEditorProps) {
  const [value, setValue] = useState(initialNote ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    if (!canEdit) {
      setMessage("Log in om notities op te slaan.");
      return;
    }

    const noteText = value.trim();
    if (!noteText) {
      setMessage("Voer eerst een notitie in.");
      return;
    }

    startTransition(async () => {
      setMessage(null);

      try {
        const response = await fetch(`/api/lessons/${lessonId}/notes`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ noteText }),
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          throw new Error(data?.error?.message ?? "Opslaan van notitie is mislukt.");
        }

        setMessage("Notitie opgeslagen.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Onbekende fout.");
      }
    });
  };

  return (
    <div className="space-y-2">
      <Textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Schrijf hier je notitie voor deze les..."
        className="min-h-24"
      />
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          onClick={handleSave}
          disabled={isPending}
          className="bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue-hover)]"
        >
          Notitie opslaan
        </Button>
        {message ? <p className="text-xs text-[var(--brand-blue-subtle)]">{message}</p> : null}
      </div>
    </div>
  );
}
