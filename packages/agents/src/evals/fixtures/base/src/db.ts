import postgres from "postgres";

const client = postgres(process.env.DATABASE_URL ?? "postgresql://localhost/pullowl");

export type Review = {
  id: string;
  userId: string;
  verdict: "approve" | "needs_changes";
};

export async function findReview(reviewId: string) {
  const [review] = await client<Review[]>`
    select id, user_id as "userId", verdict
    from reviews
    where id = ${reviewId}
  `;

  return review ?? null;
}

export async function findReviewForUser(reviewId: string, userId: string) {
  const [review] = await client<Review[]>`
    select id, user_id as "userId", verdict
    from reviews
    where id = ${reviewId} and user_id = ${userId}
  `;

  return review ?? null;
}

export async function listReviewsForUser(userId: string) {
  return client<Review[]>`
    select id, user_id as "userId", verdict
    from reviews
    where user_id = ${userId}
    order by created_at desc
  `;
}
