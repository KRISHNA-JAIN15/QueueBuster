import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { compare, hash } from 'bcryptjs';
import { getUserByEmail, createUser, getBusinessByOwnerId } from '@/lib/queue-db';

declare module 'next-auth' {
  interface User {
    id: string;
    email: string;
    name: string;
    businessName: string;
    queueCode?: string;
  }
  
  interface Session {
    user: User;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    businessName: string;
    queueCode?: string;
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        name: { label: 'Name', type: 'text' },
        businessName: { label: 'Business Name', type: 'text' },
        isRegister: { label: 'Is Register', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required');
        }

        const isRegister = credentials.isRegister === 'true';

        if (isRegister) {
          // Registration
          if (!credentials.name || !credentials.businessName) {
            throw new Error('Name and business name are required for registration');
          }

          const existingUser = await getUserByEmail(credentials.email);
          if (existingUser) {
            throw new Error('Email already exists');
          }

          const hashedPassword = await hash(credentials.password, 12);
          const user = await createUser(
            credentials.email,
            hashedPassword,
            credentials.name,
            credentials.businessName
          );

          const business = await getBusinessByOwnerId(user.id);

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            businessName: user.businessName,
            queueCode: business?.queueCode,
          };
        } else {
          // Login
          const user = await getUserByEmail(credentials.email);
          if (!user || !user.password) {
            throw new Error('Invalid credentials');
          }

          const isValid = await compare(credentials.password, user.password);
          if (!isValid) {
            throw new Error('Invalid credentials');
          }

          const business = await getBusinessByOwnerId(user.id);

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            businessName: user.businessName,
            queueCode: business?.queueCode,
          };
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.businessName = user.businessName;
        token.queueCode = user.queueCode;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.businessName = token.businessName;
        session.user.queueCode = token.queueCode;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET || 'your-super-secret-key-change-in-production',
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
