import { describe, it, expect, beforeEach } from 'vitest';
import { useGiftStore } from '../../src/features/stage/store/useGiftStore';
import { GiftTierEnum } from '../../src/shared/contracts/enums';
import { GiftTriggeredPayload, VipGuest } from '../../src/shared/contracts/events';

describe('Phase 5: Gift Store & Alert Pipeline (ADR-004)', () => {
  beforeEach(() => {
    // Reset state before each test
    useGiftStore.setState({
      vipGuests: [],
      activeAlert: null,
      alertQueue: [],
      neonPulseIntensity: 0,
      isTakeoverActive: false,
      takeoverGifter: null,
    });
  });

  const createDummyGift = (tier: typeof GiftTierEnum[keyof typeof GiftTierEnum], coins: number): GiftTriggeredPayload => ({
    id: `gift-${Date.now()}-${Math.random()}`,
    userId: 'user_123',
    userName: 'NeonStar',
    giftId: 'rose',
    giftName: 'Rose',
    coinValue: coins,
    tier,
    actionType: 'reaction',
  });

  it('should initialize with clean default state', () => {
    const state = useGiftStore.getState();
    expect(state.vipGuests).toHaveLength(0);
    expect(state.activeAlert).toBeNull();
    expect(state.alertQueue).toHaveLength(0);
    expect(state.neonPulseIntensity).toBe(0);
    expect(state.isTakeoverActive).toBe(false);
    expect(state.takeoverGifter).toBeNull();
  });

  it('should set activeAlert immediately when no alert is active', () => {
    const gift = createDummyGift(GiftTierEnum.TIER_1, 1);
    useGiftStore.getState().triggerGift(gift);

    const state = useGiftStore.getState();
    expect(state.activeAlert).toEqual(gift);
    expect(state.alertQueue).toHaveLength(0);
    expect(state.neonPulseIntensity).toBe(0);
    expect(state.isTakeoverActive).toBe(false);
  });

  it('should queue subsequent gifts if an alert is already active', () => {
    const gift1 = createDummyGift(GiftTierEnum.TIER_1, 1);
    const gift2 = createDummyGift(GiftTierEnum.TIER_2, 20);

    useGiftStore.getState().triggerGift(gift1);
    useGiftStore.getState().triggerGift(gift2);

    const state = useGiftStore.getState();
    expect(state.activeAlert).toEqual(gift1);
    expect(state.alertQueue).toHaveLength(1);
    expect(state.alertQueue[0]).toEqual(gift2);
  });

  it('should trigger neonPulseIntensity on Tier 2 gift', () => {
    const gift = createDummyGift(GiftTierEnum.TIER_2, 20);
    useGiftStore.getState().triggerGift(gift);

    expect(useGiftStore.getState().neonPulseIntensity).toBe(1.0);
    expect(useGiftStore.getState().isTakeoverActive).toBe(false);
  });

  it('should trigger neon pulse, activate takeover, and store gifter on Tier 4 gift', () => {
    const gift = createDummyGift(GiftTierEnum.TIER_4, 1000);
    gift.userName = 'MegaWhale';
    gift.userAvatar = 'https://example.com/avatar.jpg';

    useGiftStore.getState().triggerGift(gift);

    const state = useGiftStore.getState();
    expect(state.neonPulseIntensity).toBe(1.0);
    expect(state.isTakeoverActive).toBe(true);
    expect(state.takeoverGifter).toEqual({
      userName: 'MegaWhale',
      avatarUrl: 'https://example.com/avatar.jpg',
    });
  });

  it('should dismiss alerts sequentially and consume queue', () => {
    const gift1 = createDummyGift(GiftTierEnum.TIER_1, 1);
    const gift2 = createDummyGift(GiftTierEnum.TIER_2, 20);
    const gift3 = createDummyGift(GiftTierEnum.TIER_3, 200);

    useGiftStore.getState().triggerGift(gift1);
    useGiftStore.getState().triggerGift(gift2);
    useGiftStore.getState().triggerGift(gift3);

    expect(useGiftStore.getState().activeAlert).toEqual(gift1);
    expect(useGiftStore.getState().alertQueue).toHaveLength(2);

    // Dismiss 1st
    useGiftStore.getState().dismissAlert();
    expect(useGiftStore.getState().activeAlert).toEqual(gift2);
    expect(useGiftStore.getState().alertQueue).toHaveLength(1);

    // Dismiss 2nd
    useGiftStore.getState().dismissAlert();
    expect(useGiftStore.getState().activeAlert).toEqual(gift3);
    expect(useGiftStore.getState().alertQueue).toHaveLength(0);

    // Dismiss 3rd
    useGiftStore.getState().dismissAlert();
    expect(useGiftStore.getState().activeAlert).toBeNull();
    expect(useGiftStore.getState().alertQueue).toHaveLength(0);
  });

  it('should decay neonPulseIntensity over time and clamp at 0', () => {
    useGiftStore.setState({ neonPulseIntensity: 1.0 });

    // Decay by 0.5s -> 1.0 - (0.5 * 0.8) = 0.6
    useGiftStore.getState().decayNeonPulse(0.5);
    expect(useGiftStore.getState().neonPulseIntensity).toBeCloseTo(0.6, 2);

    // Decay further by 1.0s -> 0.6 - (1.0 * 0.8) = -0.2 -> clamped to 0
    useGiftStore.getState().decayNeonPulse(1.0);
    expect(useGiftStore.getState().neonPulseIntensity).toBe(0);
  });

  it('should update VIP guests list', () => {
    const vips: VipGuest[] = [
      { slot: 1, userId: 'u1', userName: 'TopGifter', totalCoins: 2500 },
      { slot: 2, userId: 'u2', userName: 'SubGifter', totalCoins: 1200 },
    ];

    useGiftStore.getState().updateVipList(vips);
    expect(useGiftStore.getState().vipGuests).toEqual(vips);
  });

  it('should properly toggle takeover active and clear gifter on deactivation', () => {
    useGiftStore.getState().setTakeoverActive(true, { userName: 'VIP_Star' });
    expect(useGiftStore.getState().isTakeoverActive).toBe(true);
    expect(useGiftStore.getState().takeoverGifter).toEqual({ userName: 'VIP_Star' });

    useGiftStore.getState().setTakeoverActive(false);
    expect(useGiftStore.getState().isTakeoverActive).toBe(false);
    expect(useGiftStore.getState().takeoverGifter).toBeNull();
  });
});

