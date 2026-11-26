import { getServerSession, type NextAuthOptions } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import { z } from 'zod'
import { db } from './db'

const credentialsSchema = z.object({
  email: z.email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(1).refine((value) => Buffer.byteLength(value) <= 72),
})

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: '/login' },
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  providers: [
    Credentials({
      credentials: { email: { type: 'email' }, password: { type: 'password' } },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials)
        if (!parsed.success) return null
        try {
          const { email, password } = parsed.data
          const user = await db.user.findUnique({ where: { email } })
          if (!user || !(await compare(password, user.passwordHash))) return null
          return { id: user.id, name: user.name, email: user.email, role: user.role }
        } catch {
          console.error('Unable to check staff credentials.')
          throw new Error('Sign-in is temporarily unavailable.')
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = user.role
      return token
    },
    session({ session, token }) {
      session.user.id = token.sub!
      session.user.role = token.role!
      return session
    },
  },
}

export function getSession() {
  return getServerSession(authOptions)
}
