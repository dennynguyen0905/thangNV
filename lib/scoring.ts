/**
 * Scoring utilities for quiz evaluation.
 * Pure functions — no side effects.
 */

export interface ScoreResult {
  isCorrect: boolean
  score: number // 0 or 1
}

export interface DictationResult {
  isCorrect: boolean
  score: number
  accuracy: number // 0-1
  wordResults: WordResult[]
}

export interface WordResult {
  word: string
  status: 'correct' | 'wrong' | 'missing' | 'extra'
}

/**
 * Normalizes text for comparison:
 * - Trim whitespace
 * - Lowercase
 * - Collapse multiple spaces
 * - Optionally strip punctuation
 */
export function normalizeText(text: string, stripPunctuation = true): string {
  let normalized = text.trim().toLowerCase()
  if (stripPunctuation) {
    normalized = normalized.replace(/[.,/#!$%^&*;:{}=\-_`~()'"?!]/g, '')
  }
  return normalized.replace(/\s+/g, ' ').trim()
}

export function scoreSingleChoice(
  selectedOptionId: string | undefined,
  correctOptionId: string
): ScoreResult {
  const isCorrect = selectedOptionId === correctOptionId
  return { isCorrect, score: isCorrect ? 1 : 0 }
}

export function scoreMultipleChoice(
  selectedOptionIds: string[],
  correctOptionIds: string[]
): ScoreResult {
  if (selectedOptionIds.length === 0 && correctOptionIds.length > 0) {
    return { isCorrect: false, score: 0 }
  }
  const sortedSelected = [...selectedOptionIds].sort()
  const sortedCorrect = [...correctOptionIds].sort()
  const isCorrect =
    sortedSelected.length === sortedCorrect.length &&
    sortedSelected.every((id, i) => id === sortedCorrect[i])
  return { isCorrect, score: isCorrect ? 1 : 0 }
}

export function scoreFillBlank(
  userAnswer: string | undefined,
  correctAnswer: string
): ScoreResult {
  if (!userAnswer) return { isCorrect: false, score: 0 }
  const normalized = normalizeText(userAnswer)
  const correct = normalizeText(correctAnswer)
  const isCorrect = normalized === correct
  return { isCorrect, score: isCorrect ? 1 : 0 }
}

export function scoreDictation(
  userAnswer: string | undefined,
  correctAnswer: string
): DictationResult {
  if (!userAnswer) {
    const words = normalizeText(correctAnswer).split(' ')
    return {
      isCorrect: false,
      score: 0,
      accuracy: 0,
      wordResults: words.map((word) => ({ word, status: 'missing' })),
    }
  }

  const normalizedUser = normalizeText(userAnswer)
  const normalizedCorrect = normalizeText(correctAnswer)

  const userWords = normalizedUser.split(' ')
  const correctWords = normalizedCorrect.split(' ')

  // Word-level diff using simple LCS approach
  const wordResults: WordResult[] = []

  const matrix: number[][] = Array.from({ length: correctWords.length + 1 }, () =>
    new Array(userWords.length + 1).fill(0)
  )

  for (let i = 1; i <= correctWords.length; i++) {
    for (let j = 1; j <= userWords.length; j++) {
      if (correctWords[i - 1] === userWords[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1] + 1
      } else {
        matrix[i][j] = Math.max(matrix[i - 1][j], matrix[i][j - 1])
      }
    }
  }

  // Backtrack to find alignment
  let i = correctWords.length
  let j = userWords.length
  const aligned: Array<{ correct: string | null; user: string | null }> = []

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && correctWords[i - 1] === userWords[j - 1]) {
      aligned.unshift({ correct: correctWords[i - 1], user: userWords[j - 1] })
      i--
      j--
    } else if (j > 0 && (i === 0 || matrix[i][j - 1] >= matrix[i - 1][j])) {
      aligned.unshift({ correct: null, user: userWords[j - 1] })
      j--
    } else {
      aligned.unshift({ correct: correctWords[i - 1], user: null })
      i--
    }
  }

  let correctCount = 0
  for (const pair of aligned) {
    if (pair.correct !== null && pair.user !== null) {
      if (pair.correct === pair.user) {
        wordResults.push({ word: pair.correct, status: 'correct' })
        correctCount++
      } else {
        wordResults.push({ word: pair.correct, status: 'wrong' })
      }
    } else if (pair.correct !== null && pair.user === null) {
      wordResults.push({ word: pair.correct, status: 'missing' })
    } else if (pair.correct === null && pair.user !== null) {
      wordResults.push({ word: pair.user, status: 'extra' })
    }
  }

  const accuracy = correctWords.length > 0 ? correctCount / correctWords.length : 0
  const isCorrect = accuracy >= 0.9 // 90% threshold for dictation

  return {
    isCorrect,
    score: isCorrect ? 1 : 0,
    accuracy,
    wordResults,
  }
}

export function calculatePercentage(score: number, total: number): number {
  if (total === 0) return 0
  return Math.round((score / total) * 100)
}

export function isPassingScore(percentage: number, threshold = 70): boolean {
  return percentage >= threshold
}
