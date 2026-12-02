import { create } from 'zustand';
import { SongStartPayload } from '@shared/contracts/events';
import { QueueItem } from '@shared/contracts/song';
import { parseLrc, findActiveLyric, LyricLine } from '../../lyrics/utils/lrc-parser';

export interface SongStoreState {
  currentSong: SongStartPayload | null;
  isPlaying: boolean;
  lyrics: LyricLine[];
  queue: QueueItem[];
  currentTime: number;
  activeLyricIndex: number;
  activeLyric: LyricLine | null;
  activeLyricProgress: number;

  startSong: (song: SongStartPayload, lrcContent?: string) => void;
  setQueue: (queue: QueueItem[]) => void;
  updateTime: (time: number) => void;
  stopSong: () => void;
  reset: () => void;
}

const INITIAL_STATE = {
  currentSong: null,
  isPlaying: false,
  lyrics: [],
  queue: [],
  currentTime: 0,
  activeLyricIndex: -1,
  activeLyric: null,
  activeLyricProgress: 0,
};

export const useSongStore = create<SongStoreState>((set, get) => ({
  ...INITIAL_STATE,

  startSong: (song, lrcContent) => {
    const parsedLyrics = lrcContent ? parseLrc(lrcContent, song.duration) : [];
    set({
      currentSong: song,
      isPlaying: true,
      lyrics: parsedLyrics,
      currentTime: 0,
      activeLyricIndex: parsedLyrics.length > 0 ? 0 : -1,
      activeLyric: parsedLyrics[0] ?? null,
      activeLyricProgress: 0,
    });
  },

  setQueue: (queue) => {
    // Keep queue sorted by priority ascending (1 = Tier 4 VIP highest, 10 = Normal)
    const sortedQueue = [...queue].sort((a, b) => a.priority - b.priority);
    set({ queue: sortedQueue });
  },

  updateTime: (time) => {
    const { lyrics, currentSong } = get();
    if (lyrics.length === 0) {
      set({ currentTime: time });
      return;
    }

    const duration = currentSong?.duration;
    const active = findActiveLyric(lyrics, time, duration);

    set({
      currentTime: time,
      activeLyricIndex: active.currentIndex,
      activeLyric: active.currentLine,
      activeLyricProgress: active.progress,
    });
  },

  stopSong: () => {
    set({
      isPlaying: false,
      currentSong: null,
      lyrics: [],
      activeLyricIndex: -1,
      activeLyric: null,
      activeLyricProgress: 0,
      currentTime: 0,
    });
  },

  reset: () => {
    set({ ...INITIAL_STATE });
  },
}));
