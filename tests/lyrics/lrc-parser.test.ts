import { describe, it, expect, beforeEach } from 'vitest';
import {
  parseLrc,
  findActiveLyric,
  type LyricLine,
} from '../../src/features/lyrics/utils/lrc-parser';

describe('Phase 4: LRC Parser Engine & Time Synchronization', () => {
  const SAMPLE_LRC = `
[ti:Nơi Này Có Anh]
[ar:Sơn Tùng M-TP]
[al:Nơi Này Có Anh Single]
[00:00.00]Khúc dạo đầu Cyber Stage
[00:10.50]Khăn trang trí trên bờ vai anh này
[00:15.00]Đưa đôi tay ra đây nắm lấy tay anh này
[00:20.25]Bình minh soi sáng chiếu qua ô cửa sổ
[00:28.00]Và nụ cười em làm tan biến mọi ưu phiền
  `.trim();

  describe('parseLrc', () => {
    it('should parse standard timestamped lyrics correctly into seconds', () => {
      const lines = parseLrc(SAMPLE_LRC);

      expect(lines).toHaveLength(5);
      expect(lines[0]).toMatchObject({
        startTime: 0,
        text: 'Khúc dạo đầu Cyber Stage',
      });
      expect(lines[1]).toMatchObject({
        startTime: 10.5,
        text: 'Khăn trang trí trên bờ vai anh này',
      });
      expect(lines[2]).toMatchObject({
        startTime: 15.0,
        text: 'Đưa đôi tay ra đây nắm lấy tay anh này',
      });
      expect(lines[3]).toMatchObject({
        startTime: 20.25,
        text: 'Bình minh soi sáng chiếu qua ô cửa sổ',
      });
      expect(lines[4]).toMatchObject({
        startTime: 28.0,
        text: 'Và nụ cười em làm tan biến mọi ưu phiền',
      });
    });

    it('should calculate sequential endTime for each lyric line', () => {
      const lines = parseLrc(SAMPLE_LRC, 40.0); // 40 seconds total duration

      expect(lines[0]?.endTime).toBe(10.5);
      expect(lines[1]?.endTime).toBe(15.0);
      expect(lines[2]?.endTime).toBe(20.25);
      expect(lines[3]?.endTime).toBe(28.0);
      expect(lines[4]?.endTime).toBe(40.0);
    });

    it('should ignore metadata tags like [ti:], [ar:], [al:]', () => {
      const lines = parseLrc(SAMPLE_LRC);
      const texts = lines.map((l) => l.text);

      expect(texts).not.toContain('Nơi Này Có Anh');
      expect(texts).not.toContain('Sơn Tùng M-TP');
    });

    it('should sort lyrics chronologically even if input lines are out of order', () => {
      const jumbledLrc = `
[00:20.00]Line 3
[00:05.00]Line 1
[00:12.00]Line 2
      `.trim();

      const lines = parseLrc(jumbledLrc);
      expect(lines[0]?.text).toBe('Line 1');
      expect(lines[1]?.text).toBe('Line 2');
      expect(lines[2]?.text).toBe('Line 3');
      expect(lines[0]?.startTime).toBe(5);
      expect(lines[1]?.startTime).toBe(12);
      expect(lines[2]?.startTime).toBe(20);
    });

    it('should support duplicate timestamps for chorus repeats', () => {
      const multiTimestampLrc = `[00:05.00][00:25.00]Cùng nhảy múa dưới ánh đèn neon`;
      const lines = parseLrc(multiTimestampLrc);

      expect(lines).toHaveLength(2);
      expect(lines[0]?.startTime).toBe(5);
      expect(lines[1]?.startTime).toBe(25);
      expect(lines[0]?.text).toBe('Cùng nhảy múa dưới ánh đèn neon');
      expect(lines[1]?.text).toBe('Cùng nhảy múa dưới ánh đèn neon');
    });

    it('should handle empty input, empty lines, and whitespace gracefully', () => {
      expect(parseLrc('')).toEqual([]);
      expect(parseLrc('   \n\n   \n')).toEqual([]);
    });
  });

  describe('findActiveLyric', () => {
    let parsedLines: LyricLine[];

    beforeEach(() => {
      parsedLines = parseLrc(SAMPLE_LRC, 40.0);
    });

    it('should return idle/null before the first lyric starts', () => {
      // First line starts at 0.0s, but test with negative or before if lines start later
      const delayedLrc = parseLrc('[00:08.00]Hello World', 30);
      const state = findActiveLyric(delayedLrc, 4.0);

      expect(state.currentLine).toBeNull();
      expect(state.nextLine?.text).toBe('Hello World');
      expect(state.currentIndex).toBe(-1);
      expect(state.progress).toBe(0);
    });

    it('should locate active lyric and compute line progress percentage within ±100ms tolerance', () => {
      // Line 1: [10.50s - 15.00s] -> Duration = 4.5s
      // At t = 12.75s -> Midpoint -> progress = 0.5
      const state = findActiveLyric(parsedLines, 12.75);

      expect(state.currentLine?.text).toBe('Khăn trang trí trên bờ vai anh này');
      expect(state.currentIndex).toBe(1);
      expect(state.nextLine?.text).toBe('Đưa đôi tay ra đây nắm lấy tay anh này');
      expect(state.progress).toBeCloseTo(0.5, 2);
    });

    it('should accurately detect start boundary (progress = 0.0) and end boundary (progress = 1.0)', () => {
      // Start boundary of Line 2 (15.00s)
      const startState = findActiveLyric(parsedLines, 15.0);
      expect(startState.currentLine?.startTime).toBe(15.0);
      expect(startState.progress).toBeCloseTo(0.0, 2);

      // Just before end boundary of Line 2 (19.99s)
      const endState = findActiveLyric(parsedLines, 20.24);
      expect(endState.currentLine?.text).toBe('Đưa đôi tay ra đây nắm lấy tay anh này');
      expect(endState.progress).toBeGreaterThan(0.95);
      expect(endState.progress).toBeLessThanOrEqual(1.0);
    });

    it('should return the last line when currentTime reaches or exceeds total song duration', () => {
      const state = findActiveLyric(parsedLines, 45.0);

      expect(state.currentLine?.text).toBe('Và nụ cười em làm tan biến mọi ưu phiền');
      expect(state.nextLine).toBeNull();
      expect(state.progress).toBe(1.0);
    });

    it('should handle empty lyric array without crashing', () => {
      const state = findActiveLyric([], 15.0);
      expect(state.currentLine).toBeNull();
      expect(state.nextLine).toBeNull();
      expect(state.progress).toBe(0);
    });
  });
});
