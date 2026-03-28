import { hash } from 'crypto'
import { eq } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../../db'
import { users } from '../../db/schema'

export async function register(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/auth/register',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Cadastrar novo usuário',
        body: z.object({
          name: z.string().min(1),
          email: z.string().email(),
          password: z.string().min(6),
        }),
        response: {
          201: z.null(),
          409: z.object({
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { name, email, password } = request.body

      const userAlreadyExists = await db.query.users.findFirst({
        where: eq(users.email, email),
      })

      if (userAlreadyExists) {
        return reply.status(409).send({ message: 'E-mail já cadastrado' })
      }

      const passwordHash = hash('sha256', password)

      await db.insert(users).values({ name, email, passwordHash })

      return reply.status(201).send()
    },
  )
}
