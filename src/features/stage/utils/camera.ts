export const STANDARD_STAGE_WIDTH = 1080;
export const STANDARD_STAGE_HEIGHT = 1920;

export interface SafeZoneBounds {
  top: number;
  bottom: number;
  right: number;
  left: number;
  usableWidth: number;
  usableHeight: number;
}

/**
 * Calculates the aspect ratio for a given viewport dimension.
 */
export function calculateStageAspect(width: number, height: number): number {
  if (height === 0) return 9 / 16;
  return width / height;
}

/**
 * Calculates safe zones based on TikTok Live mobile UI overlay guidelines.
 * Baseline (1080x1920):
 * - Top: 120px (Stream status / host name)
 * - Bottom: 380px (Chat and comment stream)
 * - Right: 140px (Like, share, gift interaction buttons)
 * - Left: 40px (Edge margin)
 */
export function getSafeZoneBounds(width: number, height: number): SafeZoneBounds {
  const scaleX = width / STANDARD_STAGE_WIDTH;
  const scaleY = height / STANDARD_STAGE_HEIGHT;

  const top = Math.round(120 * scaleY);
  const bottom = Math.round(380 * scaleY);
  const right = Math.round(140 * scaleX);
  const left = Math.round(40 * scaleX);

  const usableWidth = Math.max(0, width - right - left);
  const usableHeight = Math.max(0, height - top - bottom);

  return {
    top,
    bottom,
    right,
    left,
    usableWidth,
    usableHeight,
  };
}

/**
 * Computes recommended perspective camera Field of View (FOV in degrees)
 * to maintain vertical framing of the avatar across various aspect ratios.
 */
export function getRecommendedCameraFov(aspectRatio: number): number {
  const standardAspect = 9 / 16;
  if (aspectRatio <= standardAspect) {
    return 38; // 38 degrees perfectly frames avatar waist-up to head in 9:16
  }

  // If aspect ratio is wider than 9:16 (e.g. desktop preview 16:9),
  // slightly increase FOV to preserve framing
  const ratioDelta = aspectRatio - standardAspect;
  return Math.min(55, Math.max(35, 38 + ratioDelta * 10));
}
