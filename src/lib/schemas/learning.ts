import { z } from "zod";

export const updateLessonProgressSchema = z.object({
  progressPercent: z.number().int().min(0).max(100),
});

export const upsertNoteSchema = z.object({
  noteText: z.string().trim().min(1).max(5000),
});

export const upsertLessonAssignmentSchema = z.object({
  submissionText: z.string().trim().min(1).max(20000),
  submissionLink: z.string().trim().max(2000).optional(),
  commentText: z.string().trim().max(5000).optional(),
  status: z.enum(["draft", "submitted"]),
});
