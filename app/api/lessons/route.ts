import { NextRequest, NextResponse } from 'next/server'
import { searchLessons } from '@/lib/search'

export async function GET(req: NextRequest) {
  try {
    const url = req.nextUrl
    const query = url.searchParams.get('q') || undefined
    const language = url.searchParams.get('language') || undefined
    const skill = url.searchParams.get('skill') || undefined
    const level = url.searchParams.get('level') || undefined
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '12')

    const result = await searchLessons({
      query,
      languageSlug: language,
      skillCode: skill,
      levelCode: level,
      page,
      limit,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('[GET /api/lessons]', error)
    return NextResponse.json({ error: 'Failed to fetch lessons' }, { status: 500 })
  }
}
