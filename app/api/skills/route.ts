import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const skills = await prisma.skill.findMany({ orderBy: { sortOrder: 'asc' } })
    return NextResponse.json({ skills })
  } catch (error) {
    console.error('[GET /api/skills]', error)
    return NextResponse.json({ error: 'Failed to fetch skills' }, { status: 500 })
  }
}
