import { NextResponse } from 'next/server'
import { attemptSubmitSchema } from '@/lib/validators'
import { attemptService } from '@/server/services/attempt.service'
import { getSession } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = attemptSubmitSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const session = await getSession()
    const userId = session?.userId

    const result = await attemptService.submit(parsed.data, userId)
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to submit attempt'
    console.error('[POST /api/attempts]', error)
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
