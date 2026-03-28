import { relations } from 'drizzle-orm'
import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const roleEnum = pgEnum('role', ['admin', 'user'])

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: roleEnum('role').default('user').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const instrumentos = pgTable('instrumentos', {
  id: uuid('id').primaryKey().defaultRandom(),
  nome: text('nome').notNull().unique(),
})

export const partituras = pgTable('partituras', {
  id: uuid('id').primaryKey().defaultRandom(),
  nome: text('nome').notNull(),
  compositor: text('compositor'),
  instrumentoId: uuid('instrumento_id')
    .notNull()
    .references(() => instrumentos.id),
  driveFileId: text('drive_file_id').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const instrumentosRelations = relations(instrumentos, ({ many }) => ({
  partituras: many(partituras),
}))

export const partiturасRelations = relations(partituras, ({ one }) => ({
  instrumento: one(instrumentos, {
    fields: [partituras.instrumentoId],
    references: [instrumentos.id],
  }),
}))
