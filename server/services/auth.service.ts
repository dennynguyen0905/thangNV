import bcrypt from 'bcryptjs'
import { userRepository } from '../repositories/user.repository'
import { setSession, clearSession, SessionPayload } from '@/lib/auth'
import { registerSchema, loginSchema } from '@/lib/validators'
import { z } from 'zod'

export const authService = {
  async register(input: z.infer<typeof registerSchema>) {
    const existing = await userRepository.findByEmail(input.email)
    if (existing) {
      throw new Error('Email already in use')
    }

    const passwordHash = await bcrypt.hash(input.password, 12)
    const user = await userRepository.create({
      email: input.email,
      name: input.name,
      passwordHash,
    })

    const session: SessionPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      isPremium: user.isPremium,
    }

    await setSession(session)
    return { id: user.id, email: user.email, name: user.name, role: user.role }
  },

  async login(input: z.infer<typeof loginSchema>) {
    const user = await userRepository.findByEmail(input.email)
    if (!user) {
      throw new Error('Invalid email or password')
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash)
    if (!valid) {
      throw new Error('Invalid email or password')
    }

    const session: SessionPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      isPremium: user.isPremium,
    }

    await setSession(session)
    return { id: user.id, email: user.email, name: user.name, role: user.role, isPremium: user.isPremium }
  },

  async logout() {
    await clearSession()
  },
}
