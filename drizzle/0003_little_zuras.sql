ALTER TABLE "products" ALTER COLUMN "is_active" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "is_active" SET DEFAULT 1;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "is_pre_order" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "is_pre_order" SET DEFAULT 1;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "is_featured" integer DEFAULT 1 NOT NULL;