'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { QueueStatePayload, SongStartPayload, GiftTriggeredPayload, VipGuest } from '@shared/contracts/events';
import { useSongStore } from '../store/useSongStore';
import { useGiftStore } from '../store/useGiftStore';

export interface UseStageSocketOptions {
  serverUrl?: string | undefined;
  enabled?: boolean | undefined;
}

export function useStageSocket(options: UseStageSocketOptions = {}) {
  const { serverUrl = 'http://localhost:4000', enabled = true } = options;
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);

  const setQueue = useSongStore((s) => s.setQueue);
  const startSong = useSongStore((s) => s.startSong);
  const triggerGift = useGiftStore((s) => s.triggerGift);
  const updateVipList = useGiftStore((s) => s.updateVipList);

  useEffect(() => {
    if (!enabled) return;

    const s = io(serverUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    s.on('connect', () => {
      setIsConnected(true);
    });

    s.on('disconnect', () => {
      setIsConnected(false);
    });

    s.on('queue:updated', (payload: QueueStatePayload) => {
      setQueue(payload.queue);
    });

    s.on('song:start', (payload: SongStartPayload) => {
      startSong(payload);
    });

    s.on('gift:triggered', (payload: GiftTriggeredPayload) => {
      triggerGift(payload);
    });

    s.on('audience:vip_update', (payload: VipGuest[]) => {
      updateVipList(payload);
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [serverUrl, enabled, setQueue, startSong, triggerGift, updateVipList]);

  return { socket, isConnected };
}

