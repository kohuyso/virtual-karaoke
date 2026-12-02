import { QueueItem, SongItem } from '../../shared/contracts/song';
import { QueueStatusEnum } from '../../shared/contracts/enums';
import { QueueStatePayload } from '../../shared/contracts/events';
import { DEFAULT_SONG_CATALOG } from './SongService';

export interface QueueServiceOptions {
  songs?: SongItem[];
  maxQueueCap?: number;
  maxUserPendingSongs?: number;
}

export interface EnqueueParams {
  songId: string;
  userId: string;
  userName: string;
  userAvatar?: string | undefined;
  giftCoins?: number | undefined;
}

export class QueueService {
  private songsMap: Map<string, SongItem> = new Map();
  private pendingQueue: QueueItem[] = [];
  private currentPlaying: QueueItem | null = null;
  private readonly maxQueueCap: number;
  private readonly maxUserPendingSongs: number;

  constructor(options: QueueServiceOptions = {}) {
    const songList = options.songs ?? DEFAULT_SONG_CATALOG;
    for (const song of songList) {
      this.songsMap.set(song.id, song);
    }
    this.maxQueueCap = options.maxQueueCap ?? 15;
    this.maxUserPendingSongs = options.maxUserPendingSongs ?? 1;
  }

  /**
   * Calculates priority based on gift coin value.
   * Lower number = higher priority.
   */
  public calculatePriority(giftCoins: number = 0): number {
    if (giftCoins >= 500) return 1; // Tier 4
    if (giftCoins >= 100) return 2; // Tier 3
    if (giftCoins >= 10) return 5;  // Tier 2
    return 10;                     // Normal Free FIFO
  }

  /**
   * Enqueues a new song request with priority sorting and capacity checking.
   */
  public async enqueue(params: EnqueueParams): Promise<QueueItem> {
    const song = this.songsMap.get(params.songId);
    if (!song) {
      throw new Error(`Song not found: ${params.songId}`);
    }

    const giftCoins = params.giftCoins ?? 0;
    const priority = this.calculatePriority(giftCoins);

    // 1. Capacity check: free requests blocked if maxQueueCap reached
    if (this.pendingQueue.length >= this.maxQueueCap && giftCoins < 10) {
      throw new Error(`Queue is full (max ${this.maxQueueCap} pending items)`);
    }

    // 2. User concurrency check: max pending songs per user
    const userPendingCount = this.pendingQueue.filter(
      (item) => item.userId === params.userId && item.status === QueueStatusEnum.PENDING
    ).length;

    if (userPendingCount >= this.maxUserPendingSongs) {
      throw new Error(
        `User ${params.userId} already has a pending song. Please wait until your song is completed.`
      );
    }

    const newItem: QueueItem = {
      id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      songId: params.songId,
      userId: params.userId,
      userName: params.userName,
      priority,
      giftCoins,
      status: QueueStatusEnum.PENDING,
      createdAt: new Date().toISOString(),
    };

    if (params.userAvatar) {
      newItem.userAvatar = params.userAvatar;
    }

    this.pendingQueue.push(newItem);
    this.sortQueue();

    return newItem;
  }

  /**
   * Returns current queue state formatted for broadcast.
   */
  public getQueueState(): QueueStatePayload {
    return {
      queue: [...this.pendingQueue],
      totalPending: this.pendingQueue.length,
    };
  }

  public getCurrentPlaying(): QueueItem | null {
    return this.currentPlaying;
  }

  /**
   * Dequeues next highest-priority song and marks it PLAYING.
   */
  public async nextSong(): Promise<QueueItem | null> {
    if (this.pendingQueue.length === 0) {
      this.currentPlaying = null;
      return null;
    }

    const nextItem = this.pendingQueue.shift()!;
    nextItem.status = QueueStatusEnum.PLAYING;
    this.currentPlaying = nextItem;
    return nextItem;
  }

  /**
   * Skips currently playing song, marks it SKIPPED, and advances to next.
   * If no song is currently playing, starts the next song from queue.
   */
  public async skipCurrent(): Promise<QueueItem | null> {
    if (!this.currentPlaying) {
      return this.nextSong();
    }

    const skipped = { ...this.currentPlaying, status: QueueStatusEnum.SKIPPED };
    await this.nextSong();
    return skipped;
  }

  /**
   * Removes specific item from pending queue.
   */
  public async removeQueueItem(id: string): Promise<boolean> {
    const initialLength = this.pendingQueue.length;
    this.pendingQueue = this.pendingQueue.filter((item) => item.id !== id);
    return this.pendingQueue.length < initialLength;
  }

  /**
   * Safely parses a Date or date string to timestamp milliseconds.
   * Prevents overload mismatch when createdAt is string | Date | undefined.
   */
  private parseTimestamp(date: string | Date | undefined): number {
    if (!date) return 0;
    if (date instanceof Date) return date.getTime();
    return new Date(date).getTime();
  }

  /**
   * Sorts queue by priority ascending (1 = highest), then by createdAt ascending (FIFO).
   */
  private sortQueue(): void {
    this.pendingQueue.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      return this.parseTimestamp(a.createdAt) - this.parseTimestamp(b.createdAt);
    });
  }
}

