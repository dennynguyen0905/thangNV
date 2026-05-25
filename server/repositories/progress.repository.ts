import { prisma } from '@/lib/prisma'

export const progressRepository = {
  findByUserAndLesson: (userId: string, lessonId: string) =>
    prisma.progress.findUnique({ where: { userId_lessonId: { userId, lessonId } } }),

  findByUser: (userId: string) =>
    prisma.progress.findMany({
      where: { userId },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            slug: true,
            skill: { select: { name: true, code: true } },
            level: { select: { code: true } },
            language: { select: { name: true, slug: true } },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    }),

  upsert: (userId: string, lessonId: string, bestScore: number, completed: boolean) =>
    prisma.progress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: {
        status: completed ? 'COMPLETED' : 'IN_PROGRESS',
        bestScore: bestScore,
        completedAt: completed ? new Date() : undefined,
        updatedAt: new Date(),
      },
      create: {
        userId,
        lessonId,
        status: completed ? 'COMPLETED' : 'IN_PROGRESS',
        bestScore: bestScore,
        completedAt: completed ? new Date() : undefined,
      },
    }),
}
