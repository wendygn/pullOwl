import { createFileRoute } from "@tanstack/react-router";
import { ReviewHistoryPage } from "../modules/reviews/components/review-history";

export const Route = createFileRoute("/reviews_/history")({
  component: ReviewHistoryPage,
});
