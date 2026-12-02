import { z } from 'zod';
import { GiftTierEnum } from './enums';
import { queueItemSchema } from './song';

export const giftTierSchema = z.enum([
  GiftTierEnum.TIER_1,
  GiftTierEnum.TIER_2,
  GiftTierEnum.TIER_3,
  GiftTierEnum.TIER_4,
]);

export const queueStatePayloadSchema = z.object({
  queue: z.array(queueItemSchema),
  totalPending: z.number().int().nonnegative().default(0).optional(),
});

export type QueueStatePayload = z.infer<typeof queueStatePayloadSchema>;

export const songStartPayloadSchema = z.object({
  songId: z.string().min(1),
  title: z.string().trim().min(1),
  artist: z.string().trim().min(1),
  beatUrl: z.string().url(),
  lrcUrl: z.string().url(),
  duration: z.number().int().positive(),
  requesterName: z.string().trim().min(1),
  requesterAvatar: z.string().url().optional(),
  startedAt: z.union([z.number(), z.string(), z.date()]).optional(),
});

export type SongStartPayload = z.infer<typeof songStartPayloadSchema>;

export const giftTriggeredPayloadSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  userName: z.string().trim().min(1),
  userAvatar: z.string().url().optional(),
  giftId: z.string().min(1),
  giftName: z.string().trim().min(1),
  coinValue: z.number().int().positive(),
  tier: giftTierSchema,
  actionType: z.string().trim().min(1),
});

export type GiftTriggeredPayload = z.infer<typeof giftTriggeredPayloadSchema>;

export const vipGuestSchema = z.object({
  slot: z.number().int().min(1).max(4),
  userId: z.string().min(1),
  userName: z.string().trim().min(1),
  avatarUrl: z.string().url().optional(),
  totalCoins: z.number().int().nonnegative(),
});

export type VipGuest = z.infer<typeof vipGuestSchema>;
export type VipGuestItem = VipGuest;

export const vipUpdatePayloadSchema = z.array(vipGuestSchema).max(4);

export type VipUpdatePayload = z.infer<typeof vipUpdatePayloadSchema>;

export const simulateCommentPayloadSchema = z.object({
  type: z.literal('comment'),
  userId: z.string().min(1),
  userName: z.string().trim().min(1),
  userAvatar: z.string().url().optional(),
  text: z.string().trim().min(1),
});

export const simulateGiftPayloadSchema = z.object({
  type: z.literal('gift'),
  userId: z.string().min(1),
  userName: z.string().trim().min(1),
  userAvatar: z.string().url().optional(),
  giftName: z.string().trim().min(1),
  coins: z.number().int().positive(),
});

export const simulateLikePayloadSchema = z.object({
  type: z.literal('like'),
  userId: z.string().min(1),
  count: z.number().int().positive(),
});

export const simulateEventPayloadSchema = z.discriminatedUnion('type', [
  simulateCommentPayloadSchema,
  simulateGiftPayloadSchema,
  simulateLikePayloadSchema,
]);

export type SimulateEventPayload = z.infer<typeof simulateEventPayloadSchema>;

export const cameraCommandTypeSchema = z.enum(['ORBIT', 'ZOOM', 'RESET', 'STAGE_TAKEOVER']);
export type CameraCommandType = z.infer<typeof cameraCommandTypeSchema>;

export const cameraCommandPayloadSchema = z.object({
  type: cameraCommandTypeSchema,
  duration: z.number().positive().optional(),
  targetUserId: z.string().optional(),
});

export type CameraCommandPayload = z.infer<typeof cameraCommandPayloadSchema>;

export const adminSkipSongPayloadSchema = z.object({
  reason: z.string().trim().optional(),
});

export type AdminSkipSongPayload = z.infer<typeof adminSkipSongPayloadSchema>;

export const adminRemoveQueuePayloadSchema = z.object({
  queueItemId: z.string().min(1),
});

export type AdminRemoveQueuePayload = z.infer<typeof adminRemoveQueuePayloadSchema>;

export const adminBumpPriorityPayloadSchema = z.object({
  queueItemId: z.string().min(1),
});

export type AdminBumpPriorityPayload = z.infer<typeof adminBumpPriorityPayloadSchema>;

/**
 * Type guards
 */
export function isSongStartPayload(payload: unknown): payload is SongStartPayload {
  return songStartPayloadSchema.safeParse(payload).success;
}

export function isGiftTriggeredPayload(payload: unknown): payload is GiftTriggeredPayload {
  return giftTriggeredPayloadSchema.safeParse(payload).success;
}

export function isVipUpdatePayload(payload: unknown): payload is VipUpdatePayload {
  return vipUpdatePayloadSchema.safeParse(payload).success;
}

export function isSimulateEventPayload(payload: unknown): payload is SimulateEventPayload {
  return simulateEventPayloadSchema.safeParse(payload).success;
}

export function isCameraCommandPayload(payload: unknown): payload is CameraCommandPayload {
  return cameraCommandPayloadSchema.safeParse(payload).success;
}

export function isAdminSkipSongPayload(payload: unknown): payload is AdminSkipSongPayload {
  return adminSkipSongPayloadSchema.safeParse(payload).success;
}

export function isAdminRemoveQueuePayload(payload: unknown): payload is AdminRemoveQueuePayload {
  return adminRemoveQueuePayloadSchema.safeParse(payload).success;
}

export function isAdminBumpPriorityPayload(payload: unknown): payload is AdminBumpPriorityPayload {
  return adminBumpPriorityPayloadSchema.safeParse(payload).success;
}

