import { prisma } from '@/lib/prisma'

export const userRepository = {
  findById: (id: string) =>
    prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, role: true, isPremium: true, createdAt: true },
    }),

  findByEmail: (email: string) =>
    prisma.user.findUnique({ where: { email } }),

  findAll: (page = 1, limit = 20) =>
    Promise.all([
      prisma.user.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isPremium: true,
          createdAt: true,
          _count: { select: { attempts: true, progress: true } },
        },
      }),
      prisma.user.count(),
    ]),

  create: (data: { email: string; name: string; passwordHash: string }) =>
    prisma.user.create({ data }),

  update: (id: string, data: Parameters<typeof prisma.user.update>[0]['data']) =>
    prisma.user.update({ where: { id }, data }),
}
