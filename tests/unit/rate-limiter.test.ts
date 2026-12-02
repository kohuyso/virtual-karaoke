import { describe, it, expect, beforeEach } from 'vitest';
import { RateLimiterService } from '../../src/server/services/RateLimiterService';

describe('RateLimiterService', () => {
  let rateLimiter: RateLimiterService;

  beforeEach(() => {
    rateLimiter = new RateLimiterService({ cooldownSeconds: 2 });
  });

  it('should allow first request from a user', () => {
    const result = rateLimiter.checkAndConsume('user_1');
    expect(result.allowed).toBe(true);
    expect(result.remainingCooldownMs).toBe(0);
  });

  it('should reject immediate consecutive request from the same user', () => {
    rateLimiter.checkAndConsume('user_1');
    const secondResult = rateLimiter.checkAndConsume('user_1');
    expect(secondResult.allowed).toBe(false);
    expect(secondResult.remainingCooldownMs).toBeGreaterThan(0);
  });

  it('should isolate cooldowns between different users', () => {
    rateLimiter.checkAndConsume('user_1');
    const user2Result = rateLimiter.checkAndConsume('user_2');
    expect(user2Result.allowed).toBe(true);
  });

  it('should allow request again after reset', () => {
    rateLimiter.checkAndConsume('user_1');
    rateLimiter.reset('user_1');

    const result = rateLimiter.checkAndConsume('user_1');
    expect(result.allowed).toBe(true);
  });

  it('should clear all users when reset is called without argument', () => {
    rateLimiter.checkAndConsume('user_1');
    rateLimiter.checkAndConsume('user_2');
    rateLimiter.reset();

    expect(rateLimiter.checkAndConsume('user_1').allowed).toBe(true);
    expect(rateLimiter.checkAndConsume('user_2').allowed).toBe(true);
  });
});
