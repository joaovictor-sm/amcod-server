import { eq } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../../db'
import { partituras } from '../../db/schema'
import { verifyJwt } from '../../middlewares/auth'

export async function getPartituraById(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/partituras/:id',
    {
      onRequest: [verifyJwt],
      schema: {
        tags: ['Partituras'],
        summary: 'Buscar partitura por ID',
        security: [{ bearerAuth: [] }],
        params: z.object({
          id: z.string().uuid(),
        }),
        response: {
          200: z.object({
            id: z.string().uuid(),
            nome: z.string(),
            compositor: z.string().nullable(),
            instrumentoId: z.string().uuid(),
            driveFileId: z.string(),
            createdAt: z.date(),
          }),
          404: z.object({
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params

      const partitura = await db.query.partituras.findFirst({
        where: eq(partituras.id, id),
        with: { instrumento: true },
      })

      if (!partitura) {
        return reply.status(404).send({ message: 'Partitura não encontrada' })
      }

      return reply.send(partitura)
    },
  )
}
