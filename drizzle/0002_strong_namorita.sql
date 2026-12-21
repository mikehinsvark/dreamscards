ALTER TABLE `cards` ADD `senderEmail` varchar(320);--> statement-breakpoint
ALTER TABLE `cards` ADD `senderPhone` varchar(40);--> statement-breakpoint
ALTER TABLE `cards` ADD `sourceCardSlug` varchar(64);--> statement-breakpoint
ALTER TABLE `cards` ADD `viralGeneration` int DEFAULT 1 NOT NULL;