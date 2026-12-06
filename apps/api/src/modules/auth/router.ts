import { Hono } from "hono";
import { auth } from "./service.js";

export const authRouter = new Hono();

authRouter.on(["GET", "POST"], "/*", (c) => auth.handler(c.req.raw));
