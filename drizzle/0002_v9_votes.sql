CREATE TABLE `votes` (
	`user_id` text NOT NULL,
	`idea` text NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `idea`)
);
--> statement-breakpoint
CREATE INDEX `votes_idea_idx` ON `votes` (`idea`);