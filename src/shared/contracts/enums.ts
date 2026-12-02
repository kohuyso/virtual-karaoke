export const QueueStatusEnum = {
  PENDING: 'PENDING',
  PLAYING: 'PLAYING',
  COMPLETED: 'COMPLETED',
  SKIPPED: 'SKIPPED',
} as const;

export type QueueStatus = (typeof QueueStatusEnum)[keyof typeof QueueStatusEnum];

export const GiftTierEnum = {
  TIER_1: 'TIER_1', // Particle confetti, floating hearts (1 - 9 coins)
  TIER_2: 'TIER_2', // Neon color pulse + song priority bump (10 - 99 coins)
  TIER_3: 'TIER_3', // 3D VIP Sofa seating (100 - 499 coins)
  TIER_4: 'TIER_4', // Stage takeover + 360 camera orbit (500+ coins)
} as const;

export type GiftTier = (typeof GiftTierEnum)[keyof typeof GiftTierEnum];

