import { eq } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../../db'
import { partituras } from '../../db/schema'
import { drive } from '../../lib/drive'
import { verifyAdmin } from '../../middlewares/auth'

export async function deletePartitura(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().delete(
    '/partituras/:id',
    {
      onRequest: [verifyAdmin],
      schema: {
        tags: ['Partituras'],
        summary: 'Deletar partitura',
        security: [{ bearerAuth: [] }],
        params: z.object({
          id: z.string().uuid(),
        }),
        response: {
          204: z.null(),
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
      })

      if (!partitura) {
        return reply.status(404).send({ message: 'Partitura não encontrada' })
      }

      await drive.files.delete({ fileId: partitura.driveFileId })
      await db.delete(partituras).where(eq(partituras.id, id))

      return reply.status(204).send()
    },
  )
}
