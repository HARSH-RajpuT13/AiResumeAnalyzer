import 'dotenv/config'
import app from './src/app.js'
import { logger } from './src/lib/logger.js'

const port = process.env.PORT || 3000

app.listen(port, () => {
  logger.info(`API server running at http://localhost:${port}`)
})
