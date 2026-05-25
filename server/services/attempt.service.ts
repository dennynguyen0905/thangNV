import { prisma } from '@/lib/prisma'
import {
  scoreSingleChoice,
  scoreMultipleChoice,
  scoreFillBlank,
  scoreDictation,
  calculatePercentage,
  isPassingScore,
} from '@/lib/scoring'
import { progressRepository } from '../repositories/progress.repository'
import { AttemptSubmitInput } from '@/lib/validators'

interface AnswerInput {
  questionId: string
  selectedOptionId?: string
  selectedOptionIds?: string[]
  textAnswer?: string
}

export interface QuestionResult {
  questionId: string
  isCorrect: boolean
  score: number
  explanation?: string | null
  dictationAccuracy?: number
  dictationWordResults?: Array<{ word: string; status: string }>
}

export interface AttemptResult {
  attemptId: string | null
  score: number
  totalQuestions: number
  percentage: number
  isPassing: boolean
  questionResults: QuestionResult[]
}

export const attemptService = {
  async submit(
    input: AttemptSubmitInput,
    userId?: string
  ): Promise<AttemptResult> {
    // Fetch lesson with questions (only published for public)
    const lesson = await prisma.lesson.findUnique({
      where: { id: input.lessonId, status: 'PUBLISHED' },
      include: {
        questions: {
          include: { answerOptions: true },
        },
      },
    })

    if (!lesson) {
      throw new Error('Lesson not found or not published')
    }

    const questionResults: QuestionResult[] = []
    let totalScore = 0

    for (const answer of input.answers) {
      const question = lesson.questions.find((q) => q.id === answer.questionId)
      if (!question) continue

      let result: QuestionResult = {
        questionId: question.id,
        isCorrect: false,
        score: 0,
        explanation: question.explanation,
      }

      switch (question.type) {
        case 'SINGLE_CHOICE': {
          const correctOption = question.answerOptions.find((o) => o.isCorrect)
          if (correctOption) {
            const scored = scoreSingleChoice(answer.selectedOptionId, correctOption.id)
            result = { ...result, ...scored }
          }
          break
        }

        case 'MULTIPLE_CHOICE': {
          const correctIds = question.answerOptions
            .filter((o) => o.isCorrect)
            .map((o) => o.id)
          const scored = scoreMultipleChoice(
            answer.selectedOptionIds || [],
            correctIds
          )
          result = { ...result, ...scored }
          break
        }

        case 'FILL_BLANK': {
          const correctOption = question.answerOptions.find((o) => o.isCorrect)
          const correctText = correctOption?.text || ''
          const scored = scoreFillBlank(answer.textAnswer, correctText)
          result = { ...result, ...scored }
          break
        }

        case 'DICTATION': {
          const correctOption = question.answerOptions.find((o) => o.isCorrect)
          const correctText = correctOption?.text || question.prompt
          const scored = scoreDictation(answer.textAnswer, correctText)
          result = {
            ...result,
            isCorrect: scored.isCorrect,
            score: scored.score,
            dictationAccuracy: scored.accuracy,
            dictationWordResults: scored.wordResults,
          }
          break
        }
      }

      questionResults.push(result)
      totalScore += result.score
    }

    const totalQuestions = lesson.questions.length
    const percentage = calculatePercentage(totalScore, totalQuestions)
    const isPassing = isPassingScore(percentage)

    // Save attempt for logged-in users
    let attemptId: string | null = null

    if (userId) {
      const attempt = await prisma.attempt.create({
        data: {
          userId,
          lessonId: input.lessonId,
          score: totalScore,
          totalQuestions,
          percentage,
          startedAt: input.startedAt ? new Date(input.startedAt) : new Date(),
          submittedAt: new Date(),
          answers: {
            create: questionResults.map((qr) => {
              const inputAnswer = input.answers.find((a) => a.questionId === qr.questionId)
              return {
                questionId: qr.questionId,
                selectedOptionId: inputAnswer?.selectedOptionId || null,
                textAnswer: inputAnswer?.textAnswer || null,
                isCorrect: qr.isCorrect,
              }
            }),
          },
        },
      })

      attemptId = attempt.id

      // Get current best score
      const existingProgress = await progressRepository.findByUserAndLesson(
        userId,
        input.lessonId
      )
      const currentBest = existingProgress?.bestScore || 0
      const newBest = Math.max(currentBest, percentage)

      await progressRepository.upsert(userId, input.lessonId, newBest, isPassing)
    }

    return {
      attemptId,
      score: totalScore,
      totalQuestions,
      percentage,
      isPassing,
      questionResults,
    }
  },
}
