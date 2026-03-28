import { eq } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../../db'
import { partituras } from '../../db/schema'
import { deliverPdf } from '../../lib/pdf-delivery'
import { verifyJwt } from '../../middlewares/auth'

export async function getPartituraPdf(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/partituras/:id/pdf',
    {
      onRequest: [verifyJwt],
      schema: {
        params: z.object({
          id: z.string().uuid(),
        }),
      },
    },
    async (request, reply) => {
      const { id } = request.params

      const partitura = await db.query.partituras.findFirst({
        where: eq(partituras.id, id),
      })

      if (!partitura) {
        return reply.status(404).send({ message: 'Partitura não encontrada' })
      }

      return deliverPdf(partitura.driveFileId, reply)
    },
  )
}
