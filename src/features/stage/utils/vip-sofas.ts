import { VipGuest } from '@shared/contracts/events';

export interface GifterRecord {
  userId: string;
  userName: string;
  totalCoins: number;
  avatarUrl?: string | undefined;
}

export interface SofaTransform {
  position: [number, number, number]; 
  rotation: [number, number, number];
}

/**
 * Ranks gifters and maps them into 4 VIP sofa seats.
 */
export function calculateVipSeating(gifters: GifterRecord[]): VipGuest[] {
  // Sort descending by total coins
  const sorted = [...gifters].sort((a, b) => b.totalCoins - a.totalCoins);

  const seating: VipGuest[] = [];
  for (let slot = 1; slot <= 4; slot++) {
    const candidate = sorted[slot - 1];
    if (candidate && candidate.userId) {
      const guest: VipGuest = {
        slot,
        userId: candidate.userId,
        userName: candidate.userName,
        totalCoins: candidate.totalCoins,
      };
      if (candidate.avatarUrl) {
        guest.avatarUrl = candidate.avatarUrl;
      }
      seating.push(guest);
    } else {
      seating.push({
        slot,
        userId: '',
        userName: '',
        totalCoins: 0,
      });
    }
  }

  return seating;
}

/**
 * Computes 3D coordinates and orientation for each VIP sofa slot.
 * Flank layout around the stage:
 * - Slot 1: Front-Left (X: -2.2, Z: 0.5)
 * - Slot 2: Front-Right (X: 2.2, Z: 0.5)
 * - Slot 3: Rear-Left (X: -2.4, Z: -0.6)
 * - Slot 4: Rear-Right (X: 2.4, Z: -0.6)
 */
export function getVipSofaTransform(slot: number): SofaTransform {
  switch (slot) {
    case 1:
      return {
        position: [-2.2, 0.25, 0.5],
        rotation: [0, Math.PI / 4, 0],
      };
    case 2:
      return {
        position: [2.2, 0.25, 0.5],
        rotation: [0, -Math.PI / 4, 0],
      };
    case 3:
      return {
        position: [-2.4, 0.35, -0.6],
        rotation: [0, Math.PI / 3, 0],
      };
    case 4:
    default:
      return {
        position: [2.4, 0.35, -0.6],
        rotation: [0, -Math.PI / 3, 0],
      };
  }
}

/**
 * Returns prestige ranking color hex string for VIP slots.
 */
export function getVipRankColor(slot: number): string {
  switch (slot) {
    case 1:
      return '#FFD700'; // Gold
    case 2:
      return '#E0E0E0'; // Silver
    case 3:
      return '#CD7F32'; // Bronze
    case 4:
    default:
      return '#00F0FF'; // Cyber Cyan
  }
}

