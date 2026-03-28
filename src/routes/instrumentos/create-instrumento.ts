import { eq } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../../db'
import { instrumentos } from '../../db/schema'
import { verifyAdmin } from '../../middlewares/auth'

export async function createInstrumento(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/instrumentos',
    {
      onRequest: [verifyAdmin],
      schema: {
        tags: ['Instrumentos'],
        summary: 'Criar instrumento',
        security: [{ bearerAuth: [] }],
        body: z.object({
          nome: z.string().min(1),
        }),
        response: {
          201: z.object({
            id: z.string().uuid(),
            nome: z.string(),
          }),
          409: z.object({
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { nome } = request.body

      const already = await db.query.instrumentos.findFirst({
        where: eq(instrumentos.nome, nome),
      })

      if (already) {
        return reply.status(409).send({ message: 'Instrumento já cadastrado' })
      }

      const [instrumento] = await db
        .insert(instrumentos)
        .values({ nome })
        .returning()

      return reply.status(201).send(instrumento)
    },
  )
}
