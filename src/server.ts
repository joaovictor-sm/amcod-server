import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import multipart from '@fastify/multipart'
import rateLimit from '@fastify/rate-limit'
import swagger from '@fastify/swagger'
import scalarReference from '@scalar/fastify-api-reference'
import fastify from 'fastify'
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { env } from './config/env'
import { login } from './routes/auth/login'
import { register } from './routes/auth/register'
import { createInstrumento } from './routes/instrumentos/create-instrumento'
import { getInstrumentos } from './routes/instrumentos/get-instrumentos'
import { createPartitura } from './routes/partituras/create-partitura'
import { deletePartitura } from './routes/partituras/delete-partitura'
import { getPartituraById } from './routes/partituras/get-partitura-by-id'
import { getPartituraPdf } from './routes/partituras/get-partitura-pdf'
import { getPartituras } from './routes/partituras/get-partituras'

import { seed } from './routes/seed'

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { role: 'admin' | 'user' }
    user: { sub: string; role: 'admin' | 'user' }
  }
}

const app = fastify({ logger: true })

// Type provider
app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

// Plugins
app.register(cors, {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
})
app.register(jwt, { secret: env.JWT_SECRET })
app.register(multipart, {
  limits: { fileSize: 10 * 1024 * 1024 },
  attachFieldsToBody: true,
})
app.register(rateLimit, { max: 100, timeWindow: '1 minute' })

app.register(swagger, {
  openapi: {
    info: {
      title: 'Amcod API',
      description: 'API da galeria de partituras',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
})

app.register(scalarReference, {
  routePrefix: '/docs',
  configuration: {
    theme: 'bluePlanet',
  },
})

// Rotas
app.register(seed)

app.register(login)
app.register(register)

app.register(createInstrumento)
app.register(getInstrumentos)

app.register(createPartitura)
app.register(getPartituras)
app.register(getPartituraById)
app.register(deletePartitura)
app.register(getPartituraPdf)

app.listen({ port: env.PORT, host: '0.0.0.0' }).then(() => {
  console.log(`🚀 HTTP server running on http://localhost:${env.PORT}`)
})
