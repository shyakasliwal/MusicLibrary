CREATE TABLE "songs" (
	"id" text PRIMARY KEY,
	"title" text NOT NULL,
	"artist" text NOT NULL,
	"album" text NOT NULL,
	"year" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
