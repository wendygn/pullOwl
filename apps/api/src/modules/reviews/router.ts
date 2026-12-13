import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { getSessionUser } from "../auth/session.js";
import {
  cancelReview,
  createReview,
  deleteReviews,
  getReview,
  listReviews,
  reReview,
} from "./service.js";
import {
  createReviewSchema,
  deleteReviewsSchema,
  listReviewsSchema,
  reviewIdSchema,
} from "./schema.js";

export const reviewsRouter = new Hono();

reviewsRouter.post("/", zValidator("json", createReviewSchema), async (c) => {
  const user = await getSessionUser(c);

  if (!user) {
    return c.json({ error: "Sign in to review a pull request." }, 401);
  }

  try {
    const review = await createReview({ userId: user.id, prUrl: c.req.valid("json").prUrl });

    return c.json(review, 201);
  } catch (error) {
    return c.json({ error: error instanceof Error ? error.message : String(error) }, 500);
  }
});

reviewsRouter.get("/", zValidator("query", listReviewsSchema), async (c) => {
  const user = await getSessionUser(c);

  if (!user) {
    return c.json({ error: "Sign in to see your reviews." }, 401);
  }

  const { limit, before, beforeId } = c.req.valid("query");
  const cursor = before && beforeId ? { createdAt: before, id: beforeId } : null;

  return c.json(await listReviews(user.id, { limit, cursor }));
});

reviewsRouter.delete("/", zValidator("json", deleteReviewsSchema), async (c) => {
  const user = await getSessionUser(c);

  if (!user) {
    return c.json({ error: "Sign in to delete reviews." }, 401);
  }

  return c.json({ deleted: await deleteReviews(user.id, c.req.valid("json").ids) });
});

reviewsRouter.get("/:id", zValidator("param", reviewIdSchema), async (c) => {
  const user = await getSessionUser(c);

  if (!user) {
    return c.json({ error: "Sign in to see this review." }, 401);
  }

  const review = await getReview(user.id, c.req.valid("param").id);

  if (!review) {
    return c.json({ error: "Review not found." }, 404);
  }

  return c.json(review);
});

reviewsRouter.post("/:id/re-review", zValidator("param", reviewIdSchema), async (c) => {
  const user = await getSessionUser(c);

  if (!user) {
    return c.json({ error: "Sign in to re-review this pull request." }, 401);
  }

  try {
    const result = await reReview(user.id, c.req.valid("param").id);

    if (!result) {
      return c.json({ error: "Review not found." }, 404);
    }

    if ("error" in result) {
      return c.json({ error: result.error }, 409);
    }

    return result.created ? c.json(result, 201) : c.json(result, 200);
  } catch (error) {
    return c.json({ error: error instanceof Error ? error.message : String(error) }, 500);
  }
});

reviewsRouter.post("/:id/cancel", zValidator("param", reviewIdSchema), async (c) => {
  const user = await getSessionUser(c);

  if (!user) {
    return c.json({ error: "Sign in to cancel this review." }, 401);
  }

  const review = await cancelReview(user.id, c.req.valid("param").id);

  if (!review) {
    return c.json({ error: "Review not found." }, 404);
  }

  return c.json(review);
});
