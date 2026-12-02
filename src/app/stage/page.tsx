'use client';

import dynamic from 'next/dynamic';
import React from 'react';

// Dynamically import 3D Canvas with SSR disabled for Next.js App Router
const StageCanvas = dynamic(
  () =>
    import('@features/stage/components/StageCanvas').then(
      (mod) => mod.StageCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center justify-center w-full h-screen bg-[#0A0A12] text-cyan-400 font-mono">
        <div className="w-12 h-12 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="tracking-widest text-sm uppercase">Initializing 3D Cyber Stage...</p>
      </div>
    ),
  }
);

export default function StagePage() {
  return (
    <main className="w-full h-screen overflow-hidden bg-black">
      <StageCanvas />
    </main>
  );
}
