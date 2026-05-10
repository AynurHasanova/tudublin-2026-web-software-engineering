export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isManager = auth?.user?.role === "manager";
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
      const isOnManager = nextUrl.pathname.startsWith("/manager");
      const isOnAuthPage =
        nextUrl.pathname.startsWith("/login") ||
        nextUrl.pathname.startsWith("/register");

      if (isOnManager) {
        return isLoggedIn && isManager;
      }

      if (isOnDashboard) {
        return isLoggedIn;
      }

      if (isOnAuthPage && isLoggedIn) {
        const redirectPath = isManager ? "/manager" : "/dashboard";
        return Response.redirect(new URL(redirectPath, nextUrl));
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.name = user.name;
        token.email = user.email;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id || token.sub;
        session.user.role = token.role;
        session.user.name = token.name;
        session.user.email = token.email;
      }

      return session;
    },
  },
  providers: [],
};
