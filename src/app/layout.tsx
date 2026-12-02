import './globals.css';
import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Virtual Karaoke World (VKW) - Control Tower',
  description: 'Interactive 3D Karaoke Stage for TikTok LIVE on OBS Studio',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0A0A12] text-white antialiased">
        {children}
      </body>
    </html>
  );
}

