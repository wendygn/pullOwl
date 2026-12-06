import type { Context } from "hono";
import { auth } from "./service.js";

export async function getSessionUser(context: Context) {
  const session = await auth.api.getSession({ headers: context.req.raw.headers });

  return session?.user ?? null;
}
