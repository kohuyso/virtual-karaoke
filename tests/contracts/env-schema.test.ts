import { describe, it, expect } from 'vitest';
import { validateEnv, envSchema } from '../../src/shared/env';

describe('Environment Variable Contract', () => {
  it('should validate valid environment configuration with defaults', () => {
    const rawEnv = {
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/karaoke_db',
      ADMIN_AUTH_KEY: 'super_secret_admin_token_123',
    };

    const parsed = envSchema.safeParse(rawEnv);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.PORT).toBe(4000);
      expect(parsed.data.REDIS_URL).toBe('redis://localhost:6379');
      expect(parsed.data.NODE_ENV).toBe('development');
    }
  });

  it('should reject when required fields are missing', () => {
    const rawEnv = {
      // Missing DATABASE_URL and ADMIN_AUTH_KEY
      PORT: '5000',
    };

    const parsed = envSchema.safeParse(rawEnv);
    expect(parsed.success).toBe(false);
  });

  it('should reject weak or short ADMIN_AUTH_KEY', () => {
    const rawEnv = {
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/karaoke_db',
      ADMIN_AUTH_KEY: '123', // less than 8 characters
    };

    const parsed = envSchema.safeParse(rawEnv);
    expect(parsed.success).toBe(false);
  });

  it('validateEnv helper function should return typed config or throw clean error', () => {
    expect(() => validateEnv({})).toThrowError(/Invalid environment configuration/);
  });
});

