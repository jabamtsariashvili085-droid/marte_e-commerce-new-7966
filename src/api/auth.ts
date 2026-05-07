import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./database/schema";

// @ts-ignore — env injected by Cloudflare Workers
const getDb = (env: any) => drizzle(env.DB, { schema });

export const createAuth = (baseURL: string, env: any) =>
  betterAuth({
    database: drizzleAdapter(getDb(env), { provider: "sqlite" }),
    emailAndPassword: { enabled: true },
    secret: env.BETTER_AUTH_SECRET || "marte-dev-secret-2025",
    baseURL,
    advanced: {
      useSecureCookies: false,
      crossSubDomainCookies: { enabled: false },
      defaultCookieAttributes: {
        secure: false,
        sameSite: "lax",
        httpOnly: false,
      },
    },
    trustedOrigins: async (request: Request) => {
      const origin = request?.headers.get("origin");
      if (origin) return [origin];
      return [];
    },
  });

// For CLI schema generation
export const auth = betterAuth({
  database: {
    // @ts-ignore
    db: null,
    type: "sqlite",
  },
  emailAndPassword: { enabled: true },
  secret: "marte-dev-secret-2025",
  baseURL: "http://localhost:5178",
});
