import type { Config, Context } from '@netlify/functions';
import { desc, eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { songs } from '../../db/schema.js';

type SongInput = {
  title?: unknown;
  artist?: unknown;
  album?: unknown;
  year?: unknown;
};

type NormalizedSongInput =
  | { error: string }
  | { value: { title: string; artist: string; album: string; year: number } };

function jsonError(message: string, status: number) {
  return Response.json({ message }, { status });
}

function normalizeInput(input: SongInput): NormalizedSongInput {
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const artist = typeof input.artist === 'string' ? input.artist.trim() : '';
  const album = typeof input.album === 'string' ? input.album.trim() : '';
  const year = input.year;

  if (!title || !artist || !album) {
    return { error: 'Title, artist, and album are required.' };
  }

  if (typeof year !== 'number' || !Number.isInteger(year)) {
    return { error: 'Year must be a valid number.' };
  }

  return { value: { title, artist, album, year } };
}

export default async function handler(request: Request, context: Context) {
  try {
    if (request.method === 'GET' && !context.params.id) {
      const localSongs = await db.select().from(songs).orderBy(desc(songs.createdAt));
      return Response.json(localSongs.map((song) => ({ ...song, source: 'local' })));
    }

    if (request.method === 'POST' && !context.params.id) {
      const input = normalizeInput((await request.json()) as SongInput);

      if ('error' in input) {
        return jsonError(input.error, 400);
      }

      const [song] = await db
        .insert(songs)
        .values({ id: crypto.randomUUID(), ...input.value })
        .returning();

      return Response.json({ ...song, source: 'local' }, { status: 201 });
    }

    if (request.method === 'DELETE' && context.params.id) {
      const songId = context.params.id;
      const [deletedSong] = await db
        .delete(songs)
        .where(eq(songs.id, songId))
        .returning({ id: songs.id });

      if (!deletedSong) {
        return jsonError('Song not found.', 404);
      }

      return Response.json({ success: true });
    }

    return jsonError('Method not allowed.', 405);
  } catch (error) {
    console.error('Songs API failed', error);
    return jsonError('The songs service is temporarily unavailable.', 500);
  }
}

export const config: Config = {
  path: ['/api/songs', '/api/songs/:id'],
};
