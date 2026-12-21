ALTER TABLE `cards` ADD `sheetSyncedAt` timestamp;--> statement-breakpoint
ALTER TABLE `reps` ADD `googleSheetUrl` varchar(512);--> statement-breakpoint
ALTER TABLE `reps` ADD `googleSheetWebhookUrl` varchar(512);