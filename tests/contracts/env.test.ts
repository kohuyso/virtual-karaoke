import { describe, it, expect } from 'vitest';
import { validateEnv } from '../../src/shared/env';

describe('Environment Validator (validateEnv)', () => {
  const validBaseEnv = {
    DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/test_db',
    ADMIN_AUTH_KEY: 'test_super_secret_auth_key_123',
  };

  it('successfully validates complete environment with defaults', () => {
    const config = validateEnv(validBaseEnv);

    expect(config.DATABASE_URL).toBe(validBaseEnv.DATABASE_URL);
    expect(config.ADMIN_AUTH_KEY).toBe(validBaseEnv.ADMIN_AUTH_KEY);
    expect(config.PORT).toBe(4000);
    expect(config.REDIS_URL).toBe('redis://localhost:6379');
    expect(config.NODE_ENV).toBe('development');
  });

  it('accepts explicit port and redis overrides', () => {
    const config = validateEnv({
      ...validBaseEnv,
      PORT: '5000',
      REDIS_URL: 'redis://custom-host:6380',
      NODE_ENV: 'production',
      TIKTOK_ROOM_ID: '@test_room',
    });

    expect(config.PORT).toBe(5000);
    expect(config.REDIS_URL).toBe('redis://custom-host:6380');
    expect(config.NODE_ENV).toBe('production');
    expect(config.TIKTOK_ROOM_ID).toBe('@test_room');
  });

  it('throws descriptive error when DATABASE_URL is missing', () => {
    expect(() =>
      validateEnv({
        ADMIN_AUTH_KEY: 'test_super_secret_auth_key_123',
      })
    ).toThrowError(/DATABASE_URL/);
  });

  it('throws descriptive error when ADMIN_AUTH_KEY is shorter than 8 characters', () => {
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        ADMIN_AUTH_KEY: 'short',
      })
    ).toThrowError(/ADMIN_AUTH_KEY must be at least 8 characters/);
  });
});

