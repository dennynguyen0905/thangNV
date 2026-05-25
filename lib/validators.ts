import { z } from 'zod'

// Auth
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

// Lesson
export const lessonCreateSchema = z.object({
  languageId: z.string().min(1, 'Language is required'),
  skillId: z.string().min(1, 'Skill is required'),
  levelId: z.string().min(1, 'Level is required'),
  title: z.string().min(1, 'Title is required').max(200),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  summary: z.string().optional(),
  content: z.string().optional(),
  status: z.enum(['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  isPremium: z.boolean().default(false),
  estimatedMinutes: z.number().int().positive().optional().nullable(),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
})

export const lessonUpdateSchema = lessonCreateSchema.partial()

// Question
export const questionSchema = z.object({
  type: z.enum(['SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'FILL_BLANK', 'DICTATION']),
  prompt: z.string().min(1, 'Question prompt is required'),
  explanation: z.string().optional(),
  sortOrder: z.number().int().default(0),
  answerOptions: z
    .array(
      z.object({
        text: z.string().min(1, 'Option text is required'),
        isCorrect: z.boolean().default(false),
        sortOrder: z.number().int().default(0),
      })
    )
    .optional(),
})

// Attempt
export const attemptSubmitSchema = z.object({
  lessonId: z.string().min(1),
  startedAt: z.string().datetime().optional(),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      selectedOptionId: z.string().optional(),
      selectedOptionIds: z.array(z.string()).optional(),
      textAnswer: z.string().optional(),
    })
  ),
})

// Language
export const languageCreateSchema = z.object({
  code: z.string().min(2).max(10),
  name: z.string().min(1),
  nativeName: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  flagEmoji: z.string().optional(),
  isActive: z.boolean().default(true),
})

export const languageUpdateSchema = languageCreateSchema.partial()

// User admin update
export const userUpdateSchema = z.object({
  role: z.enum(['LEARNER', 'EDITOR', 'ADMIN']).optional(),
  isPremium: z.boolean().optional(),
  name: z.string().min(2).optional(),
})

// Worker job
export const jobCreateSchema = z.object({
  type: z.enum(['GENERATE_PDF', 'PROCESS_AUDIO', 'INDEX_SEARCH', 'REVALIDATE_CACHE']),
  payload: z.record(z.unknown()).default({}),
  idempotencyKey: z.string().min(1),
})

// Vocabulary
export const vocabularyItemSchema = z.object({
  term: z.string().min(1),
  translation: z.string().min(1),
  exampleSentence: z.string().optional(),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type LessonCreateInput = z.infer<typeof lessonCreateSchema>
export type LessonUpdateInput = z.infer<typeof lessonUpdateSchema>
export type QuestionInput = z.infer<typeof questionSchema>
export type AttemptSubmitInput = z.infer<typeof attemptSubmitSchema>
export type LanguageCreateInput = z.infer<typeof languageCreateSchema>
export type UserUpdateInput = z.infer<typeof userUpdateSchema>
export type JobCreateInput = z.infer<typeof jobCreateSchema>
