'use client';

import React, { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { QueueItem } from '@shared/contracts/song';
import { QueueStatePayload } from '@shared/contracts/events';

interface QueueManagerProps {
  serverUrl?: string;
}

export function QueueManager({ serverUrl = 'http://localhost:4000' }: QueueManagerProps) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [totalPending, setTotalPending] = useState<number>(0);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const s = io(serverUrl, {
      transports: ['websocket', 'polling'],
    });

    s.on('connect', () => {
      setIsConnected(true);
    });

    s.on('disconnect', () => {
      setIsConnected(false);
    });

    s.on('queue:updated', (payload: QueueStatePayload) => {
      setQueue(payload.queue);
      setTotalPending(payload.totalPending ?? payload.queue.length);
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [serverUrl]);

  const handleSkipSong = () => {
    socket?.emit('admin:skip_song');
  };

  const handleRemoveItem = (queueItemId: string) => {
    socket?.emit('admin:remove_queue', { queueItemId });
  };

  const getPriorityBadge = (priority: number) => {
    if (priority === 1) {
      return (
        <span className="bg-[#FFD700]/20 text-[#FFD700] border border-[#FFD700]/40 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase">
          T4 • TOP 1
        </span>
      );
    }
    if (priority === 2) {
      return (
        <span className="bg-[#FFBB00]/20 text-[#FFBB00] border border-[#FFBB00]/40 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase">
          T3 • VIP
        </span>
      );
    }
    if (priority === 5) {
      return (
        <span className="bg-[#8A2BE2]/20 text-[#8A2BE2] border border-[#8A2BE2]/40 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase">
          T2 • BOOST
        </span>
      );
    }
    return (
      <span className="bg-white/10 text-white/70 border border-white/20 px-2 py-0.5 rounded text-[10px] font-medium tracking-wider uppercase">
        NORMAL
      </span>
    );
  };

  return (
    <div className="bg-[#12121E]/90 border border-white/10 rounded-xl p-5 backdrop-blur-md text-white shadow-2xl">
      <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
        <div>
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            Realtime Song Queue
            <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full font-mono text-white/80">
              {totalPending} Pending
            </span>
          </h2>
          <div className="text-xs text-white/50 mt-1 flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[#00FF88]' : 'bg-[#FF2244]'
                }`}
            />
            {isConnected ? 'Connected to Realtime Gateway' : 'Connecting to Server...'}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSkipSong}
          className="bg-[#FF2244]/20 hover:bg-[#FF2244]/30 border border-[#FF2244]/50 text-[#FF2244] px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
        >
          ⏭️ Skip Current Song
        </button>
      </div>

      {queue.length === 0 ? (
        <div className="py-12 text-center text-white/40 text-sm">
          No songs in queue. Use the simulator or TikTok chat (!hat) to request a song!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-white/50 uppercase tracking-wider font-semibold">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Priority</th>
                <th className="py-2.5 px-3">Song ID</th>
                <th className="py-2.5 px-3">Requester</th>
                <th className="py-2.5 px-3 text-right">Coins</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {queue.map((item, idx) => (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-3 text-white/40 font-bold">{idx + 1}</td>
                  <td className="py-3 px-3">{getPriorityBadge(item.priority)}</td>
                  <td className="py-3 px-3 font-medium text-white truncate max-w-[150px]">
                    {item.songId}
                  </td>
                  <td className="py-3 px-3 text-[#00F0FF]">{item.userName}</td>
                  <td className="py-3 px-3 text-right font-bold text-[#FFD700]">
                    {item.giftCoins > 0 ? `${item.giftCoins} 🪙` : '0'}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-white/40 hover:text-[#FF2244] transition-colors p-1"
                      title="Remove from queue"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

