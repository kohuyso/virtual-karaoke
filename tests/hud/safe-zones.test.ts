import { describe, it, expect } from 'vitest';
import {
  HUD_SAFE_ZONES,
  validateHudElementPlacement,
  getHudSafeZoneBounds,
} from '../../src/features/hud/utils/safe-zones';

describe('Phase 4: 2D Stream HUD Safe Zones & Overlay Constraints', () => {
  it('should enforce strict TikTok 9:16 safe zones dimensions', () => {
    expect(HUD_SAFE_ZONES.TOP_MARGIN_PX).toBe(120);
    expect(HUD_SAFE_ZONES.BOTTOM_MARGIN_PX).toBe(380);
    expect(HUD_SAFE_ZONES.RIGHT_MARGIN_PX).toBe(140);
    expect(HUD_SAFE_ZONES.LEFT_MARGIN_PX).toBe(40);
    expect(HUD_SAFE_ZONES.CANVAS_WIDTH).toBe(1080);
    expect(HUD_SAFE_ZONES.CANVAS_HEIGHT).toBe(1920);
  });

  it('should compute safe HUD bounding box correctly', () => {
    const bounds = getHudSafeZoneBounds();

    expect(bounds.minX).toBe(40);
    expect(bounds.maxX).toBe(1080 - 140); // 940px
    expect(bounds.minY).toBe(120);
    expect(bounds.maxY).toBe(1920 - 380); // 1540px
    expect(bounds.usableWidth).toBe(900);
    expect(bounds.usableHeight).toBe(1420);
  });

  it('should validate that NowPlayingBanner is placed within safe zones', () => {
    // NowPlayingBanner: bottom 390px, left 40px, width 560px, height 90px
    // on a 1920px canvas, bottom 390px corresponds to top = 1920 - 390 - 90 = 1440px
    const result = validateHudElementPlacement({
      x: 40,
      y: 1440,
      width: 560,
      height: 90,
    });

    expect(result.isValid).toBe(true);
    expect(result.violations).toHaveLength(0);
  });

  it('should detect violation if an element encroaches into TikTok comment zone (bottom 380px)', () => {
    // Placement touching bottom comment zone (y + height > 1540px)
    const result = validateHudElementPlacement({
      x: 40,
      y: 1550,
      width: 500,
      height: 80,
    });

    expect(result.isValid).toBe(false);
    expect(result.violations).toContain('BOTTOM_COMMENT_ZONE_ENCROACHMENT');
  });

  it('should detect violation if an element encroaches into TikTok right action icon zone (right 140px)', () => {
    // Element extends beyond maxX (940px)
    const result = validateHudElementPlacement({
      x: 500,
      y: 500,
      width: 500, // x + width = 1000px > 940px
      height: 100,
    });

    expect(result.isValid).toBe(false);
    expect(result.violations).toContain('RIGHT_ACTION_ICONS_ENCROACHMENT');
  });

  it('should detect violation if an element encroaches into Top Status Bar (< 120px)', () => {
    // Element placed at y = 50px (< 120px)
    const result = validateHudElementPlacement({
      x: 100,
      y: 50,
      width: 300,
      height: 50,
    });

    expect(result.isValid).toBe(false);
    expect(result.violations).toContain('TOP_STATUS_ZONE_ENCROACHMENT');
  });
});

