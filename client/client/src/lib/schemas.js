import { z } from 'zod'

export const analysisFormSchema = z.object({
  targetRole: z.string().min(2, 'Enter the target role'),
  resumeText: z.string().min(80, 'Paste more resume content or upload a PDF'),
  jobDescription: z.string().min(40, 'Paste the job description'),
})

export const authSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email(),
  password: z.string().min(6),
})
