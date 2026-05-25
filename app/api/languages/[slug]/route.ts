import { NextResponse } from 'next/server'
import { languageRepository } from '@/server/repositories/language.repository'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const language = await languageRepository.findBySlug(slug)
    if (!language) {
      return NextResponse.json({ error: 'Language not found' }, { status: 404 })
    }
    return NextResponse.json({ language })
  } catch (error) {
    console.error('[GET /api/languages/:slug]', error)
    return NextResponse.json({ error: 'Failed to fetch language' }, { status: 500 })
  }
}
