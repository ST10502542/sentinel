CREATE TABLE `device` (
	`id` integer PRIMARY KEY NOT NULL,
	`hostname` text NOT NULL,
	`kind` text NOT NULL,
	`ip` text NOT NULL,
	`os` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `device_hostname_unique` ON `device` (`hostname`);--> statement-breakpoint
CREATE TABLE `event` (
	`id` integer PRIMARY KEY NOT NULL,
	`incident_id` integer,
	`device_id` integer NOT NULL,
	`occurred_at` integer NOT NULL,
	`kind` text NOT NULL,
	`message` text NOT NULL,
	`source_ip` text,
	FOREIGN KEY (`incident_id`) REFERENCES `incident`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`device_id`) REFERENCES `device`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `event_incident_idx` ON `event` (`incident_id`);--> statement-breakpoint
CREATE TABLE `incident` (
	`id` integer PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`severity` text NOT NULL,
	`title` text NOT NULL,
	`device_id` integer NOT NULL,
	`ip` text NOT NULL,
	`detected_at` integer NOT NULL,
	`state` text DEFAULT 'open' NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`device_id`) REFERENCES `device`(`id`) ON UPDATE no action ON DELETE no action
);
