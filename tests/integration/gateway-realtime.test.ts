import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { io as ClientSocket, Socket as ClientSocketType } from 'socket.io-client';
import { createServerApp } from '../../src/server/app';
import type { Server as HTTPServer } from 'http';
import { QueueStatePayload, GiftTriggeredPayload } from '../../src/shared/contracts/events';

describe('Realtime Gateway & Express Server Integration', () => {
  let server: HTTPServer;
  let clientSocket: ClientSocketType;
  let port: number;

  beforeAll(async () => {
    const appInstance = createServerApp();
    server = appInstance.httpServer;

    await new Promise<void>((resolve) => {
      server.listen(0, () => {
        const address = server.address();
        if (address && typeof address === 'object') {
          port = address.port;
        }
        resolve();
      });
    });

    clientSocket = ClientSocket(`http://localhost:${port}`, {
      transports: ['websocket'],
    });

    await new Promise<void>((resolve) => {
      clientSocket.on('connect', () => resolve());
    });
  });

  afterAll(async () => {
    if (clientSocket.connected) {
      clientSocket.disconnect();
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  describe('REST Endpoints', () => {
    it('GET /api/health should return 200 OK with server status', async () => {
      const res = await request(server).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.version).toBeDefined();
    });

    it('GET /api/songs should return list of available karaoke songs', async () => {
      const res = await request(server).get('/api/songs');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    it('POST /api/simulator/inject should accept valid simulated comment event', async () => {
      const res = await request(server)
        .post('/api/simulator/inject')
        .send({
          type: 'comment',
          userId: 'sim_user_1',
          userName: 'TesterOne',
          text: '!hat Nơi Này Có Anh',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('POST /api/simulator/inject should reject invalid payload with 400 Bad Request', async () => {
      const res = await request(server)
        .post('/api/simulator/inject')
        .send({
          type: 'invalid_type',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Realtime Socket.IO Broadcasts', () => {
    it('should broadcast queue:updated when a song is enqueued via simulator', async () => {
      const queueUpdatedPromise = new Promise<QueueStatePayload>((resolve) => {
        clientSocket.once('queue:updated', (data) => resolve(data));
      });

      // Inject a comment request
      await request(server)
        .post('/api/simulator/inject')
        .send({
          type: 'comment',
          userId: 'sim_user_2',
          userName: 'TesterTwo',
          text: '!hat Cắt Đôi Nỗi Sầu',
        });

      const payload = await queueUpdatedPromise;
      expect(payload).toBeDefined();
      expect(payload.totalPending).toBeGreaterThanOrEqual(1);
      expect(payload.queue.some((item) => item.userName === 'TesterTwo')).toBe(true);
    });

    it('should broadcast gift:triggered when a simulated gift is injected', async () => {
      const giftPromise = new Promise<GiftTriggeredPayload>((resolve) => {
        clientSocket.once('gift:triggered', (data) => resolve(data));
      });

      await request(server)
        .post('/api/simulator/inject')
        .send({
          type: 'gift',
          userId: 'sim_vip_99',
          userName: 'SuperWhale',
          giftName: 'Rồng Vàng',
          coins: 1000,
        });

      const gift = await giftPromise;
      expect(gift.tier).toBe('TIER_4');
      expect(gift.actionType).toBe('stage_takeover');
      expect(gift.coinValue).toBe(1000);
    });
  });
});

