import { describe, it, expect, beforeEach } from 'vitest';
import { useSongStore } from '../../src/features/stage/store/useSongStore';
import { SongStartPayload } from '../../src/shared/contracts/events';
import { QueueItem } from '../../src/shared/contracts/song';
import { QueueStatusEnum } from '../../src/shared/contracts/enums';

describe('Phase 4: Client Song & Lyrics Store (useSongStore)', () => {
  const mockSong: SongStartPayload = {
    songId: 'song-test-1',
    title: 'Nơi Này Có Anh',
    artist: 'Sơn Tùng M-TP',
    beatUrl: 'https://cdn.karaoke.local/beats/noi-nay-co-anh.mp3',
    lrcUrl: 'https://cdn.karaoke.local/lyrics/noi-nay-co-anh.lrc',
    duration: 240,
    requesterName: 'TikTokUser99',
    requesterAvatar: 'https://cdn.karaoke.local/avatars/user99.jpg',
  };

  const sampleLrc = `
[00:00.00]Khúc dạo đầu
[00:10.00]Khăn trang trí trên bờ vai anh này
[00:20.00]Đưa đôi tay ra đây nắm lấy tay anh này
  `.trim();

  const mockQueue: QueueItem[] = [
    {
      id: 'q-item-1',
      songId: 'song-cat-doi-noi-sau',
      title: 'Cắt Đôi Nỗi Sầu',
      artist: 'Tăng Duy Tân',
      requesterId: 'user-002',
      requesterName: 'HuyenMy',
      priorityScore: 1, // Tier 4 VIP
      status: QueueStatusEnum.PENDING,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'q-item-2',
      songId: 'song-lac-troi',
      title: 'Lạc Trôi',
      artist: 'Sơn Tùng M-TP',
      requesterId: 'user-003',
      requesterName: 'TuanAnh',
      priorityScore: 10, // Normal
      status: QueueStatusEnum.PENDING,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  beforeEach(() => {
    useSongStore.getState().reset();
  });

  it('should initialize with default idle state', () => {
    const state = useSongStore.getState();
    expect(state.currentSong).toBeNull();
    expect(state.isPlaying).toBe(false);
    expect(state.lyrics).toEqual([]);
    expect(state.queue).toEqual([]);
    expect(state.activeLyricIndex).toBe(-1);
    expect(state.currentTime).toBe(0);
  });

  it('should set active song and parse lyrics on startSong', () => {
    useSongStore.getState().startSong(mockSong, sampleLrc);

    const state = useSongStore.getState();
    expect(state.currentSong).toEqual(mockSong);
    expect(state.isPlaying).toBe(true);
    expect(state.lyrics).toHaveLength(3);
    expect(state.lyrics[1]?.text).toBe('Khăn trang trí trên bờ vai anh này');
  });

  it('should update queue correctly on setQueue', () => {
    useSongStore.getState().setQueue(mockQueue);

    const state = useSongStore.getState();
    expect(state.queue).toHaveLength(2);
    expect(state.queue[0]?.priorityScore).toBe(1);
  });

  it('should update playback timecode and active lyric index', () => {
    useSongStore.getState().startSong(mockSong, sampleLrc);

    // At t = 12.0s, Line 1 ([10.00s - 20.00s]) should be active
    useSongStore.getState().updateTime(12.0);

    const state = useSongStore.getState();
    expect(state.currentTime).toBe(12.0);
    expect(state.activeLyricIndex).toBe(1);
    expect(state.activeLyric?.text).toBe('Khăn trang trí trên bờ vai anh này');
    expect(state.activeLyricProgress).toBeCloseTo(0.2, 2);
  });

  it('should reset to idle state when calling stopSong or reset', () => {
    useSongStore.getState().startSong(mockSong, sampleLrc);
    expect(useSongStore.getState().isPlaying).toBe(true);

    useSongStore.getState().stopSong();
    expect(useSongStore.getState().isPlaying).toBe(false);
    expect(useSongStore.getState().currentSong).toBeNull();
    expect(useSongStore.getState().lyrics).toEqual([]);
    expect(useSongStore.getState().activeLyricIndex).toBe(-1);
  });
});

