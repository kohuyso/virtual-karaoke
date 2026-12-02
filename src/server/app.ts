import express, { Express, Request, Response } from 'express';
import { createServer, Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { z } from 'zod';
import { SongService } from './services/SongService';
import { QueueService, EnqueueParams } from './services/QueueService';
import { RateLimiterService } from './services/RateLimiterService';
import { GiftService } from './services/GiftService';
import { parseKaraokeCommand, isProfane, sanitizeText } from './services/ModerationService';
import { simulateEventPayloadSchema, SongStartPayload } from '@shared/contracts/events';
import { QueueItem } from '@shared/contracts/song';

export interface AppServerOptions {
  adminAuthKey?: string;
  rateLimitCooldownSeconds?: number;
}

export interface AppContext {
  app: Express;
  httpServer: HTTPServer;
  io: SocketIOServer;
  services: {
    songService: SongService;
    queueService: QueueService;
    rateLimiter: RateLimiterService;
    giftService: GiftService;
  };
}

const adminRemoveQueueSchema = z.object({
  queueItemId: z.string().min(1),
  adminKey: z.string().optional(),
});

const adminSkipSongSchema = z.object({
  adminKey: z.string().optional(),
}).optional();

export function createServerApp(options: AppServerOptions = {}): AppContext {
  const adminAuthKey = options.adminAuthKey ?? process.env.ADMIN_AUTH_KEY ?? 'dev_admin_secret_key';
  const app = express();
  app.use(express.json());

  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  const songService = new SongService();
  const queueService = new QueueService({ songs: songService.getAll() });
  const rateLimiter = new RateLimiterService({
    cooldownSeconds: options.rateLimitCooldownSeconds ?? 30,
  });
  const giftService = new GiftService();

  // Helper broadcast functions
  const broadcastQueueState = () => {
    io.emit('queue:updated', queueService.getQueueState());
  };

  const emitSongStart = (item: QueueItem) => {
    const song = songService.findById(item.songId);
    if (song) {
      const songStartPayload: SongStartPayload = {
        songId: song.id,
        title: song.title,
        artist: song.artist,
        beatUrl: song.beatUrl,
        lrcUrl: song.lrcUrl,
        duration: song.duration,
        requesterName: item.userName,
        startedAt: Date.now(),
      };
      if (item.userAvatar) {
        songStartPayload.requesterAvatar = item.userAvatar;
      }
      io.emit('song:start', songStartPayload);
    }
  };

  /**
   * Unified comment ingestion pipeline (used by both REST and Socket.IO)
   * Enforces sanitization, profanity defense, command parsing, and rate limiting.
   */
  const processCommentEvent = async (event: {
    userId: string;
    userName: string;
    userAvatar?: string | undefined;
    text: string;
  }): Promise<{ success: boolean; reason?: string; error?: string }> => {
    const cleanText = sanitizeText(event.text);
    if (isProfane(cleanText)) {
      return { success: false, reason: 'profanity_blocked' };
    }

    const cmd = parseKaraokeCommand(cleanText);
    if (!cmd.isCommand) {
      return { success: true };
    }

    const check = rateLimiter.checkAndConsume(event.userId);
    if (!check.allowed) {
      return {
        success: false,
        reason: 'rate_limited',
        error: `Rate limit active. Cooldown: ${(check.remainingCooldownMs / 1000).toFixed(1)}s`,
      };
    }

    const matchedSong = songService.findBestMatch(cmd.songQuery);
    if (!matchedSong) {
      return { success: false, reason: 'song_not_found' };
    }

    const enqueueData: EnqueueParams = {
      songId: matchedSong.id,
      userId: event.userId,
      userName: sanitizeText(event.userName),
      giftCoins: 0,
    };
    if (event.userAvatar) {
      enqueueData.userAvatar = event.userAvatar;
    }

    await queueService.enqueue(enqueueData);

    // Auto-start playback if idle
    if (!queueService.getCurrentPlaying()) {
      const started = await queueService.nextSong();
      if (started) {
        emitSongStart(started);
      }
    }

    broadcastQueueState();
    return { success: true };
  };

  /**
   * Unified gift ingestion pipeline (used by both REST and Socket.IO)
   */
  const processGiftEvent = (event: {
    userId: string;
    userName: string;
    userAvatar?: string | undefined;
    giftId?: string | undefined;
    giftName: string;
    coins: number;
  }) => {
    const { giftPayload, vipList } = giftService.processGift({
      userId: event.userId,
      userName: sanitizeText(event.userName),
      userAvatar: event.userAvatar,
      giftId: event.giftId,
      giftName: sanitizeText(event.giftName),
      coins: event.coins,
    });

    io.emit('gift:triggered', giftPayload);
    io.emit('audience:vip_update', vipList);

    return { giftPayload, vipList };
  };

  // REST API Routes
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '0.1.0',
    });
  });

  app.get('/api/songs', (_req: Request, res: Response) => {
    res.json(songService.getAll());
  });

  app.post('/api/simulator/inject', async (req: Request, res: Response) => {
    const parseResult = simulateEventPayloadSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: parseResult.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const event = parseResult.data;

    try {
      if (event.type === 'comment') {
        const result = await processCommentEvent(event);
        if (!result.success) {
          res.status(200).json(result);
          return;
        }
      } else if (event.type === 'gift') {
        processGiftEvent(event);
      }

      res.status(200).json({
        success: true,
        eventId: `ev-${Date.now()}`,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Internal error';
      res.status(400).json({ success: false, error: message });
    }
  });

  // Socket.IO Handshake Auth Middleware
  io.use((socket: Socket, next) => {
    const authToken = socket.handshake.auth?.token;
    if (authToken === adminAuthKey) {
      socket.data.isAdmin = true;
    } else {
      socket.data.isAdmin = false;
    }
    next();
  });

  // Socket.IO Event Handlers
  io.on('connection', (socket: Socket) => {
    // Send immediate initial queue and VIP state to newly connected client
    socket.emit('queue:updated', queueService.getQueueState());
    socket.emit('audience:vip_update', giftService.getVipList());

    const current = queueService.getCurrentPlaying();
    if (current) {
      const song = songService.findById(current.songId);
      if (song) {
        emitSongStart(current);
      }
    }

    socket.on('simulate:event', async (rawPayload: unknown) => {
      const parsed = simulateEventPayloadSchema.safeParse(rawPayload);
      if (!parsed.success) return;

      const event = parsed.data;
      try {
        if (event.type === 'comment') {
          await processCommentEvent(event);
        } else if (event.type === 'gift') {
          processGiftEvent(event);
        }
      } catch {
        // Ignored or logged to admin
      }
    });

    socket.on('admin:skip_song', async (rawPayload: unknown) => {
      const parsed = adminSkipSongSchema.safeParse(rawPayload);
      const isAuthorized = socket.data.isAdmin || parsed?.data?.adminKey === adminAuthKey;

      if (!isAuthorized) {
        socket.emit('admin:unauthorized', { error: 'Unauthorized admin action' });
        return;
      }

      await queueService.skipCurrent();
      broadcastQueueState();
      const currentPlaying = queueService.getCurrentPlaying();
      if (currentPlaying) {
        emitSongStart(currentPlaying);
      }
    });

    socket.on('admin:remove_queue', async (rawPayload: unknown) => {
      const parsed = adminRemoveQueueSchema.safeParse(rawPayload);
      if (!parsed.success) {
        socket.emit('admin:error', { error: 'Invalid payload format' });
        return;
      }

      const isAuthorized = socket.data.isAdmin || parsed.data.adminKey === adminAuthKey;
      if (!isAuthorized) {
        socket.emit('admin:unauthorized', { error: 'Unauthorized admin action' });
        return;
      }

      await queueService.removeQueueItem(parsed.data.queueItemId);
      broadcastQueueState();
    });
  });

  return {
    app,
    httpServer,
    io,
    services: {
      songService,
      queueService,
      rateLimiter,
      giftService,
    },
  };
}
