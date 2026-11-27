CREATE TABLE `addresses` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`line1` text NOT NULL,
	`city` text NOT NULL,
	`state` text NOT NULL,
	`pin` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `campaigns` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`channel` text NOT NULL,
	`creator_id` text,
	`slug` text,
	`spend` integer NOT NULL,
	`started_at` text NOT NULL,
	`demo` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE `consents` (
	`user_id` text PRIMARY KEY NOT NULL,
	`personalisation` integer DEFAULT false NOT NULL,
	`analytics` integer DEFAULT true NOT NULL,
	`marketing` integer DEFAULT false NOT NULL,
	`whatsapp` integer DEFAULT false NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `coupons` (
	`code` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`rate` real DEFAULT 0 NOT NULL,
	`flat` integer DEFAULT 0 NOT NULL,
	`min_order` integer DEFAULT 0 NOT NULL,
	`status` text NOT NULL,
	`firewall` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `creators` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`handle` text NOT NULL,
	`code` text NOT NULL,
	`commission` real DEFAULT 0.12 NOT NULL,
	`demo` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `creators_code_unique` ON `creators` (`code`);--> statement-breakpoint
CREATE TABLE `events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text,
	`session_id` text,
	`name` text NOT NULL,
	`path` text,
	`props` text,
	`at` text NOT NULL,
	`demo` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `events_name` ON `events` (`name`);--> statement-breakpoint
CREATE INDEX `events_at` ON `events` (`at`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`placed_at` text NOT NULL,
	`status` text NOT NULL,
	`payment` text NOT NULL,
	`payment_status` text NOT NULL,
	`prepaid_amount` integer DEFAULT 0 NOT NULL,
	`item_total` integer NOT NULL,
	`discount` integer NOT NULL,
	`delivery_fee` integer NOT NULL,
	`total` integer NOT NULL,
	`coupon` text,
	`pin` text NOT NULL,
	`zone` text NOT NULL,
	`channel` text DEFAULT 'organic' NOT NULL,
	`campaign_id` text,
	`creator_id` text,
	`referral_code` text,
	`first_order` integer DEFAULT false NOT NULL,
	`lines` text NOT NULL,
	`address` text NOT NULL,
	`timeline` text NOT NULL,
	`gstin` text,
	`demo` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `orders_user` ON `orders` (`user_id`);--> statement-breakpoint
CREATE INDEX `orders_placed` ON `orders` (`placed_at`);--> statement-breakpoint
CREATE TABLE `otps` (
	`phone` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`expires_at` text NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `pantry` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`slug` text,
	`label` text NOT NULL,
	`brand` text NOT NULL,
	`ingredients` text DEFAULT '[]' NOT NULL,
	`servings_total` integer NOT NULL,
	`servings_per_day` real DEFAULT 1 NOT NULL,
	`started_at` text NOT NULL,
	`used_override` integer,
	`unopened` integer DEFAULT 0 NOT NULL,
	`batch` text,
	`expiry` text,
	`owner` text DEFAULT 'me' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`subscription_id` text,
	`source` text DEFAULT 'manual' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `pantry_user` ON `pantry` (`user_id`);--> statement-breakpoint
CREATE TABLE `profiles` (
	`user_id` text PRIMARY KEY NOT NULL,
	`goals` text DEFAULT '[]' NOT NULL,
	`format` text,
	`flavour` text,
	`budget_per_day` integer,
	`rejected` text DEFAULT '[]' NOT NULL,
	`language` text DEFAULT 'en' NOT NULL,
	`depth` text DEFAULT 'simple' NOT NULL,
	`routine_pref` text,
	`channel` text DEFAULT 'whatsapp' NOT NULL,
	`life_moment` text,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `referrals` (
	`id` text PRIMARY KEY NOT NULL,
	`referrer_id` text NOT NULL,
	`code` text NOT NULL,
	`referee_id` text,
	`status` text NOT NULL,
	`order_id` text,
	`created_at` text NOT NULL,
	`demo` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`order_id` text NOT NULL,
	`slug` text NOT NULL,
	`taste` integer,
	`convenience` integer,
	`format` integer,
	`packaging` integer,
	`routine_fit` text,
	`body` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `routines` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`placements` text NOT NULL,
	`share_code` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `routines_share_code_unique` ON `routines` (`share_code`);--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`slug` text NOT NULL,
	`option` text DEFAULT 'standard' NOT NULL,
	`qty` integer DEFAULT 1 NOT NULL,
	`every_days` integer DEFAULT 30 NOT NULL,
	`next_ship_at` text NOT NULL,
	`status` text NOT NULL,
	`created_at` text NOT NULL,
	`skips` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tickets` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`order_id` text,
	`kind` text NOT NULL,
	`message` text NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`priority` text DEFAULT 'normal' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`phone` text,
	`name` text,
	`email` text,
	`anonymous` integer DEFAULT true NOT NULL,
	`referral_code` text,
	`referred_by` text,
	`created_at` text NOT NULL,
	`demo` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_phone_unique` ON `users` (`phone`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_referral_code_unique` ON `users` (`referral_code`);--> statement-breakpoint
CREATE TABLE `waitlist` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`contact` text NOT NULL,
	`created_at` text NOT NULL
);
