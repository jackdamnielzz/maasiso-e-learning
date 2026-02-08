"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type AssignmentStatus = "draft" | "submitted" | "needs_changes" | "reviewed";

interface AssignmentSubmissionValue {
  id: string;
  status: AssignmentStatus;
  submissionText: string;
  submissionLink: string | null;
  commentText: string | null;
  feedbackText: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  updatedAt: string;
}

interface LessonAssignmentSubmissionProps {
  lessonId: string;
  canEdit: boolean;
  initialSubmission?: AssignmentSubmissionValue | null;
}

function statusLabel(status: AssignmentStatus) {
  if (status === "submitted") {
    return "Ingediend";
  }

  if (status === "needs_changes") {
    return "Aanpassen";
  }

  if (status === "reviewed") {
    return "Beoordeeld";
  }

  return "Concept";
}

function formatDate(value: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getOpenableLink(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  return trimmed;
}

export function LessonAssignmentSubmission({
  lessonId,
  canEdit,
  initialSubmission,
}: LessonAssignmentSubmissionProps) {
  const [submissionText, setSubmissionText] = useState(initialSubmission?.submissionText ?? "");
  const [submissionLink, setSubmissionLink] = useState(initialSubmission?.submissionLink ?? "");
  const [commentText, setCommentText] = useState(initialSubmission?.commentText ?? "");
  const [status, setStatus] = useState<AssignmentStatus>(initialSubmission?.status ?? "draft");
  const [submittedAt, setSubmittedAt] = useState<string | null>(initialSubmission?.submittedAt ?? null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(initialSubmission?.updatedAt ?? null);
  const [feedbackText, setFeedbackText] = useState<string | null>(initialSubmission?.feedbackText ?? null);
  const [reviewedAt, setReviewedAt] = useState<string | null>(initialSubmission?.reviewedAt ?? null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const savedAtLabel = formatDate(updatedAt);
  const submittedAtLabel = formatDate(submittedAt);
  const reviewedAtLabel = formatDate(reviewedAt);
  const openableLink = getOpenableLink(submissionLink);

  const handleSave = (nextStatus: "draft" | "submitted") => {
    if (!canEdit) {
      setMessage("Log in met toegang tot de training om in te leveren.");
      return;
    }

    const trimmedSubmission = submissionText.trim();
    if (!trimmedSubmission) {
      setMessage("Omschrijf wat je inlevert voordat je opslaat.");
      return;
    }

    startTransition(async () => {
      setMessage(null);

      try {
        const response = await fetch(`/api/lessons/${lessonId}/assignment`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            submissionText: trimmedSubmission,
            submissionLink: submissionLink.trim(),
            commentText: commentText.trim(),
            status: nextStatus,
          }),
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          throw new Error(data?.error?.message ?? "Inlevering opslaan is mislukt.");
        }

        const data = (await response.json()) as {
          data?: {
            assignment?: AssignmentSubmissionValue | null;
          };
        };
        const assignment = data.data?.assignment;
        if (!assignment) {
          throw new Error("Geen inlevering ontvangen van de server.");
        }

        setStatus(assignment.status);
        setSubmittedAt(assignment.submittedAt);
        setUpdatedAt(assignment.updatedAt);
        setFeedbackText(assignment.feedbackText);
        setReviewedAt(assignment.reviewedAt);
        setSubmissionText(assignment.submissionText);
        setSubmissionLink(assignment.submissionLink ?? "");
        setCommentText(assignment.commentText ?? "");
        setMessage(
          nextStatus === "submitted"
            ? "Praktijkopdracht ingediend."
            : "Concept van je praktijkopdracht opgeslagen.",
        );
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Onbekende fout.");
      }
    });
  };

  return (
    <section className="space-y-3 rounded-md border border-[var(--brand-border)] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-[clamp(1rem,0.95rem+0.2vw,1.125rem)] font-semibold text-[var(--brand-blue)]">
          Praktijkopdracht inleveren
        </h4>
        <Badge
          variant="outline"
          className="border-[var(--brand-border)] bg-[var(--brand-surface-muted)] text-[var(--brand-blue-soft)]"
        >
          Status: {statusLabel(status)}
        </Badge>
      </div>

      <p className="text-sm leading-relaxed text-[var(--brand-blue-muted)]">
        Lever je uitwerking in per les. Voeg je toelichting, documentlink en extra opmerkingen toe.
      </p>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-blue-soft)]">
          Inhoud van je oplevering
        </p>
        <Textarea
          value={submissionText}
          onChange={(event) => setSubmissionText(event.target.value)}
          placeholder="Beschrijf wat je hebt uitgewerkt en wat je precies oplevert."
          className="min-h-32"
        />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-blue-soft)]">
          Link naar document (optioneel)
        </p>
        <Input
          value={submissionLink}
          onChange={(event) => setSubmissionLink(event.target.value)}
          placeholder="https://..."
        />
        {openableLink ? (
          <Button asChild size="sm" variant="outline" className="bg-white">
            <Link href={openableLink} target="_blank" rel="noopener noreferrer">
              Open huidige link
            </Link>
          </Button>
        ) : null}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-blue-soft)]">
          Opmerkingen (optioneel)
        </p>
        <Textarea
          value={commentText}
          onChange={(event) => setCommentText(event.target.value)}
          placeholder="Context, vragen of aandachtspunten bij je inlevering."
          className="min-h-24"
        />
      </div>

      {feedbackText ? (
        <div className="space-y-1 rounded-md border border-[var(--brand-border)] bg-[var(--brand-surface-muted)] p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-blue-soft)]">
            Feedback
          </p>
          <p className="text-sm leading-relaxed text-[var(--brand-blue-muted)]">{feedbackText}</p>
          {reviewedAtLabel ? (
            <p className="text-xs text-[var(--brand-blue-subtle)]">Beoordeeld op: {reviewedAtLabel}</p>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="bg-white"
          disabled={isPending}
          onClick={() => handleSave("draft")}
        >
          Concept opslaan
        </Button>
        <Button
          type="button"
          size="sm"
          className="bg-[var(--brand-green)] text-white hover:bg-[var(--brand-green-hover)]"
          disabled={isPending}
          onClick={() => handleSave("submitted")}
        >
          Definitief inleveren
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--brand-blue-subtle)]">
        {submittedAtLabel ? <p>Ingeleverd op: {submittedAtLabel}</p> : null}
        {savedAtLabel ? <p>Laatst bijgewerkt: {savedAtLabel}</p> : null}
      </div>

      {message ? <p className="text-xs text-[var(--brand-blue-subtle)]">{message}</p> : null}
    </section>
  );
}
