import { Metadata } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const SITE_NAME = 'LinguaLearn'
const SITE_DESCRIPTION = 'Master languages through structured lessons, quizzes, and practice.'

interface SeoConfig {
  title?: string
  description?: string
  keywords?: string[]
  image?: string
  noIndex?: boolean
  canonicalPath?: string
}

export function generateMetadata(config: SeoConfig = {}): Metadata {
  const {
    title,
    description = SITE_DESCRIPTION,
    keywords = [],
    image,
    noIndex = false,
    canonicalPath,
  } = config

  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Learn Languages Online`
  const canonical = canonicalPath ? `${SITE_URL}${canonicalPath}` : undefined

  return {
    title: fullTitle,
    description,
    keywords: ['language learning', 'online courses', ...keywords].join(', '),
    authors: [{ name: SITE_NAME }],
    robots: noIndex ? 'noindex, nofollow' : 'index, follow',
    metadataBase: new URL(SITE_URL),
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title: fullTitle,
      description,
      url: canonical || SITE_URL,
      siteName: SITE_NAME,
      images: image ? [{ url: image }] : [],
      type: 'website',
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: image ? [image] : [],
    },
  }
}

export function generateLessonJsonLd(lesson: {
  title: string
  description?: string | null
  language: string
  level: string
  skill: string
  slug: string
  estimatedMinutes?: number | null
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: lesson.title,
    description: lesson.description || undefined,
    provider: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    inLanguage: lesson.language,
    educationalLevel: lesson.level,
    about: {
      '@type': 'Thing',
      name: lesson.skill,
    },
    url: `${SITE_URL}/${lesson.slug}`,
    timeRequired: lesson.estimatedMinutes ? `PT${lesson.estimatedMinutes}M` : undefined,
  }
}

export { SITE_NAME, SITE_URL }
