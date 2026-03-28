import { hash } from 'crypto'
import { eq } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../../db'
import { users } from '../../db/schema'

export async function login(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/auth/login',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Autenticar usuário',
        body: z.object({
          email: z.string().email(),
          password: z.string().min(6),
        }),
        response: {
          200: z.object({
            token: z.string(),
          }),
          401: z.object({
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { email, password } = request.body

      const user = await db.query.users.findFirst({
        where: eq(users.email, email),
      })

      if (!user) {
        return reply.status(401).send({ message: 'Credenciais inválidas' })
      }

      const passwordHash = hash('sha256', password)

      if (passwordHash !== user.passwordHash) {
        return reply.status(401).send({ message: 'Credenciais inválidas' })
      }

      const token = app.jwt.sign(
        { role: user.role },
        { sub: user.id, expiresIn: '7d' },
      )

      return reply.send({ token })
    },
  )
}
