import * as z from 'zod';
const VerifySource = z.strictObject({
  label: z.string().min(3),
  url: z.url().refine((url) => new URL(url).protocol === 'https:', 'Official source must be HTTPS'),
});
const LessonMeta = z.strictObject({
  id: z.string().regex(/^\d{2}\.\d{2}\.\d{2}$/),
  // Some canonical topic labels are intentionally concise (MVCC, JOINs, Zod resolvers).
  // Validate against the canonical catalog for short titles below.
  title: z.string().min(4),
  description: z.string().min(40),
  trackId: z.string().regex(/^\d{2}$/),
  moduleId: z.string().regex(/^\d{2}\.\d{2}$/),
  level: z.enum(['Beginner','Intermediate','Advanced','Specialization','Capstone']),
  estimatedMinutes: z.number().int().min(5).max(180),
  status: z.enum(['authored', 'verified']),
  reviewedAt: z.iso.date().nullable(),
  automatedQualifiedAt: z.iso.date().optional(),
  assessmentKind: z.enum(['multiple-choice','written-self-assessment']).optional(),
  assessmentRevision: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  stack: z.record(z.string(), z.string().min(1)),
  prerequisites: z.array(z.string()),
  objectives: z.array(z.string().min(15)).min(3).max(8),
  labId: z.string().regex(/^lab\.(react|foundation|next|ui|zod|zustand|node|http|security|openapi)\.[a-z0-9-]+$/),
  rubric: z.array(z.string().min(15)).min(3).max(8).optional(),
  sources: z.array(VerifySource).min(2),
});
const LabSchema = z.strictObject({
  id: z.string().min(5),
  lessonId: z.string(),
  title: z.string().min(10),
  runtime: z.string(),
  status: z.enum(['authored', 'verified']),
  starter: z.string(),
  solution: z.string(),
  tests: z.string(),
  verify: z.array(z.string()).min(1),
  expected: z.string().min(20),
  security: z.string().min(20),
});

export {LessonMeta,LabSchema};
