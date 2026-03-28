import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../../db'
import { verifyJwt } from '../../middlewares/auth'

export async function getInstrumentos(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/instrumentos',
    {
      onRequest: [verifyJwt],
      schema: {
        tags: ['Instrumentos'],
        summary: 'Listar instrumentos',
        security: [{ bearerAuth: [] }],
        response: {
          200: z.array(
            z.object({
              id: z.string().uuid(),
              nome: z.string(),
            }),
          ),
        },
      },
    },
    async (request, reply) => {
      const result = await db.query.instrumentos.findMany({
        orderBy: (instrumentos, { asc }) => asc(instrumentos.nome),
      })

      return reply.send(result)
    },
  )
}
