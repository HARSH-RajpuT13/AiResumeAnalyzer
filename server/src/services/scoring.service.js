const actionVerbs = [
  'achieved',
  'built',
  'created',
  'delivered',
  'designed',
  'developed',
  'improved',
  'increased',
  'launched',
  'led',
  'optimized',
  'reduced',
  'shipped',
  'streamlined',
]

const stopWords = new Set([
  'about',
  'after',
  'also',
  'and',
  'are',
  'build',
  'for',
  'from',
  'has',
  'have',
  'hire',
  'hiring',
  'into',
  'our',
  'role',
  'that',
  'the',
  'this',
  'to',
  'with',
  'work',
  'you',
])

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 2 && !stopWords.has(word))
}

function uniqueKeywords(text) {
  return [...new Set(tokenize(text))].slice(0, 100)
}

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

export function scoreResume({ resumeText, jobDescription, targetRole }) {
  const resumeLower = resumeText.toLowerCase()
  const jobKeywords = uniqueKeywords(`${targetRole} ${jobDescription}`)
  const resumeKeywords = new Set(uniqueKeywords(resumeText))
  const matchedKeywords = jobKeywords.filter((keyword) => resumeKeywords.has(keyword))
  const missingKeywords = jobKeywords.filter((keyword) => !resumeKeywords.has(keyword)).slice(0, 12)
  const keywordScore = jobKeywords.length ? (matchedKeywords.length / jobKeywords.length) * 100 : 60

  const sections = ['summary', 'experience', 'projects', 'skills', 'education']
  const foundSections = sections.filter((section) => resumeLower.includes(section))
  const sectionScore = (foundSections.length / sections.length) * 100
  const bullets = resumeText.split('\n').filter((line) => line.trim().startsWith('-'))
  const metrics = resumeText.match(/\b\d+[%+kK]?\b/g) || []
  const quantifiedScore = Math.min(100, metrics.length * 18 + bullets.length * 4)
  const verbHits = actionVerbs.filter((verb) => resumeLower.includes(verb))
  const atsScore = resumeLower.includes('table') || resumeLower.includes('image') ? 68 : 86
  const overall = clamp(keywordScore * 0.42 + sectionScore * 0.18 + quantifiedScore * 0.18 + atsScore * 0.12 + verbHits.length * 3)

  return {
    overall,
    metrics: [
      { label: 'Keywords', value: clamp(keywordScore) },
      { label: 'Structure', value: clamp(sectionScore) },
      { label: 'Impact', value: clamp(quantifiedScore) },
      { label: 'ATS', value: clamp(atsScore) },
    ],
    matchedKeywords: matchedKeywords.slice(0, 16),
    missingKeywords,
    strengths: [
      matchedKeywords.length ? `Matches role language such as ${matchedKeywords.slice(0, 5).join(', ')}.` : 'Readable foundation with room for role-specific language.',
      foundSections.length >= 4 ? 'Includes most recruiter-scanned resume sections.' : `Includes ${foundSections.length} of 5 core sections.`,
      metrics.length ? `Uses measurable evidence like ${metrics.slice(0, 4).join(', ')}.` : 'Can be strengthened with quantified results.',
    ],
    improvements: [
      missingKeywords.length ? `Add these keywords naturally where truthful: ${missingKeywords.slice(0, 8).join(', ')}.` : 'Keep the current keyword coverage concise.',
      metrics.length < 4 ? 'Add more numbers for scale, speed, revenue, quality, users, or time saved.' : 'Move your strongest measurable wins near the top.',
      verbHits.length < 6 ? 'Start more bullets with strong verbs like built, optimized, led, shipped, or reduced.' : 'Keep bullets focused on action, context, and outcome.',
    ],
    rewrites: [
      `Built ${targetRole || 'role'}-aligned work using ${matchedKeywords.slice(0, 3).join(', ') || 'relevant tools'} to improve measurable outcomes.`,
      'Optimized a priority workflow by identifying bottlenecks, shipping improvements, and tracking user-facing impact.',
      'Collaborated with product and engineering partners to deliver reliable features from discovery through launch.',
    ],
  }
}
