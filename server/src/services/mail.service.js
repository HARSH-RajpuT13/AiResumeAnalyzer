import nodemailer from 'nodemailer'
import { logger } from '../lib/logger.js'

export async function sendAnalysisEmail({ to, targetRole, overall }) {
  if (!process.env.SMTP_HOST || !to) return

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        }
      : undefined,
  })

  await transporter.sendMail({
    from: process.env.MAIL_FROM || 'ResumeIQ <resumeiq@local.test>',
    to,
    subject: `ResumeIQ analysis for ${targetRole}`,
    text: `Your latest resume score is ${overall}/100 for ${targetRole}.`,
  })

  logger.info({ to }, 'analysis email sent')
}
