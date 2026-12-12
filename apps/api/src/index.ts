import { serve } from "@hono/node-server";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";
import { authRouter } from "./modules/auth/router.js";
import { reviewsRouter } from "./modules/reviews/router.js";

const app = new Hono();

app.use(
  "/api/*",
  cors({
    origin: process.env.WEB_URL ?? "http://localhost:5173",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);
app.route("/api/auth", authRouter);
app.route("/api/reviews", reviewsRouter);

app.get("/", (c) => c.json({ message: "Hello from Hono" }));

app.post("/echo", zValidator("json", z.object({ message: z.string() })), (c) =>
  c.json(c.req.valid("json")),
);

const port = Number(process.env.PORT ?? 3000);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`API running at http://localhost:${info.port}`);
});
