import { describe, it, expect } from 'vitest';
import {
  parseKaraokeCommand,
  sanitizeText,
  isProfane,
} from '../../src/server/services/ModerationService';

describe('ModerationService - Command Parsing & Profanity Sanitization', () => {
  describe('parseKaraokeCommand', () => {
    it('should parse valid !hat command with song title', () => {
      const parsed = parseKaraokeCommand('!hat Cơn Mưa Ngang Qua');
      expect(parsed.isCommand).toBe(true);
      expect(parsed.songQuery).toBe('Cơn Mưa Ngang Qua');
    });

    it('should handle case insensitivity and extra whitespaces', () => {
      const parsed = parseKaraokeCommand('  !HAT    Lạc   Trôi   ');
      expect(parsed.isCommand).toBe(true);
      expect(parsed.songQuery).toBe('Lạc Trôi');
    });

    it('should identify normal chat that is not a karaoke command', () => {
      const parsed = parseKaraokeCommand('Chào idol nha!');
      expect(parsed.isCommand).toBe(false);
      expect(parsed.songQuery).toBe('');
    });

    it('should reject !hat command without any song title', () => {
      const parsed = parseKaraokeCommand('!hat');
      expect(parsed.isCommand).toBe(false);
      expect(parsed.songQuery).toBe('');
    });
  });

  describe('isProfane & sanitizeText', () => {
    it('should flag vulgar or toxic Vietnamese keywords', () => {
      expect(isProfane('bài hát này dcm')).toBe(true);
      expect(isProfane('địt mẹ')).toBe(true);
      expect(isProfane('vcl bài này hay quá')).toBe(true);
    });

    it('should pass clean song titles', () => {
      expect(isProfane('Nơi Này Có Anh')).toBe(false);
      expect(isProfane('Chạy Ngay Đi')).toBe(false);
      expect(isProfane('Em Của Ngày Hôm Qua')).toBe(false);
    });

    it('should strip malicious HTML/XSS tags and trim whitespace', () => {
      const dirty = '   <script>alert("hack")</script><b>Hát bài này đi</b>   ';
      const clean = sanitizeText(dirty);
      expect(clean).not.toContain('<script>');
      expect(clean).not.toContain('<b>');
      expect(clean).toBe('alert("hack")Hát bài này đi');
    });
  });
});

