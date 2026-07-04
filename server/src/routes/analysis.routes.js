import { Router } from 'express'
import multer from 'multer'
import pdfParse from 'pdf-parse/lib/pdf-parse.js'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { optionalAuth, requireAuth } from '../middleware/auth.js'
import { analyzeWithGemini } from '../services/gemini.service.js'
import { sendAnalysisEmail } from '../services/mail.service.js'

export const analysisRouter = Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
})

const analysisSchema = z.object({
  targetRole: z.string().min(2),
  resumeText: z.string().optional().default(''),
  jobDescription: z.string().min(40),
})

analysisRouter.post('/', optionalAuth, upload.single('resume'), async (req, res, next) => {
  try {
    const data = analysisSchema.parse(req.body)
    let extractedText = data.resumeText

    if (req.file?.mimetype === 'application/pdf') {
      const parsedPdf = await pdfParse(req.file.buffer)
      extractedText = `${extractedText}\n${parsedPdf.text}`.trim()
    } else if (req.file?.buffer) {
      extractedText = `${extractedText}\n${req.file.buffer.toString('utf8')}`.trim()
    }

    if (extractedText.length < 80) {
      return res.status(400).json({ message: 'Resume content is too short to analyze' })
    }

    const analysis = await analyzeWithGemini({
      targetRole: data.targetRole,
      resumeText: extractedText,
      jobDescription: data.jobDescription,
    })

    if (req.user?.id) {
      const saved = await prisma.analysis.create({
        data: {
          userId: req.user.id,
          targetRole: data.targetRole,
          resumeText: extractedText,
          jobDescription: data.jobDescription,
          overallScore: analysis.overall,
          result: analysis,
        },
      })
      analysis.id = saved.id

      const user = await prisma.user.findUnique({ where: { id: req.user.id } })
      await sendAnalysisEmail({ to: user?.email, targetRole: data.targetRole, overall: analysis.overall })
    }

    res.json({ analysis })
  } catch (error) {
    next(error)
  }
})

analysisRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const items = await prisma.analysis.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        targetRole: true,
        overallScore: true,
        createdAt: true,
      },
    })

    res.json({ items })
  } catch (error) {
    next(error)
  }
})
