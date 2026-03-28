import type { FastifyReply, FastifyRequest } from 'fastify'
import { env } from '../config/env'

export async function verifyJwt(request: FastifyRequest, reply: FastifyReply) {
  if (!env.AUTH_REQUIRED) return

  try {
    await request.jwtVerify()
  } catch {
    return reply.status(401).send({ message: 'Não autorizado' })
  }
}

export async function verifyAdmin(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (!env.AUTH_REQUIRED) return

  try {
    await request.jwtVerify()

    if (request.user.role !== 'admin') {
      return reply.status(403).send({ message: 'Acesso negado' })
    }
  } catch {
    return reply.status(401).send({ message: 'Não autorizado' })
  }
}
