import { SongItem } from '../../shared/contracts/song';

export const DEFAULT_SONG_CATALOG: SongItem[] = [
  {
    id: 'song-noi-nay-co-anh',
    title: 'Nơi Này Có Anh',
    artist: 'Sơn Tùng M-TP',
    beatUrl: 'https://cdn.karaoke.local/beats/noi-nay-co-anh.mp3',
    lrcUrl: 'https://cdn.karaoke.local/lyrics/noi-nay-co-anh.lrc',
    duration: 260,
    genre: 'vpop',
    playCount: 100,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'song-cat-doi-noi-sau',
    title: 'Cắt Đôi Nỗi Sầu',
    artist: 'Tăng Duy Tân',
    beatUrl: 'https://cdn.karaoke.local/beats/cat-doi-noi-sau.mp3',
    lrcUrl: 'https://cdn.karaoke.local/lyrics/cat-doi-noi-sau.lrc',
    duration: 195,
    genre: 'dance',
    playCount: 85,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'song-lac-troi',
    title: 'Lạc Trôi',
    artist: 'Sơn Tùng M-TP',
    beatUrl: 'https://cdn.karaoke.local/beats/lac-troi.mp3',
    lrcUrl: 'https://cdn.karaoke.local/lyrics/lac-troi.lrc',
    duration: 245,
    genre: 'vpop',
    playCount: 65,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'song-waiting-for-you',
    title: 'Waiting For You',
    artist: 'MONO',
    beatUrl: 'https://cdn.karaoke.local/beats/waiting-for-you.mp3',
    lrcUrl: 'https://cdn.karaoke.local/lyrics/waiting-for-you.lrc',
    duration: 255,
    genre: 'citypop',
    playCount: 45,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export class SongService {
  private songs: Map<string, SongItem> = new Map();

  constructor(initialSongs: SongItem[] = DEFAULT_SONG_CATALOG) {
    for (const song of initialSongs) {
      this.songs.set(song.id, song);
    }
  }

  public getAll(): SongItem[] {
    return Array.from(this.songs.values());
  }

  public findById(id: string): SongItem | null {
    return this.songs.get(id) ?? null;
  }

  /**
   * Fuzzy case-insensitive search by title or artist.
   */
  public search(query: string): SongItem[] {
    const cleanQuery = query.toLowerCase().trim();
    if (!cleanQuery) return this.getAll();

    return this.getAll().filter(
      (song) =>
        song.title.toLowerCase().includes(cleanQuery) ||
        song.artist.toLowerCase().includes(cleanQuery)
    );
  }

  public findBestMatch(query: string): SongItem | null {
    const results = this.search(query);
    return results[0] ?? null;
  }
}

