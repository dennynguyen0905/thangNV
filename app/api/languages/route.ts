import { NextResponse } from 'next/server'
import { languageRepository } from '@/server/repositories/language.repository'

export async function GET() {
  try {
    const languages = await languageRepository.findWithStats()
    return NextResponse.json({ languages })
  } catch (error) {
    console.error('[GET /api/languages]', error)
    return NextResponse.json({ error: 'Failed to fetch languages' }, { status: 500 })
  }
}
