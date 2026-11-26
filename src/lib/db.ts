import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

const globalDatabase = globalThis as typeof globalThis & { hospitalDatabase?: PrismaClient }

// Reuse the PostgreSQL connection pool when Next.js reloads files in development.
export const db = globalDatabase.hospitalDatabase ?? new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 }),
})

if (process.env.NODE_ENV !== 'production') globalDatabase.hospitalDatabase = db
