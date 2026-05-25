import { prisma } from './prisma'
import { JobType } from '@prisma/client'

/**
 * Worker job abstraction.
 * In production, replace executeJob with a real queue (BullMQ, Inngest, etc.)
 * Jobs are idempotent — same idempotencyKey won't create duplicates.
 */

export async function enqueueJob(
  type: JobType,
  payload: Record<string, unknown>,
  idempotencyKey: string
) {
  // Check for existing job with same idempotency key
  const existing = await prisma.workerJob.findUnique({
    where: { idempotencyKey },
  })

  if (existing) {
    // Idempotent — return existing job
    return existing
  }

  const job = await prisma.workerJob.create({
    data: {
      type,
      payload,
      idempotencyKey,
      status: 'PENDING',
    },
  })

  // For MVP: execute inline (placeholder)
  executeJobPlaceholder(job.id, type, payload).catch(console.error)

  return job
}

async function executeJobPlaceholder(
  jobId: string,
  type: JobType,
  payload: Record<string, unknown>
) {
  await prisma.workerJob.update({
    where: { id: jobId },
    data: { status: 'RUNNING' },
  })

  try {
    // Placeholder — simulate async work
    await new Promise((resolve) => setTimeout(resolve, 100))

    switch (type) {
      case 'GENERATE_PDF':
        // TODO: Integrate real PDF generation (Puppeteer, React PDF, etc.)
        console.log(`[Worker] GENERATE_PDF for lesson ${payload.lessonId}`)
        break
      case 'PROCESS_AUDIO':
        // TODO: Integrate audio processing (FFmpeg, etc.)
        console.log(`[Worker] PROCESS_AUDIO for asset ${payload.mediaAssetId}`)
        break
      case 'INDEX_SEARCH':
        // TODO: Integrate Typesense indexing
        console.log(`[Worker] INDEX_SEARCH for lesson ${payload.lessonId}`)
        break
      case 'REVALIDATE_CACHE':
        // TODO: Call Next.js revalidatePath/revalidateTag
        console.log(`[Worker] REVALIDATE_CACHE for path ${payload.path}`)
        break
    }

    await prisma.workerJob.update({
      where: { id: jobId },
      data: { status: 'COMPLETED', updatedAt: new Date() },
    })
  } catch (error) {
    await prisma.workerJob.update({
      where: { id: jobId },
      data: {
        status: 'FAILED',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        updatedAt: new Date(),
      },
    })
  }
}

export async function triggerLessonPublishJobs(lessonId: string, lessonSlug: string) {
  const ts = Date.now()
  await Promise.all([
    enqueueJob('INDEX_SEARCH', { lessonId }, `index-search-${lessonId}-${ts}`),
    enqueueJob(
      'REVALIDATE_CACHE',
      { path: `/${lessonSlug}` },
      `revalidate-${lessonSlug}-${ts}`
    ),
    enqueueJob('GENERATE_PDF', { lessonId }, `generate-pdf-${lessonId}-${ts}`),
  ])
}
