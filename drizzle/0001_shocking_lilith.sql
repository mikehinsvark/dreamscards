CREATE TABLE `cardMedia` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cardId` int NOT NULL,
	`mediaType` enum('image','video') NOT NULL,
	`storageKey` varchar(512) NOT NULL,
	`url` varchar(1024) NOT NULL,
	`mimeType` varchar(100) NOT NULL,
	`caption` varchar(240),
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cardMedia_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(64) NOT NULL,
	`occasion` varchar(48) NOT NULL,
	`cardFormat` varchar(48) NOT NULL,
	`title` varchar(180) NOT NULL,
	`subtitle` varchar(220),
	`recipientName` varchar(120) NOT NULL,
	`senderName` varchar(120) NOT NULL,
	`message` text NOT NULL,
	`themeId` varchar(48) NOT NULL,
	`fontStyle` varchar(32) NOT NULL DEFAULT 'editorial-serif',
	`borderStyle` varchar(32) NOT NULL DEFAULT 'gold-foil',
	`ambientEffect` varchar(32) NOT NULL DEFAULT 'gold-sparkles',
	`musicTrackId` varchar(48) NOT NULL DEFAULT 'starlight-hearth',
	`repCode` varchar(32),
	`viewCount` int NOT NULL DEFAULT 0,
	`viralClickCount` int NOT NULL DEFAULT 0,
	`isSample` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cards_id` PRIMARY KEY(`id`),
	CONSTRAINT `cards_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `repEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`repCode` varchar(32) NOT NULL,
	`cardId` int,
	`eventType` enum('rep_visit','card_created','card_viewed','viral_cta_click') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `repEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`repCode` varchar(32) NOT NULL,
	`name` varchar(120) NOT NULL,
	`tagline` varchar(240),
	`contactUrl` varchar(512),
	`contactEmail` varchar(320),
	`accentTheme` varchar(32) NOT NULL DEFAULT 'cyan-gold',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reps_id` PRIMARY KEY(`id`),
	CONSTRAINT `reps_repCode_unique` UNIQUE(`repCode`)
);
--> statement-breakpoint
ALTER TABLE `cardMedia` ADD CONSTRAINT `cardMedia_cardId_cards_id_fk` FOREIGN KEY (`cardId`) REFERENCES `cards`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `repEvents` ADD CONSTRAINT `repEvents_cardId_cards_id_fk` FOREIGN KEY (`cardId`) REFERENCES `cards`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `cardMedia_cardId_sort_idx` ON `cardMedia` (`cardId`,`sortOrder`);--> statement-breakpoint
CREATE INDEX `cards_repCode_idx` ON `cards` (`repCode`);--> statement-breakpoint
CREATE INDEX `cards_occasion_idx` ON `cards` (`occasion`);--> statement-breakpoint
CREATE INDEX `repEvents_repCode_type_idx` ON `repEvents` (`repCode`,`eventType`);