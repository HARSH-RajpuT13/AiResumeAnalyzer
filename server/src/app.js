import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import pinoHttp from 'pino-http'
import { analysisRouter } from './routes/analysis.routes.js'
import { authRouter } from './routes/auth.routes.js'
import { logger } from './lib/logger.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json({ limit: '2mb' }))
app.use(pinoHttp({ logger }))
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 40,
    standardHeaders: true,
    legacyHeaders: false,
  }),
)

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'resumeiq-api' })
})

app.use('/api/auth', authRouter)
app.use('/api/analysis', analysisRouter)

app.use((error, _req, res, _next) => {
  logger.error(error)
  res.status(error.status || 500).json({
    message: error.message || 'Unexpected server error',
  })
})

export default app
