import { GoogleGenerativeAI } from '@google/generative-ai'
import { scoreResume } from './scoring.service.js'

export async function analyzeWithGemini(payload) {
  const fallback = scoreResume(payload)

  if (!process.env.GEMINI_API_KEY) {
    return { ...fallback, provider: 'local-scoring' }
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' })

  const prompt = `
Return strict JSON only. Analyze this resume for the target role and job description.
Use this shape:
{"overall":number,"metrics":[{"label":"Keywords","value":number},{"label":"Structure","value":number},{"label":"Impact","value":number},{"label":"ATS","value":number}],"matchedKeywords":[],"missingKeywords":[],"strengths":[],"improvements":[],"rewrites":[]}

Target role: ${payload.targetRole}
Job description: ${payload.jobDescription}
Resume: ${payload.resumeText}
`

  try {
    const result = await model.generateContent(prompt)
    const raw = result.response.text().replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(raw)
    return {
      ...fallback,
      ...parsed,
      provider: 'gemini',
    }
  } catch {
    return { ...fallback, provider: 'local-scoring' }
  }
}
