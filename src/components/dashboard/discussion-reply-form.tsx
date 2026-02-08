"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface DiscussionReplyFormProps {
  threadId: string;
  canReply: boolean;
}

export function DiscussionReplyForm({ threadId, canReply }: DiscussionReplyFormProps) {
  const [body, setBody] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSend = () => {
    if (!canReply) {
      setMessage("Log in om te reageren.");
      return;
    }

    if (!body.trim()) {
      setMessage("Voer eerst een reactie in.");
      return;
    }

    startTransition(async () => {
      setMessage(null);

      try {
        const response = await fetch("/api/discussions/posts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            threadId,
            body: body.trim(),
          }),
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          throw new Error(data?.error?.message ?? "Reactie plaatsen is mislukt.");
        }

        setBody("");
        setMessage("Reactie geplaatst. Vernieuw de pagina om de lijst bij te werken.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Onbekende fout.");
      }
    });
  };

  return (
    <div className="space-y-2">
      <Textarea
        placeholder="Plaats je reactie..."
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
      <div className="flex items-center gap-2">
        <Button
          type="button"
          onClick={handleSend}
          disabled={isPending}
          className="bg-[var(--brand-green)] text-white hover:bg-[var(--brand-green-hover)]"
        >
          Reactie plaatsen
        </Button>
        {message ? <p className="text-xs text-[var(--brand-blue-subtle)]">{message}</p> : null}
      </div>
    </div>
  );
}
