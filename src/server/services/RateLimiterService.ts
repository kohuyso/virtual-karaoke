/**
 * Rate Limiter Service
 * Enforces per-user cooldowns to prevent chat flood and spam requests.
 */

export interface RateLimiterOptions {
  cooldownSeconds?: number;
}

export interface RateLimitCheckResult {
  allowed: boolean;
  remainingCooldownMs: number;
}

export class RateLimiterService {
  private readonly cooldownMs: number;
  private readonly userTimestamps: Map<string, number> = new Map();

  constructor(options: RateLimiterOptions = {}) {
    this.cooldownMs = (options.cooldownSeconds ?? 30) * 1000;
  }

  /**
   * Checks if user request is within cooldown window.
   * If allowed, updates timestamp to now and returns allowed: true.
   */
  public checkAndConsume(userId: string): RateLimitCheckResult {
    const now = Date.now();
    const lastRequest = this.userTimestamps.get(userId);

    if (lastRequest !== undefined) {
      const elapsed = now - lastRequest;
      if (elapsed < this.cooldownMs) {
        return {
          allowed: false,
          remainingCooldownMs: this.cooldownMs - elapsed,
        };
      }
    }

    // Record new timestamp and grant permission
    this.userTimestamps.set(userId, now);
    return {
      allowed: true,
      remainingCooldownMs: 0,
    };
  }

  /**
   * Clears state for testing or user unban.
   */
  public reset(userId?: string): void {
    if (userId) {
      this.userTimestamps.delete(userId);
    } else {
      this.userTimestamps.clear();
    }
  }
}

