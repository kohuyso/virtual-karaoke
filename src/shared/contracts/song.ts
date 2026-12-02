import { z } from 'zod';
import { QueueStatusEnum } from './enums';

export const songSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(200),
  artist: z.string().trim().min(1).max(100),
  beatUrl: z.string().url(),
  lrcUrl: z.string().url(),
  duration: z.number().int().positive(),
  genre: z.string().default('pop'),
  playCount: z.number().int().nonnegative().default(0),
  createdAt: z.union([z.string(), z.date()]).optional(),
  updatedAt: z.union([z.string(), z.date()]).optional(),
});

export type SongItem = z.infer<typeof songSchema>;

export const createSongSchema = z.object({
  title: z.string().trim().min(1).max(200),
  artist: z.string().trim().min(1).max(100),
  beatUrl: z.string().url(),
  lrcUrl: z.string().url(),
  duration: z.number().int().positive(),
  genre: z.string().default('pop'),
});

export type CreateSongInput = z.infer<typeof createSongSchema>;

export const queueStatusSchema = z.enum([
  QueueStatusEnum.PENDING,
  QueueStatusEnum.PLAYING,
  QueueStatusEnum.COMPLETED,
  QueueStatusEnum.SKIPPED,
]);

export const queueItemSchema = z.object({
  id: z.string().min(1),
  songId: z.string().min(1),
  userId: z.string().min(1),
  userName: z.string().trim().min(1).max(100),
  userAvatar: z.string().url().optional(),
  priority: z.number().int().min(0).max(10).default(0),
  giftCoins: z.number().int().nonnegative().default(0),
  status: queueStatusSchema.default(QueueStatusEnum.PENDING),
  createdAt: z.union([z.string(), z.date()]).optional(),
});

export type QueueItem = z.infer<typeof queueItemSchema>;

/**
 * Type guard for SongItem
 */
export function isSongItem(item: unknown): item is SongItem {
  return songSchema.safeParse(item).success;
}

/**
 * Type guard for QueueItem
 */
export function isQueueItem(item: unknown): item is QueueItem {
  return queueItemSchema.safeParse(item).success;
}

