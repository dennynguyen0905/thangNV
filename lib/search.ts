import { prisma } from './prisma'
import { LessonStatus } from '@prisma/client'

export interface LessonSearchParams {
  query?: string
  languageSlug?: string
  skillCode?: string
  levelCode?: string
  page?: number
  limit?: number
}

export interface SearchResult<T> {
  items: T[]
  total: number
  page: number
  totalPages: number
}

/**
 * Search abstraction — uses DB for MVP.
 * Replace with Typesense by swapping searchLessons implementation.
 */

export async function searchLessons(
  params: LessonSearchParams
): Promise<SearchResult<{
  id: string
  title: string
  slug: string
  summary: string | null
  isPremium: boolean
  estimatedMinutes: number | null
  language: { name: string; slug: string }
  skill: { name: string; code: string }
  level: { code: string; name: string }
  publishedAt: Date | null
}>> {
  const { query, languageSlug, skillCode, levelCode, page = 1, limit = 12 } = params
  const skip = (page - 1) * limit

  const where = {
    status: 'PUBLISHED' as LessonStatus,
    ...(query
      ? {
          OR: [
            { title: { contains: query, mode: 'insensitive' as const } },
            { summary: { contains: query, mode: 'insensitive' as const } },
            { content: { contains: query, mode: 'insensitive' as const } },
          ],
        }
      : {}),
    ...(languageSlug ? { language: { slug: languageSlug } } : {}),
    ...(skillCode ? { skill: { code: skillCode } } : {}),
    ...(levelCode ? { level: { code: levelCode } } : {}),
  }

  const [items, total] = await Promise.all([
    prisma.lesson.findMany({
      where,
      skip,
      take: limit,
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        isPremium: true,
        estimatedMinutes: true,
        publishedAt: true,
        language: { select: { name: true, slug: true } },
        skill: { select: { name: true, code: true } },
        level: { select: { code: true, name: true } },
      },
    }),
    prisma.lesson.count({ where }),
  ])

  return {
    items,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  }
}

// TODO: Typesense integration
// export class TypesenseSearchProvider implements SearchProvider { ... }
