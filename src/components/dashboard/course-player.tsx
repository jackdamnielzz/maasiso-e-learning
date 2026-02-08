"use client";

import Link from "next/link";
import { type ReactNode, useMemo, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, MessageSquare, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { LessonNoteEditor } from "@/components/dashboard/lesson-note-editor";
import { LessonMiniQuiz } from "@/components/dashboard/lesson-mini-quiz";
import { LessonProgressButton } from "@/components/dashboard/lesson-progress-button";
import { type SlideDeck } from "@/components/dashboard/slide-lesson-viewer";
import { LessonAssignmentSubmission } from "@/components/dashboard/lesson-assignment-submission";
import { ThreadCreateForm } from "@/components/dashboard/thread-create-form";

interface DiscussionPreview {
  id: string;
  title: string;
  status: string;
  postsCount: number;
}

interface LessonAssignmentSubmissionView {
  id: string;
  status: "draft" | "submitted" | "needs_changes" | "reviewed";
  submissionText: string;
  submissionLink: string | null;
  commentText: string | null;
  feedbackText: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  updatedAt: string;
}

interface CoursePlayerProps {
  courseId: string;
  modules: Array<{
    id: string;
    title: string;
    orderIndex: number;
    lessons: Array<{
      id: string;
      moduleId: string;
      title: string;
      type: string;
      orderIndex: number;
      durationMinutes: number | null;
      content: Record<string, unknown>;
      progressPercent: number;
      noteText: string | null;
      assignmentSubmission?: LessonAssignmentSubmissionView | null;
    }>;
  }>;
  discussions: DiscussionPreview[];
  canInteract: boolean;
}

interface LessonSectionView {
  title: string;
  paragraphs: string[];
  bullets: string[];
}

interface LessonAssignmentView {
  title: string;
  durationMinutes: number;
  steps: string[];
  deliverable: string;
  evidence: string[];
}

interface LessonQuizQuestionView {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function getLessonSections(content: Record<string, unknown>): LessonSectionView[] {
  const rawSections = content.sections;
  if (!Array.isArray(rawSections)) {
    return [];
  }

  return rawSections
    .map((section) => {
      if (!section || typeof section !== "object") {
        return null;
      }

      const title = (section as { title?: unknown }).title;
      const paragraphs = parseStringArray((section as { paragraphs?: unknown }).paragraphs);
      const bullets = parseStringArray((section as { bullets?: unknown }).bullets);

      if (typeof title !== "string" || (paragraphs.length === 0 && bullets.length === 0)) {
        return null;
      }

      return {
        title,
        paragraphs,
        bullets,
      };
    })
    .filter((section): section is LessonSectionView => Boolean(section));
}

function getLessonAssignment(content: Record<string, unknown>): LessonAssignmentView | null {
  const raw = content.assignment;
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const title = (raw as { title?: unknown }).title;
  const durationMinutes = (raw as { durationMinutes?: unknown }).durationMinutes;
  const steps = parseStringArray((raw as { steps?: unknown }).steps);
  const deliverable = (raw as { deliverable?: unknown }).deliverable;
  const evidence = parseStringArray((raw as { evidence?: unknown }).evidence);

  if (
    typeof title !== "string" ||
    typeof durationMinutes !== "number" ||
    !Number.isFinite(durationMinutes) ||
    steps.length === 0 ||
    typeof deliverable !== "string"
  ) {
    return null;
  }

  return {
    title,
    durationMinutes,
    steps,
    deliverable,
    evidence,
  };
}

function getLessonQuestionBank(content: Record<string, unknown>): LessonQuizQuestionView[] {
  const rawQuestionBank = content.questionBank;
  if (!Array.isArray(rawQuestionBank)) {
    return [];
  }

  return rawQuestionBank
    .map((question) => {
      if (!question || typeof question !== "object") {
        return null;
      }

      const id = (question as { id?: unknown }).id;
      const prompt = (question as { prompt?: unknown }).prompt;
      const options = parseStringArray((question as { options?: unknown }).options);
      const correctIndex = (question as { correctIndex?: unknown }).correctIndex;
      const explanation = (question as { explanation?: unknown }).explanation;

      if (
        typeof id !== "string" ||
        typeof prompt !== "string" ||
        options.length < 2 ||
        typeof correctIndex !== "number" ||
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex >= options.length ||
        typeof explanation !== "string"
      ) {
        return null;
      }

      return {
        id,
        prompt,
        options,
        correctIndex,
        explanation,
      };
    })
    .filter((question): question is LessonQuizQuestionView => Boolean(question));
}

function lessonTypeLabel(type: string) {
  if (type === "video") {
    return "Video";
  }

  if (type === "quiz") {
    return "Toets";
  }

  if (type === "download") {
    return "Download";
  }

  return "Tekst";
}

function getSlideDeck(content: Record<string, unknown>): SlideDeck | null {
  const rawDeck = content.slideDeck;
  if (!rawDeck || typeof rawDeck !== "object") {
    return null;
  }

  const rawTitle = (rawDeck as { title?: unknown }).title;
  const rawObjective = (rawDeck as { objective?: unknown }).objective;
  const rawSlides = (rawDeck as { slides?: unknown }).slides;

  if (typeof rawTitle !== "string" || !Array.isArray(rawSlides)) {
    return null;
  }

  const slides = rawSlides
    .map((slide) => {
      if (!slide || typeof slide !== "object") {
        return null;
      }

      const heading = (slide as { heading?: unknown }).heading;
      const bulletsRaw = (slide as { bullets?: unknown }).bullets;
      const noteRaw = (slide as { note?: unknown }).note;

      if (typeof heading !== "string" || !Array.isArray(bulletsRaw)) {
        return null;
      }

      const bullets = bulletsRaw.filter((bullet): bullet is string => typeof bullet === "string");
      if (bullets.length === 0) {
        return null;
      }

      return {
        heading,
        bullets,
        note: typeof noteRaw === "string" ? noteRaw : undefined,
      };
    })
    .filter((slide): slide is NonNullable<typeof slide> => Boolean(slide));

  if (slides.length === 0) {
    return null;
  }

  return {
    title: rawTitle,
    objective: typeof rawObjective === "string" ? rawObjective : undefined,
    slides,
  };
}

function buildGeneratedSlideDeck(
  lessonTitle: string,
  content: Record<string, unknown>,
): SlideDeck | null {
  function chunkItems(items: string[], chunkSize: number) {
    const chunks: string[][] = [];
    for (let index = 0; index < items.length; index += chunkSize) {
      chunks.push(items.slice(index, index + chunkSize));
    }
    return chunks;
  }

  const customDeck = getSlideDeck(content);
  if (customDeck) {
    return customDeck;
  }

  const sections = getLessonSections(content);
  if (sections.length > 0) {
    const slides = sections.flatMap((section) => {
      const points = [...section.paragraphs, ...section.bullets].filter((item) => item.trim().length > 0);
      if (points.length === 0) {
        return [];
      }

      const chunks = chunkItems(points, 4);
      return chunks.map((chunk, chunkIndex) => ({
        heading: chunks.length > 1 ? `${section.title} (deel ${chunkIndex + 1})` : section.title,
        bullets: chunk,
      }));
    });

    if (slides.length > 0) {
      return {
        title: lessonTitle,
        objective: "Doorloop alle slides om de volledige lesstof stap voor stap te behandelen.",
        slides,
      };
    }
  }

  const body = typeof content.body === "string" ? content.body : null;
  if (!body) {
    return null;
  }

  const sentences = body
    .split(/[.!?]/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);

  if (sentences.length === 0) {
    return null;
  }

  const chunks = chunkItems(sentences, 4);

  const slides = chunks.map((chunk, index) => ({
    heading: `Kernpunt ${index + 1}`,
    bullets: chunk,
  }));

  return {
    title: lessonTitle,
    objective: "Pas de kernprincipes uit deze les direct toe in je implementatie.",
    slides,
  };
}

function lessonPreview(type: string, content: Record<string, unknown>) {
  const slideDeck = getSlideDeck(content);
  if (slideDeck) {
    return `${slideDeck.slides.length} slides beschikbaar in deze les.`;
  }

  if (type === "download") {
    const file = content.file;
    return typeof file === "string" ? `Bestand: ${file}` : "Download-inhoud";
  }

  const body = content.body;
  if (typeof body === "string") {
    return body.length > 180 ? `${body.slice(0, 180)}...` : body;
  }

  return "Lesinhoud beschikbaar in module.";
}

interface LessonBodyTarget {
  moduleId: string;
  lessonId: string;
}

interface LessonContentSlide {
  id: string;
  title: string;
  content: ReactNode;
}

interface LessonContentSlideDeckProps {
  slides: LessonContentSlide[];
  mode: "inline" | "reader";
}

function LessonContentSlideDeck({ slides, mode }: LessonContentSlideDeckProps) {
  const [index, setIndex] = useState(0);

  const safeIndex = Math.min(index, Math.max(0, slides.length - 1));
  const activeSlide = slides[safeIndex];

  if (!activeSlide) {
    return null;
  }

  const slideBodyMaxHeight = mode === "reader" ? "max-h-[56dvh]" : "max-h-[72vh]";

  return (
    <section className="rounded-lg border border-[var(--brand-border)] bg-[var(--brand-surface-muted)] p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--brand-blue-soft)]">
          Lesstof in slides
        </p>
        <p className="text-xs text-[var(--brand-blue-subtle)]">
          Slide {safeIndex + 1} van {slides.length}
        </p>
      </div>

      <h4 className="mb-3 text-base font-semibold text-[var(--brand-blue)]">{activeSlide.title}</h4>

      <div className={`rounded-md border border-[var(--brand-border)] bg-white p-3 sm:p-4 ${slideBodyMaxHeight} overflow-y-auto`}>
        {slides.map((slide, slideIndex) => (
          <div key={slide.id} className={slideIndex === safeIndex ? "block" : "hidden"}>
            {slide.content}
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="bg-white"
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
          disabled={safeIndex === 0}
        >
          <ChevronLeft className="size-4" />
          Vorige slide
        </Button>
        <Button
          type="button"
          size="sm"
          className="bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue-hover)]"
          onClick={() => setIndex((value) => Math.min(slides.length - 1, value + 1))}
          disabled={safeIndex >= slides.length - 1}
        >
          Volgende slide
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </section>
  );
}

interface LessonBodyProps {
  lesson: CoursePlayerProps["modules"][number]["lessons"][number];
  previewText: string;
  phase: string | null;
  slideDeck: SlideDeck | null;
  sections: LessonSectionView[];
  assignment: LessonAssignmentView | null;
  assignmentSubmission: LessonAssignmentSubmissionView | null;
  takeaways: string[];
  checklist: string[];
  questionBank: LessonQuizQuestionView[];
  downloadFile: string | null;
  canInteract: boolean;
  prevTarget: LessonBodyTarget | null;
  nextTarget: LessonBodyTarget | null;
  onSelectLesson: (moduleId: string, lessonId: string) => void;
  mode: "inline" | "reader";
}

function LessonBody({
  lesson,
  previewText,
  phase,
  slideDeck,
  sections,
  assignment,
  assignmentSubmission,
  takeaways,
  checklist,
  questionBank,
  downloadFile,
  canInteract,
  prevTarget,
  nextTarget,
  onSelectLesson,
  mode,
}: LessonBodyProps) {
  const isReader = mode === "reader";
  const containerClass = isReader ? "mx-auto w-full max-w-[72ch] space-y-5" : "w-full space-y-4";
  const slides: LessonContentSlide[] = [];
  const bodyText = typeof lesson.content.body === "string" ? lesson.content.body.trim() : "";
  const introText =
    sections[0]?.paragraphs[0] ??
    sections[0]?.bullets[0] ??
    (bodyText.length > 0 ? bodyText : previewText);

  slides.push({
    id: `${lesson.id}-${mode}-intro`,
    title: "Start van deze les",
    content: (
      <div className="space-y-3">
        <p className="text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] leading-[1.85] text-[var(--brand-blue-muted)]">
          {introText}
        </p>
        {phase ? (
          <p className="inline-flex rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface-muted)] px-3 py-1 text-xs text-[var(--brand-blue-soft)]">
            {phase}
          </p>
        ) : null}
        {slideDeck?.objective ? (
          <p className="rounded-md border border-[var(--brand-border)] bg-[var(--brand-surface-muted)] p-3 text-sm text-[var(--brand-blue-muted)]">
            Doel: {slideDeck.objective}
          </p>
        ) : null}
      </div>
    ),
  });

  if (sections.length > 0) {
    sections.forEach((section, sectionIndex) => {
      slides.push({
        id: `${lesson.id}-${mode}-section-${sectionIndex + 1}`,
        title: section.title,
        content: (
          <div className="space-y-3">
            {section.paragraphs.map((paragraph, paragraphIndex) => (
              <p
                key={`${lesson.id}-${mode}-section-paragraph-${sectionIndex + 1}-${paragraphIndex + 1}`}
                className="text-[clamp(0.97rem,0.93rem+0.18vw,1.05rem)] leading-[1.8] text-[var(--brand-blue-muted)]"
              >
                {paragraph}
              </p>
            ))}
            {section.bullets.length > 0 ? (
              <ul className="list-disc space-y-2 pl-5 text-[clamp(0.97rem,0.93rem+0.18vw,1.05rem)] leading-[1.8] text-[var(--brand-blue-muted)]">
                {section.bullets.map((bullet, bulletIndex) => (
                  <li key={`${lesson.id}-${mode}-section-bullet-${sectionIndex + 1}-${bulletIndex + 1}`}>{bullet}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ),
      });
    });
  } else if (slideDeck) {
    slideDeck.slides.forEach((slide, slideIndex) => {
      slides.push({
        id: `${lesson.id}-${mode}-content-${slideIndex + 1}`,
        title: slide.heading,
        content: (
          <div className="space-y-3">
            <ul className="list-disc space-y-2 pl-5 text-[clamp(0.97rem,0.93rem+0.18vw,1.05rem)] leading-[1.8] text-[var(--brand-blue-muted)]">
              {slide.bullets.map((bullet, bulletIndex) => (
                <li key={`${lesson.id}-${mode}-content-bullet-${slideIndex + 1}-${bulletIndex + 1}`}>{bullet}</li>
              ))}
            </ul>
            {slide.note ? (
              <p className="rounded-md border border-[var(--brand-border)] bg-[var(--brand-surface-muted)] p-3 text-sm text-[var(--brand-blue-subtle)]">
                Notitie: {slide.note}
              </p>
            ) : null}
          </div>
        ),
      });
    });
  }

  if (assignment) {
    slides.push({
      id: `${lesson.id}-${mode}-assignment`,
      title: assignment.title,
      content: (
        <div className="space-y-3">
          <p className="text-xs text-[var(--brand-blue-soft)]">
            Geschatte opdrachtduur: {assignment.durationMinutes} minuten
          </p>
          <ol className="list-decimal space-y-1 pl-5 text-[clamp(0.97rem,0.93rem+0.18vw,1.05rem)] leading-[1.8] text-[var(--brand-blue-muted)]">
            {assignment.steps.map((step, stepIndex) => (
              <li key={`${lesson.id}-${mode}-assignment-step-${stepIndex + 1}`}>{step}</li>
            ))}
          </ol>
          <p className="text-[clamp(0.97rem,0.93rem+0.18vw,1.05rem)] leading-[1.8] text-[var(--brand-blue-muted)]">
            {assignment.deliverable}
          </p>
          {assignment.evidence.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5 text-[clamp(0.95rem,0.92rem+0.14vw,1rem)] leading-[1.8] text-[var(--brand-blue-subtle)]">
              {assignment.evidence.map((item, evidenceIndex) => (
                <li key={`${lesson.id}-${mode}-assignment-evidence-${evidenceIndex + 1}`}>{item}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ),
    });

    slides.push({
      id: `${lesson.id}-${mode}-assignment-submit`,
      title: "Praktijkopdracht inleveren",
      content: (
        <LessonAssignmentSubmission
          key={`assignment-submission-${mode}-${lesson.id}`}
          lessonId={lesson.id}
          canEdit={canInteract}
          initialSubmission={assignmentSubmission}
        />
      ),
    });
  }

  if (takeaways.length > 0) {
    slides.push({
      id: `${lesson.id}-${mode}-takeaways`,
      title: "Kerninzichten",
      content: (
        <ul className="list-disc space-y-2 pl-5 text-[clamp(0.97rem,0.93rem+0.18vw,1.05rem)] leading-[1.8] text-[var(--brand-blue-muted)]">
          {takeaways.map((item, takeawayIndex) => (
            <li key={`${lesson.id}-${mode}-takeaway-${takeawayIndex + 1}`}>{item}</li>
          ))}
        </ul>
      ),
    });
  }

  if (checklist.length > 0) {
    slides.push({
      id: `${lesson.id}-${mode}-checklist`,
      title: "Checklijst afronding",
      content: (
        <ul className="list-disc space-y-2 pl-5 text-[clamp(0.97rem,0.93rem+0.18vw,1.05rem)] leading-[1.8] text-[var(--brand-blue-muted)]">
          {checklist.map((item, checklistIndex) => (
            <li key={`${lesson.id}-${mode}-check-${checklistIndex + 1}`}>{item}</li>
          ))}
        </ul>
      ),
    });
  }

  if (questionBank.length >= 9) {
    slides.push({
      id: `${lesson.id}-${mode}-quiz`,
      title: "Mini-toets",
      content: (
        <LessonMiniQuiz
          key={`${mode}-${lesson.id}`}
          lessonTitle={lesson.title}
          questionBank={questionBank}
          canPersist={canInteract}
        />
      ),
    });
  }

  if (downloadFile) {
    slides.push({
      id: `${lesson.id}-${mode}-download`,
      title: "Download",
      content: (
        <Button asChild size="sm" variant="outline" className="bg-white text-[var(--brand-blue)]">
          <Link href={downloadFile} target="_blank" rel="noopener noreferrer">
            Download normenkader
          </Link>
        </Button>
      ),
    });
  }

  slides.push({
    id: `${lesson.id}-${mode}-notes`,
    title: "Lesnotities",
    content: (
      <LessonNoteEditor
        key={`note-${mode}-${lesson.id}`}
        lessonId={lesson.id}
        initialNote={lesson.noteText}
        canEdit={canInteract}
      />
    ),
  });

  return (
    <div className={containerClass}>
      <LessonContentSlideDeck key={`${lesson.id}-${mode}`} slides={slides} mode={mode} />

      <div className="flex flex-wrap justify-between gap-2 border-t border-[var(--brand-border)] pb-2 pt-4">
        <Button
          type="button"
          variant="outline"
          className="bg-white"
          disabled={!prevTarget}
          onClick={() => (prevTarget ? onSelectLesson(prevTarget.moduleId, prevTarget.lessonId) : undefined)}
        >
          Vorige les
        </Button>
        <Button
          type="button"
          className="bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue-hover)]"
          disabled={!nextTarget}
          onClick={() => (nextTarget ? onSelectLesson(nextTarget.moduleId, nextTarget.lessonId) : undefined)}
        >
          Volgende les
        </Button>
      </div>
    </div>
  );
}

export function CoursePlayer({ courseId, modules, discussions, canInteract }: CoursePlayerProps) {
  const lessonEntries = useMemo(
    () =>
      modules.flatMap((module) =>
        module.lessons.map((lesson) => ({
          moduleId: module.id,
          moduleTitle: module.title,
          moduleOrderIndex: module.orderIndex,
          lesson,
        })),
      ),
    [modules],
  );

  const [openModuleId, setOpenModuleId] = useState<string>(modules[0]?.id ?? "");
  const [selectedLessonId, setSelectedLessonId] = useState<string>(lessonEntries[0]?.lesson.id ?? "");
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [showQuestionPanel, setShowQuestionPanel] = useState(false);

  const selectedEntry =
    lessonEntries.find((entry) => entry.lesson.id === selectedLessonId) ?? lessonEntries[0] ?? null;
  const selectedIndex = selectedEntry
    ? lessonEntries.findIndex((entry) => entry.lesson.id === selectedEntry.lesson.id)
    : -1;
  const prevEntry = selectedIndex > 0 ? lessonEntries[selectedIndex - 1] : null;
  const nextEntry =
    selectedIndex >= 0 && selectedIndex < lessonEntries.length - 1
      ? lessonEntries[selectedIndex + 1]
      : null;

  function onSelectLesson(moduleId: string, lessonId: string) {
    setOpenModuleId(moduleId);
    setSelectedLessonId(lessonId);
  }

  function onReaderOpenChange(open: boolean) {
    setIsReaderOpen(open);
    if (!open) {
      setShowQuestionPanel(false);
    }
  }

  if (!selectedEntry) {
    return (
      <Card className="border-[var(--brand-border)] bg-white">
        <CardContent className="pt-6 text-sm text-[var(--brand-blue-muted)]">
          Geen lessen beschikbaar in deze training.
        </CardContent>
      </Card>
    );
  }

  const lesson = selectedEntry.lesson;
  const slideDeck = lesson.type === "text" ? buildGeneratedSlideDeck(lesson.title, lesson.content) : null;
  const sections = lesson.type === "text" ? getLessonSections(lesson.content) : [];
  const assignment = lesson.type === "text" ? getLessonAssignment(lesson.content) : null;
  const questionBank = getLessonQuestionBank(lesson.content);
  const checklist = lesson.type === "text" ? parseStringArray(lesson.content.checklist) : [];
  const takeaways = lesson.type === "text" ? parseStringArray(lesson.content.keyTakeaways) : [];
  const phase = lesson.type === "text" && typeof lesson.content.phase === "string" ? lesson.content.phase : null;
  const downloadFile =
    lesson.type === "download" && typeof lesson.content.file === "string" ? lesson.content.file : null;
  const assignmentSubmission = lesson.assignmentSubmission ?? null;
  const previewText = lessonPreview(lesson.type, lesson.content);

  const currentModule = modules.find((module) => module.id === selectedEntry.moduleId) ?? null;
  const currentModulePositionRaw = modules.findIndex((module) => module.id === selectedEntry.moduleId);
  const currentModulePosition =
    currentModulePositionRaw >= 0 ? currentModulePositionRaw + 1 : selectedEntry.moduleOrderIndex;
  const totalModuleCount = modules.length;
  const currentLessonPositionRaw =
    currentModule?.lessons.findIndex((moduleLesson) => moduleLesson.id === lesson.id) ?? -1;
  const currentLessonPosition = currentLessonPositionRaw >= 0 ? currentLessonPositionRaw + 1 : lesson.orderIndex;
  const totalLessonsInModule = currentModule?.lessons.length ?? 0;
  const moduleProgressLabel = `Module ${currentModulePosition} van ${totalModuleCount}`;
  const lessonProgressLabel =
    totalLessonsInModule > 0 ? `Les ${currentLessonPosition} van ${totalLessonsInModule}` : null;
  const moduleAndLessonLabel = lessonProgressLabel
    ? `${moduleProgressLabel} · ${lessonProgressLabel}`
    : moduleProgressLabel;
  const prevTarget = prevEntry
    ? {
        moduleId: prevEntry.moduleId,
        lessonId: prevEntry.lesson.id,
      }
    : null;
  const nextTarget = nextEntry
    ? {
        moduleId: nextEntry.moduleId,
        lessonId: nextEntry.lesson.id,
      }
    : null;

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[0.42fr_0.58fr]">
        <Card className="border-[var(--brand-border)] bg-white">
          <CardHeader>
            <CardTitle className="font-[var(--font-space-grotesk)] text-lg text-[var(--brand-blue)]">
              Lesnavigatie
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {modules.map((module) => {
              const isOpen = module.id === openModuleId;
              return (
                <div key={module.id} className="rounded-md border border-[var(--brand-border)]">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
                    onClick={() => setOpenModuleId(isOpen ? "" : module.id)}
                  >
                    <span className="text-sm font-semibold text-[var(--brand-blue)]">
                      Module {module.orderIndex}: {module.title}
                    </span>
                    <span className="text-xs text-[var(--brand-blue-soft)]">{module.lessons.length} lessen</span>
                  </button>
                  {isOpen ? (
                    <div className="space-y-2 border-t border-[var(--brand-border)] p-2">
                      {module.lessons.map((moduleLesson) => {
                        const isSelected = selectedLessonId === moduleLesson.id;
                        return (
                          <button
                            key={moduleLesson.id}
                            type="button"
                            className={`w-full rounded px-3 py-2 text-left text-sm ${
                              isSelected
                                ? "bg-[var(--brand-orange)] text-white"
                                : "bg-[var(--brand-surface-muted)] text-[var(--brand-blue)]"
                            }`}
                            onClick={() => onSelectLesson(module.id, moduleLesson.id)}
                          >
                            <p className="font-medium">{moduleLesson.title}</p>
                            <p className={`text-xs ${isSelected ? "text-white" : "text-[var(--brand-blue-soft)]"}`}>
                              {lessonTypeLabel(moduleLesson.type)}
                              {moduleLesson.durationMinutes ? ` · ${moduleLesson.durationMinutes} min` : ""}
                              {` · ${moduleLesson.progressPercent}%`}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="border-[var(--brand-border)] bg-white">
          <CardHeader>
            <div className="space-y-2">
              <Badge className="w-fit rounded-full bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue)]">
                {moduleAndLessonLabel}
              </Badge>
              <CardTitle className="font-[var(--font-space-grotesk)] text-xl text-[var(--brand-blue)]">
                {lesson.title}
              </CardTitle>
              <p className="text-xs text-[var(--brand-blue-soft)]">{selectedEntry.moduleTitle}</p>
              <p className="text-xs text-[var(--brand-blue-soft)]">
                {lessonTypeLabel(lesson.type)}
                {lesson.durationMinutes ? ` · ${lesson.durationMinutes} min` : ""}
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                className="bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue-hover)]"
                onClick={() => setIsReaderOpen(true)}
              >
                <BookOpen className="size-4" />
                Start les in leesvenster
              </Button>
              <Badge variant="outline" className="border-[var(--brand-border)] text-[var(--brand-blue-soft)]">
                Voortgang: {lesson.progressPercent}%
              </Badge>
            </div>
            <p className="text-xs text-[var(--brand-blue-subtle)]">
              Je kunt de les hieronder lezen of openen in het aparte leesvenster.
            </p>
            <div className="border-t border-[var(--brand-border)] pt-4">
              <LessonBody
                lesson={lesson}
                previewText={previewText}
                phase={phase}
                slideDeck={slideDeck}
                sections={sections}
                assignment={assignment}
                assignmentSubmission={assignmentSubmission}
                takeaways={takeaways}
                checklist={checklist}
                questionBank={questionBank}
                downloadFile={downloadFile}
                canInteract={canInteract}
                prevTarget={prevTarget}
                nextTarget={nextTarget}
                onSelectLesson={onSelectLesson}
                mode="inline"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isReaderOpen} onOpenChange={onReaderOpenChange}>
        <DialogContent
          showCloseButton={false}
          overlayClassName="bg-white/75 backdrop-blur-md"
          className="h-[min(94dvh,940px)] max-h-[94dvh] w-[min(1400px,98vw)] max-w-[min(1400px,98vw)] gap-0 overflow-hidden border-[var(--brand-border)] p-0"
        >
          <div className="flex h-full min-h-0 flex-col bg-[linear-gradient(180deg,_#f4f7fb_0%,_#ffffff_48%,_#f4f7fb_100%)]">
            <div className="flex shrink-0 flex-wrap items-start justify-between gap-3 border-b border-[var(--brand-border)] bg-white/95 px-4 py-4 backdrop-blur md:px-6">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--brand-blue-soft)]">Leesvenster</p>
                <DialogTitle className="font-[var(--font-space-grotesk)] text-2xl text-[var(--brand-blue)]">
                  {lesson.title}
                </DialogTitle>
                <p className="text-xs text-[var(--brand-blue-soft)]">
                  {moduleAndLessonLabel} · {selectedEntry.moduleTitle}
                </p>
                <p className="text-xs text-[var(--brand-blue-soft)]">
                  {lessonTypeLabel(lesson.type)}
                  {lesson.durationMinutes ? ` · ${lesson.durationMinutes} min` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <LessonProgressButton
                  key={`progress-${lesson.id}`}
                  lessonId={lesson.id}
                  initialProgress={lesson.progressPercent}
                  canEdit={canInteract}
                />
                <Button
                  type="button"
                  variant={showQuestionPanel ? "secondary" : "outline"}
                  className={showQuestionPanel ? "" : "bg-white"}
                  onClick={() => setShowQuestionPanel((current) => !current)}
                >
                  <MessageSquare className="size-4" />
                  {showQuestionPanel ? "Vragen sluiten" : "Vraag stellen"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onReaderOpenChange(false)}
                  className="text-[var(--brand-blue-soft)] hover:text-[var(--brand-blue)]"
                >
                  <X className="size-4" />
                  <span className="sr-only">Sluiten</span>
                </Button>
              </div>
            </div>

            <div
              className={`grid min-h-0 flex-1 overflow-hidden ${
                showQuestionPanel ? "lg:grid-cols-[minmax(0,1fr)_360px]" : "grid-cols-1"
              }`}
            >
              <div className="h-full min-h-0 overflow-y-auto overscroll-contain px-3 py-4 [touch-action:pan-y] sm:px-6 sm:py-6 md:px-10">
                <LessonBody
                  lesson={lesson}
                  previewText={previewText}
                  phase={phase}
                  slideDeck={slideDeck}
                  sections={sections}
                  assignment={assignment}
                  assignmentSubmission={assignmentSubmission}
                  takeaways={takeaways}
                  checklist={checklist}
                  questionBank={questionBank}
                  downloadFile={downloadFile}
                  canInteract={canInteract}
                  prevTarget={prevTarget}
                  nextTarget={nextTarget}
                  onSelectLesson={onSelectLesson}
                  mode="reader"
                />
              </div>

              {showQuestionPanel ? (
                <aside className="h-full min-h-0 overflow-y-auto overscroll-contain border-t border-[var(--brand-border)] bg-white px-4 py-4 [touch-action:pan-y] sm:px-5 lg:border-t-0 lg:border-l">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-[var(--brand-blue)]">Stel een vraag</h4>
                      <p className="text-xs text-[var(--brand-blue-soft)]">
                        Open een discussie zonder het lesvenster te verlaten.
                      </p>
                    </div>
                    <ThreadCreateForm
                      key={`thread-form-${lesson.id}`}
                      courseId={courseId}
                      moduleId={selectedEntry.moduleId}
                      lessonId={lesson.id}
                      canCreate={canInteract}
                    />

                    <div className="space-y-3 border-t border-[var(--brand-border)] pt-4">
                      <h4 className="text-sm font-semibold text-[var(--brand-blue)]">Recente vragen</h4>
                      {discussions.length === 0 ? (
                        <p className="text-sm text-[var(--brand-blue-muted)]">Nog geen vragen geplaatst.</p>
                      ) : (
                        discussions.slice(0, 6).map((thread) => (
                          <div key={thread.id} className="space-y-2 rounded-md border border-[var(--brand-border)] p-3">
                            <p className="text-sm font-medium text-[var(--brand-blue)]">{thread.title}</p>
                            <p className="text-xs text-[var(--brand-blue-subtle)]">
                              Status: {thread.status} · Berichten: {thread.postsCount}
                            </p>
                            <Button asChild size="sm" variant="outline" className="bg-white">
                              <Link href={`/dashboard/courses/${courseId}/threads/${thread.id}`}>
                                Open discussie
                              </Link>
                            </Button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </aside>
              ) : null}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
