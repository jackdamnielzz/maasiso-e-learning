import { z } from "zod";

export const createThreadSchema = z.object({
  courseId: z.string().uuid(),
  moduleId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional(),
  title: z.string().trim().min(5).max(180),
  body: z.string().trim().min(5).max(5000),
});

export const createPostSchema = z.object({
  threadId: z.string().uuid(),
  body: z.string().trim().min(1).max(5000),
  isAnswer: z.boolean().optional(),
});
