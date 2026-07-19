import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const songs = pgTable('songs', {
  id: text().primaryKey(),
  title: text().notNull(),
  artist: text().notNull(),
  album: text().notNull(),
  year: integer().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
