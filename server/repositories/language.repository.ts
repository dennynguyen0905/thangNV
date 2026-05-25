import { prisma } from '@/lib/prisma'

export const languageRepository = {
  findAll: () =>
    prisma.language.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    }),

  findBySlug: (slug: string) =>
    prisma.language.findUnique({ where: { slug } }),

  findWithStats: async () => {
    const languages = await prisma.language.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: {
            lessons: { where: { status: 'PUBLISHED' } },
          },
        },
      },
      orderBy: { name: 'asc' },
    })
    return languages
  },

  create: (data: Parameters<typeof prisma.language.create>[0]['data']) =>
    prisma.language.create({ data }),

  update: (id: string, data: Parameters<typeof prisma.language.update>[0]['data']) =>
    prisma.language.update({ where: { id }, data }),

  delete: (id: string) => prisma.language.delete({ where: { id } }),
}
