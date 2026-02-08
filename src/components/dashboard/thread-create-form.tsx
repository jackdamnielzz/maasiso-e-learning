"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface ThreadCreateFormProps {
  courseId: string;
  moduleId?: string;
  lessonId?: string;
  canCreate: boolean;
}

export function ThreadCreateForm({
  courseId,
  moduleId,
  lessonId,
  canCreate,
}: ThreadCreateFormProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    if (!canCreate) {
      setMessage("Log in om vragen te plaatsen.");
      return;
    }

    if (!title.trim() || !body.trim()) {
      setMessage("Vul zowel een titel als bericht in.");
      return;
    }

    startTransition(async () => {
      setMessage(null);

      try {
        const response = await fetch("/api/discussions/threads", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            courseId,
            moduleId,
            lessonId,
            title: title.trim(),
            body: body.trim(),
          }),
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          throw new Error(data?.error?.message ?? "Vraag plaatsen is mislukt.");
        }

        setTitle("");
        setBody("");
        setMessage("Vraag geplaatst. Vernieuw de pagina om de lijst bij te werken.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Onbekende fout.");
      }
    });
  };

  return (
    <div className="space-y-2">
      <Input
        placeholder="Titel van je vraag"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Textarea
        placeholder="Omschrijf je vraag..."
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
      <div className="flex items-center gap-2">
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={isPending}
          className="bg-[var(--brand-orange)] text-white hover:bg-[var(--brand-orange-hover)]"
        >
          Vraag plaatsen
        </Button>
        {message ? <p className="text-xs text-[var(--brand-blue-subtle)]">{message}</p> : null}
      </div>
    </div>
  );
}
