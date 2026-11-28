CREATE TABLE `bulk_enquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`business` text NOT NULL,
	`contact` text NOT NULL,
	`phone` text NOT NULL,
	`email` text NOT NULL,
	`buyer_type` text NOT NULL,
	`gstin` text,
	`pan` text,
	`city` text NOT NULL,
	`state` text NOT NULL,
	`pin` text NOT NULL,
	`lines` text NOT NULL,
	`needed_by` text,
	`notes` text,
	`status` text DEFAULT 'new' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `superhero_stories` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`name` text NOT NULL,
	`city` text,
	`slug` text NOT NULL,
	`weeks` integer NOT NULL,
	`story` text NOT NULL,
	`photos` text DEFAULT '[]' NOT NULL,
	`phone` text NOT NULL,
	`blur_face` integer DEFAULT false NOT NULL,
	`consents` text NOT NULL,
	`flags` text DEFAULT '[]' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`reward_code` text,
	`created_at` text NOT NULL,
	`reviewed_at` text
);
--> statement-breakpoint
ALTER TABLE `subscriptions` ADD `whatsapp_alerts` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `subscriptions` ADD `mandate` text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `subscriptions` ADD `reminded_for` text;