import { and, eq, ilike } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../../db'
import { partituras } from '../../db/schema'
import { verifyJwt } from '../../middlewares/auth'

export async function getPartituras(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/partituras',
    {
      onRequest: [verifyJwt],
      schema: {
        tags: ['Partituras'],
        summary: 'Listar partituras',
        security: [{ bearerAuth: [] }],
        querystring: z.object({
          nome: z.string().optional(),
          instrumentoId: z.string().uuid().optional(),
        }),
        response: {
          200: z.array(
            z.object({
              id: z.string().uuid(),
              nome: z.string(),
              compositor: z.string().nullable(),
              instrumentoId: z.string().uuid(),
              driveFileId: z.string(),
              createdAt: z.date(),
              instrumento: z.object({
                id: z.string().uuid(),
                nome: z.string(),
              }),
            }),
          ),
        },
      },
    },
    async (request, reply) => {
      const { nome, instrumentoId } = request.query

      const filters = []

      if (nome) filters.push(ilike(partituras.nome, `%${nome}%`))
      if (instrumentoId)
        filters.push(eq(partituras.instrumentoId, instrumentoId))

      const result = await db.query.partituras.findMany({
        where: filters.length > 0 ? and(...filters) : undefined,
        with: { instrumento: true },
      })

      return reply.send(result)
    },
  )
}
