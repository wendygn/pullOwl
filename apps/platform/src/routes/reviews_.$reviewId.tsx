import { createFileRoute } from "@tanstack/react-router";
import { ReviewsPage } from "../modules/reviews/components/reviews-page";

export const Route = createFileRoute("/reviews_/$reviewId")({
  component: ReviewDetailPage,
});

function ReviewDetailPage() {
  const { reviewId } = Route.useParams();

  return <ReviewsPage reviewId={reviewId} />;
}
