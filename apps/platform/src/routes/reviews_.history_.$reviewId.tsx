import { createFileRoute } from "@tanstack/react-router";
import { ReviewDetailPage } from "../modules/reviews/components/review-detail";

export const Route = createFileRoute("/reviews_/history_/$reviewId")({
  component: ReviewDetailRoute,
});

function ReviewDetailRoute() {
  const { reviewId } = Route.useParams();

  return <ReviewDetailPage reviewId={reviewId} />;
}
