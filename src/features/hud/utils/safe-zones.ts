export interface HudElementPlacement {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HudPlacementValidationResult {
  isValid: boolean;
  violations: string[];
}

export interface HudSafeZoneBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  usableWidth: number;
  usableHeight: number;
}

export const HUD_SAFE_ZONES = {
  TOP_MARGIN_PX: 120,
  BOTTOM_MARGIN_PX: 380,
  RIGHT_MARGIN_PX: 140,
  LEFT_MARGIN_PX: 40,
  CANVAS_WIDTH: 1080,
  CANVAS_HEIGHT: 1920,
} as const;

export function getHudSafeZoneBounds(): HudSafeZoneBounds {
  const minX = HUD_SAFE_ZONES.LEFT_MARGIN_PX;
  const maxX = HUD_SAFE_ZONES.CANVAS_WIDTH - HUD_SAFE_ZONES.RIGHT_MARGIN_PX;
  const minY = HUD_SAFE_ZONES.TOP_MARGIN_PX;
  const maxY = HUD_SAFE_ZONES.CANVAS_HEIGHT - HUD_SAFE_ZONES.BOTTOM_MARGIN_PX;

  return {
    minX,
    maxX,
    minY,
    maxY,
    usableWidth: maxX - minX,
    usableHeight: maxY - minY,
  };
}

export function validateHudElementPlacement(
  placement: HudElementPlacement
): HudPlacementValidationResult {
  const bounds = getHudSafeZoneBounds();
  const violations: string[] = [];

  const elementRight = placement.x + placement.width;
  const elementBottom = placement.y + placement.height;

  // Check top boundary encroachment (< 120px)
  if (placement.y < bounds.minY) {
    violations.push('TOP_STATUS_ZONE_ENCROACHMENT');
  }

  // Check bottom boundary encroachment (> 1540px)
  if (elementBottom > bounds.maxY) {
    violations.push('BOTTOM_COMMENT_ZONE_ENCROACHMENT');
  }

  // Check right boundary encroachment (> 940px)
  if (elementRight > bounds.maxX) {
    violations.push('RIGHT_ACTION_ICONS_ENCROACHMENT');
  }

  // Check left boundary encroachment (< 40px)
  if (placement.x < bounds.minX) {
    violations.push('LEFT_MARGIN_ENCROACHMENT');
  }

  return {
    isValid: violations.length === 0,
    violations,
  };
}

