import { createFileRoute } from "@tanstack/react-router";
import { ReviewsPage } from "../modules/reviews/components/reviews-page";

export const Route = createFileRoute("/reviews")({
  component: ReviewsPage,
});
