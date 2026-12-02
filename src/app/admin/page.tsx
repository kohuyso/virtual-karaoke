'use client';

import React from 'react';
import { MockEventSimulator } from '@features/admin/components/MockEventSimulator';
import { QueueManager } from '@features/admin/components/QueueManager';
import { AudioControlPanel } from '@features/admin/components/AudioControlPanel';

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[#0A0A12] text-white p-6 md:p-10">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FF007F] via-[#8A2BE2] to-[#00F0FF]">
              VKW CONTROL TOWER
            </span>
            <span className="bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30 px-2 py-0.5 rounded text-xs font-bold uppercase">
              Phase 3 Audio Engine
            </span>
          </div>
          <p className="text-sm text-white/50 mt-1">
            Realtime Event Ingestion, Priority Queue & Audio-Driven Lip-Sync Pipeline
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <a
            href="/stage"
            target="_blank"
            rel="noreferrer"
            className="bg-[#FF007F]/20 hover:bg-[#FF007F]/30 border border-[#FF007F]/50 text-[#FF007F] px-4 py-2 rounded-lg font-bold uppercase tracking-wider transition-colors"
          >
            Launch 3D Stage (/stage)
          </a>
        </div>
      </div>

      {/* Main Grid: Audio Controls, Simulator & Queue Manager */}
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <AudioControlPanel />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <MockEventSimulator />
          </div>
          <div>
            <QueueManager />
          </div>
        </div>
      </div>
    </main>
  );
}
