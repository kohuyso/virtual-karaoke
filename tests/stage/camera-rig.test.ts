import { describe, it, expect } from 'vitest';
import {
  calculateStageAspect,
  getSafeZoneBounds,
  getRecommendedCameraFov,
  STANDARD_STAGE_WIDTH,
  STANDARD_STAGE_HEIGHT,
} from '../../src/features/stage/utils/camera';

describe('Phase 2: 9:16 Camera Rig & Safe Zone Math', () => {
  it('should calculate standard 9:16 aspect ratio correctly', () => {
    const aspect = calculateStageAspect(STANDARD_STAGE_WIDTH, STANDARD_STAGE_HEIGHT);
    expect(aspect).toBeCloseTo(9 / 16, 4);
    expect(aspect).toBeCloseTo(0.5625, 4);
  });

  it('should calculate safe zone margins according to TikTok live guidelines', () => {
    const safeZones = getSafeZoneBounds(1080, 1920);

    // Standard 1080x1920 constraints:
    // Top Margin: 120px (Stream status / channel header)
    // Bottom Margin: 380px (Live comments overlay)
    // Right Margin: 140px (Action icons: share/gift/follow)
    // Left Margin: 40px (Safety border)
    expect(safeZones.top).toBe(120);
    expect(safeZones.bottom).toBe(380);
    expect(safeZones.right).toBe(140);
    expect(safeZones.left).toBe(40);
    expect(safeZones.usableWidth).toBe(1080 - 140 - 40);
    expect(safeZones.usableHeight).toBe(1920 - 120 - 380);
  });

  it('should scale safe zone margins proportionally for downscaled/preview viewports', () => {
    const scale = 0.5; // e.g. 540x960 preview
    const safeZones = getSafeZoneBounds(1080 * scale, 1920 * scale);

    expect(safeZones.top).toBe(60);
    expect(safeZones.bottom).toBe(190);
    expect(safeZones.right).toBe(70);
    expect(safeZones.left).toBe(20);
  });

  it('should recommend FOV between 35 and 45 degrees for optimal 9:16 portrait framing', () => {
    const standardFov = getRecommendedCameraFov(9 / 16);
    expect(standardFov).toBeGreaterThanOrEqual(35);
    expect(standardFov).toBeLessThanOrEqual(45);

    // When aspect ratio widens, fov should adjust to keep avatar framed
    const wideFov = getRecommendedCameraFov(16 / 9);
    expect(wideFov).toBeDefined();
  });
});
