import { describe, it, expect } from 'vitest';
import {
  calculateVipSeating,
  getVipSofaTransform,
  getVipRankColor,
} from '../../src/features/stage/utils/vip-sofas';
import { VipGuest } from '../../src/shared/contracts/events';

describe('Phase 5: VIP Sofas Seating & Spatial Arrangement', () => {
  const sampleGifters = [
    { userId: 'u3', userName: 'DragonViewer', totalCoins: 800 },
    { userId: 'u1', userName: 'KtvMaster', totalCoins: 1500 },
    { userId: 'u4', userName: 'NeonFan', totalCoins: 350 },
    { userId: 'u2', userName: 'CyberQueen', totalCoins: 1200 },
    { userId: 'u5', userName: 'Lurker99', totalCoins: 50 },
  ];

  it('should rank top 4 gifters by totalCoins descending and assign slots 1 to 4', () => {
    const seating = calculateVipSeating(sampleGifters);

    expect(seating).toHaveLength(4);
    expect(seating[0].userName).toBe('KtvMaster');
    expect(seating[0].slot).toBe(1);
    expect(seating[0].totalCoins).toBe(1500);

    expect(seating[1].userName).toBe('CyberQueen');
    expect(seating[1].slot).toBe(2);

    expect(seating[2].userName).toBe('DragonViewer');
    expect(seating[2].slot).toBe(3);

    expect(seating[3].userName).toBe('NeonFan');
    expect(seating[3].slot).toBe(4);
  });

  it('should handle fewer than 4 gifters gracefully with empty slots', () => {
    const singleGifter = [{ userId: 'u1', userName: 'SoloVIP', totalCoins: 500 }];
    const seating = calculateVipSeating(singleGifter);

    expect(seating).toHaveLength(4);
    expect(seating[0].userName).toBe('SoloVIP');
    expect(seating[0].slot).toBe(1);
    expect(seating[1].userId).toBe('');
    expect(seating[1].slot).toBe(2);
    expect(seating[2].userId).toBe('');
    expect(seating[3].userId).toBe('');
  });

  it('should return symmetric 3D coordinates for sofa slots on stage flanks', () => {
    // Slot 1: Front Left, Slot 2: Front Right, Slot 3: Rear Left, Slot 4: Rear Right
    const seat1 = getVipSofaTransform(1);
    const seat2 = getVipSofaTransform(2);
    const seat3 = getVipSofaTransform(3);
    const seat4 = getVipSofaTransform(4);

    // Left flank should have negative X, right flank positive X
    expect(seat1.position[0]).toBeLessThan(0);
    expect(seat2.position[0]).toBeGreaterThan(0);
    expect(seat3.position[0]).toBeLessThan(0);
    expect(seat4.position[0]).toBeGreaterThan(0);

    // X positions should be symmetric
    expect(Math.abs(seat1.position[0])).toBeCloseTo(Math.abs(seat2.position[0]), 2);
    expect(Math.abs(seat3.position[0])).toBeCloseTo(Math.abs(seat4.position[0]), 2);

    // Y elevation should be above floor
    expect(seat1.position[1]).toBeGreaterThanOrEqual(0);
  });

  it('should map VIP rank to the correct cyber prestige colors', () => {
    expect(getVipRankColor(1)).toBe('#FFD700'); // Gold
    expect(getVipRankColor(2)).toBe('#E0E0E0'); // Silver
    expect(getVipRankColor(3)).toBe('#CD7F32'); // Bronze
    expect(getVipRankColor(4)).toBe('#00F0FF'); // Cyber Cyan
  });
});

