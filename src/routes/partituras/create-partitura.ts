import { eq } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import { Readable } from 'stream'
import { z } from 'zod'
import { env } from '../../config/env'
import { db } from '../../db'
import { instrumentos, partituras } from '../../db/schema'
import { drive } from '../../lib/drive'
import { verifyAdmin } from '../../middlewares/auth'

export async function createPartitura(app: FastifyInstance) {
  app.post(
    '/partituras',
    {
      onRequest: [verifyAdmin],
      schema: {
        tags: ['Partituras'],
        summary: 'Criar partitura',
        security: [{ bearerAuth: [] }],
        consumes: ['multipart/form-data'],
      },
    },
    async (request, reply) => {
      const body = request.body as any

      const nome = body.nome?.value
      const compositor = body.compositor?.value
      const instrumentoId = body.instrumentoId?.value
      const instrumentoNome = body.instrumentoNome?.value
      const file = body.file

      const bodySchema = z
        .object({
          nome: z.string().min(1),
          compositor: z.string().optional(),
          instrumentoId: z.string().uuid().optional(),
          instrumentoNome: z.string().min(1).optional(),
        })
        .refine((data) => data.instrumentoId || data.instrumentoNome, {
          message: 'Informe instrumentoId ou instrumentoNome',
        })

      const parsed = bodySchema.safeParse({
        nome,
        compositor,
        instrumentoId,
        instrumentoNome,
      })

      if (!parsed.success) {
        return reply
          .status(400)
          .send({ message: 'Dados inválidos', errors: parsed.error.flatten() })
      }

      if (!file) {
        return reply.status(400).send({ message: 'Arquivo PDF é obrigatório' })
      }

      if (file.mimetype !== 'application/pdf') {
        return reply
          .status(400)
          .send({ message: 'Apenas arquivos PDF são permitidos' })
      }

      // Resolve o instrumento
      let resolvedInstrumentoId = parsed.data.instrumentoId

      if (!resolvedInstrumentoId && parsed.data.instrumentoNome) {
        // Verifica se já existe
        const existing = await db.query.instrumentos.findFirst({
          where: eq(instrumentos.nome, parsed.data.instrumentoNome),
        })

        if (existing) {
          resolvedInstrumentoId = existing.id
        } else {
          // Cria um novo
          const [novo] = await db
            .insert(instrumentos)
            .values({ nome: parsed.data.instrumentoNome })
            .returning()
          resolvedInstrumentoId = novo.id
        }
      }

      const buffer = await file.toBuffer()
      const stream = Readable.from(buffer)

      const driveResponse = await drive.files.create({
        requestBody: {
          name: `${parsed.data.nome}.pdf`,
          parents: [env.GOOGLE_DRIVE_FOLDER_ID],
        },
        media: {
          mimeType: 'application/pdf',
          body: stream,
        },
        fields: 'id',
      })

      const driveFileId = driveResponse.data.id!

      const [partitura] = await db
        .insert(partituras)
        .values({
          nome: parsed.data.nome,
          compositor: parsed.data.compositor,
          instrumentoId: resolvedInstrumentoId!,
          driveFileId,
        })
        .returning()

      return reply.status(201).send(partitura)
    },
  )
}
