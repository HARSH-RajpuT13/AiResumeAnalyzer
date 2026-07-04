import bcrypt from 'bcryptjs'
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'

export const authRouter = Router()

const authSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email(),
  password: z.string().min(6),
})

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET || 'local-development-secret',
    { expiresIn: '7d' },
  )
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const data = authSchema.parse(req.body)
    const passwordHash = await bcrypt.hash(data.password, 10)
    const user = await prisma.user.create({
      data: {
        name: data.name || data.email.split('@')[0],
        email: data.email,
        passwordHash,
      },
    })

    res.status(201).json({ token: signToken(user), user: { id: user.id, email: user.email, name: user.name } })
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Email already registered' })
    }
    return next(error)
  }
})

authRouter.post('/login', async (req, res, next) => {
  try {
    const data = authSchema.omit({ name: true }).parse(req.body)
    const user = await prisma.user.findUnique({ where: { email: data.email } })

    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    return res.json({ token: signToken(user), user: { id: user.id, email: user.email, name: user.name } })
  } catch (error) {
    return next(error)
  }
})
