ALTER TABLE "reviews" ADD COLUMN "previous_review_id" uuid;--> statement-breakpoint
ALTER TABLE "reviews" ADD COLUMN "finding_verifications" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_previous_review_id_reviews_id_fk" FOREIGN KEY ("previous_review_id") REFERENCES "public"."reviews"("id") ON DELETE set null ON UPDATE no action;