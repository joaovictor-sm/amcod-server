import type { FastifyReply } from 'fastify'
import { env } from '../config/env'
import { drive } from './drive'

export async function deliverPdf(
  driveFileId: string,
  reply: FastifyReply,
): Promise<void> {
  const strategy = env.PDF_DELIVERY_STRATEGY

  if (strategy === 'proxy') {
    return proxyPdf(driveFileId, reply)
  }

  return temporaryLinkPdf(driveFileId, reply)
}

async function proxyPdf(
  driveFileId: string,
  reply: FastifyReply,
): Promise<void> {
  const response = await drive.files.get(
    { fileId: driveFileId, alt: 'media' },
    { responseType: 'stream' },
  )

  reply.header('Content-Type', 'application/pdf')
  reply.header('Content-Disposition', 'inline')

  return reply.send(response.data)
}

async function temporaryLinkPdf(
  driveFileId: string,
  reply: FastifyReply,
): Promise<void> {
  await drive.permissions.create({
    fileId: driveFileId,
    requestBody: {
      role: 'reader',
      type: 'anyone',
    },
  })

  const file = await drive.files.get({
    fileId: driveFileId,
    fields: 'webContentLink',
  })

  return reply.send({ url: file.data.webContentLink })
}
