import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { io as ClientSocket, Socket as ClientSocketType } from 'socket.io-client';
import { createServerApp, AppContext } from '../../src/server/app';

const ADMIN_SECRET = 'test_super_secret_admin_key_999';

describe('Server & Realtime Simulator Integration Test', () => {
  let context: AppContext;
  let serverPort: number;

  beforeEach(async () => {
    context = createServerApp({
      adminAuthKey: ADMIN_SECRET,
      rateLimitCooldownSeconds: 2,
    });

    await new Promise<void>((resolve) => {
      context.httpServer.listen(0, () => {
        const address = context.httpServer.address();
        if (address && typeof address !== 'string') {
          serverPort = address.port;
        }
        resolve();
      });
    });
  });

  afterEach(async () => {
    await new Promise<void>((resolve) => {
      context.io.close(() => {
        context.httpServer.close(() => resolve());
      });
    });
  });

  describe('REST Endpoints', () => {
    it('GET /api/health should return ok status', async () => {
      const res = await request(context.app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });

    it('GET /api/songs should return song catalog', async () => {
      const res = await request(context.app).get('/api/songs');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    it('POST /api/simulator/inject should reject profane comments', async () => {
      const res = await request(context.app)
        .post('/api/simulator/inject')
        .send({
          type: 'comment',
          userId: 'bad_user',
          userName: 'Troll',
          text: '!hat địt mẹ bài này',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(false);
      expect(res.body.reason).toBe('profanity_blocked');
    });

    it('POST /api/simulator/inject should enqueue valid song and auto-start if idle', async () => {
      const res = await request(context.app)
        .post('/api/simulator/inject')
        .send({
          type: 'comment',
          userId: 'u_singer',
          userName: 'Singer Boy',
          text: '!hat Nơi Này Có Anh',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify song is now playing
      expect(context.services.queueService.getCurrentPlaying()?.userId).toBe('u_singer');
    });

    it('POST /api/simulator/inject should rate-limit rapid successive requests', async () => {
      await request(context.app)
        .post('/api/simulator/inject')
        .send({
          type: 'comment',
          userId: 'fast_user',
          userName: 'Fast User',
          text: '!hat Nơi Này Có Anh',
        });

      const secondRes = await request(context.app)
        .post('/api/simulator/inject')
        .send({
          type: 'comment',
          userId: 'fast_user',
          userName: 'Fast User',
          text: '!hat Lạc Trôi',
        });

      expect(secondRes.status).toBe(200);
      expect(secondRes.body.success).toBe(false);
      expect(secondRes.body.reason).toBe('rate_limited');
    });

    it('POST /api/simulator/inject should handle gifts and update VIP list', async () => {
      const res = await request(context.app)
        .post('/api/simulator/inject')
        .send({
          type: 'gift',
          userId: 'vip_whale',
          userName: 'Big Whale',
          giftName: 'Universe',
          coins: 1000,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const vips = context.services.giftService.getVipList();
      expect(vips.length).toBe(1);
      expect(vips[0]?.userName).toBe('Big Whale');
      expect(vips[0]?.totalCoins).toBe(1000);
    });
  });

  describe('Socket.IO Security & Realtime Events', () => {
    it('should reject unauthenticated admin:skip_song', async () => {
      const client: ClientSocketType = ClientSocket(`http://localhost:${serverPort}`);

      await new Promise<void>((resolve) => {
        client.on('connect', () => {
          client.emit('admin:skip_song');
        });

        client.on('admin:unauthorized', (data) => {
          expect(data.error).toBe('Unauthorized admin action');
          client.disconnect();
          resolve();
        });
      });
    });

    it('should allow authenticated admin to skip song', async () => {
      const client: ClientSocketType = ClientSocket(`http://localhost:${serverPort}`, {
        auth: { token: ADMIN_SECRET },
      });

      // First enqueue a song
      await context.services.queueService.enqueue({
        songId: 'song-noi-nay-co-anh',
        userId: 'u1',
        userName: 'User 1',
      });
      await context.services.queueService.enqueue({
        songId: 'song-lac-troi',
        userId: 'u2',
        userName: 'User 2',
      });
      await context.services.queueService.nextSong(); // starts u1

      expect(context.services.queueService.getCurrentPlaying()?.userId).toBe('u1');

      await new Promise<void>((resolve) => {
        client.on('connect', () => {
          client.emit('admin:skip_song');
        });

        client.on('queue:updated', () => {
          if (context.services.queueService.getCurrentPlaying()?.userId === 'u2') {
            client.disconnect();
            resolve();
          }
        });
      });
    });
  });
});

