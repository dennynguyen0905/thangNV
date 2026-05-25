import { prisma } from '@/lib/prisma'
import { LessonStatus, Prisma } from '@prisma/client'

export const lessonRepository = {
  findPublished: (filters: {
    languageSlug?: string
    skillCode?: string
    levelCode?: string
    take?: number
  }) =>
    prisma.lesson.findMany({
      where: {
        status: 'PUBLISHED',
        ...(filters.languageSlug ? { language: { slug: filters.languageSlug } } : {}),
        ...(filters.skillCode ? { skill: { code: filters.skillCode as Prisma.EnumSkillCodeFilter['equals'] } } : {}),
        ...(filters.levelCode ? { level: { code: filters.levelCode as Prisma.EnumLevelCodeFilter['equals'] } } : {}),
      },
      include: {
        language: { select: { name: true, slug: true, flagEmoji: true } },
        skill: { select: { name: true, code: true } },
        level: { select: { code: true, name: true } },
      },
      orderBy: { publishedAt: 'desc' },
      take: filters.take,
    }),

  findBySlug: (slug: string) =>
    prisma.lesson.findUnique({
      where: { slug, status: 'PUBLISHED' },
      include: {
        language: true,
        skill: true,
        level: true,
        questions: {
          orderBy: { sortOrder: 'asc' },
          include: {
            answerOptions: { orderBy: { sortOrder: 'asc' } },
          },
        },
        audioTracks: {
          include: { mediaAsset: true },
        },
        mediaAssets: true,
      },
    }),

  findById: (id: string) =>
    prisma.lesson.findUnique({
      where: { id },
      include: {
        language: true,
        skill: true,
        level: true,
        questions: {
          orderBy: { sortOrder: 'asc' },
          include: {
            answerOptions: { orderBy: { sortOrder: 'asc' } },
          },
        },
        audioTracks: {
          include: { mediaAsset: true },
        },
        mediaAssets: true,
      },
    }),

  findAllAdmin: (filters: {
    languageId?: string
    skillId?: string
    levelId?: string
    status?: LessonStatus
    isPremium?: boolean
    page?: number
    limit?: number
  }) => {
    const { page = 1, limit = 20 } = filters
    const where: Prisma.LessonWhereInput = {
      ...(filters.languageId ? { languageId: filters.languageId } : {}),
      ...(filters.skillId ? { skillId: filters.skillId } : {}),
      ...(filters.levelId ? { levelId: filters.levelId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.isPremium !== undefined ? { isPremium: filters.isPremium } : {}),
    }

    return Promise.all([
      prisma.lesson.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          language: { select: { name: true, slug: true } },
          skill: { select: { name: true, code: true } },
          level: { select: { code: true } },
        },
      }),
      prisma.lesson.count({ where }),
    ])
  },

  create: (data: Prisma.LessonCreateInput) =>
    prisma.lesson.create({ data }),

  update: (id: string, data: Prisma.LessonUpdateInput) =>
    prisma.lesson.update({ where: { id }, data }),

  delete: (id: string) => prisma.lesson.delete({ where: { id } }),

  findWithQuestions: (id: string) =>
    prisma.lesson.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { sortOrder: 'asc' },
          include: { answerOptions: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    }),
}
