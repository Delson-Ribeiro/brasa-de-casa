import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user, account }) {
      if (account.provider === 'google') {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ token: account.id_token }),
          });
          const data = await res.json();
          if (data.success) {
            user.backendToken = data.token;
            user.role         = data.user.role;
            user.dbId         = data.user.id;
          }
        } catch (e) {
          console.error('Erro ao autenticar no backend:', e.message);
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.backendToken = user.backendToken;
        token.role         = user.role;
        token.dbId         = user.dbId;
      }
      return token;
    },
    async session({ session, token }) {
      session.backendToken   = token.backendToken;
      session.user.role      = token.role;
      session.user.dbId      = token.dbId;
      return session;
    },
  },
  pages: { signIn: '/login' },
});

export { handler as GET, handler as POST };
