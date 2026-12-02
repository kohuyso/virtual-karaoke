import { describe, it, expect } from 'vitest';
import {
  isProfane,
  sanitizeText,
  parseKaraokeCommand,
  removeDiacritics,
} from '../../src/server/services/ModerationService';

describe('Moderation and Command Parser Service', () => {
  describe('removeDiacritics', () => {
    it('should correctly strip Vietnamese diacritics and convert đ/Đ to d', () => {
      expect(removeDiacritics('Đường Đời')).toBe('Duong Doi');
      expect(removeDiacritics('Cắt Đôi Nỗi Sầu')).toBe('Cat Doi Noi Sau');
      expect(removeDiacritics('địt mẹ')).toBe('dit me');
    });
  });

  describe('isProfane', () => {
    it('should detect Vietnamese profanity in accented form', () => {
      expect(isProfane('địt mẹ thằng này')).toBe(true);
      expect(isProfane('đụ má mày')).toBe(true);
      expect(isProfane('cái con lồn này')).toBe(true);
      expect(isProfane('ăn cặc đi')).toBe(true);
      expect(isProfane('như cái buồi')).toBe(true);
    });

    it('should detect Vietnamese profanity in unaccented form', () => {
      expect(isProfane('dit me may')).toBe(true);
      expect(isProfane('du ma')).toBe(true);
      expect(isProfane('con lon')).toBe(true);
      expect(isProfane('an cac')).toBe(true);
      expect(isProfane('cai buoi')).toBe(true);
      expect(isProfane('dcm')).toBe(true);
      expect(isProfane('vcl')).toBe(true);
      expect(isProfane('đm')).toBe(true);
    });

    it('should detect English profanity', () => {
      expect(isProfane('what the fuck is this')).toBe(true);
      expect(isProfane('holy shit')).toBe(true);
      expect(isProfane('you bitch')).toBe(true);
    });

    it('should NOT flag legitimate karaoke requests or normal conversation', () => {
      expect(isProfane('!hat Nơi Này Có Anh')).toBe(false);
      expect(isProfane('Hát hay quá ca sĩ ơi')).toBe(false);
      expect(isProfane('Cắt Đôi Nỗi Sầu')).toBe(false);
      expect(isProfane('Chào mọi người')).toBe(false);
      expect(isProfane('')).toBe(false);
      expect(isProfane('   ')).toBe(false);
    });
  });

  describe('sanitizeText', () => {
    it('should strip HTML tags and collapse whitespace', () => {
      const raw = '  <script>alert("hacked")</script> <b>Xin chào</b>   bạn  ';
      const cleaned = sanitizeText(raw);
      expect(cleaned).not.toContain('<script>');
      expect(cleaned).not.toContain('<b>');
      expect(cleaned).toContain('Xin chào');
      expect(cleaned).toContain('bạn');
    });

    it('should escape dangerous HTML characters', () => {
      const raw = 'Sơn Tùng & Friend <3 "Special"';
      const cleaned = sanitizeText(raw);
      expect(cleaned).toContain('&amp;');
      expect(cleaned).toContain('&lt;');
      expect(cleaned).toContain('&quot;');
    });
  });

  describe('parseKaraokeCommand', () => {
    it('should detect !hat command and extract normalized song query', () => {
      const result = parseKaraokeCommand('!hat   Nơi   Này   Có   Anh  ');
      expect(result.isCommand).toBe(true);
      expect(result.songQuery).toBe('Nơi Này Có Anh');
    });

    it('should be case-insensitive for !hat command prefix', () => {
      const result = parseKaraokeCommand('!HAT Lạc Trôi');
      expect(result.isCommand).toBe(true);
      expect(result.songQuery).toBe('Lạc Trôi');
    });

    it('should return isCommand: false for normal comments', () => {
      const result = parseKaraokeCommand('Hát bài Nơi Này Có Anh đi bạn ơi');
      expect(result.isCommand).toBe(false);
      expect(result.songQuery).toBe('');
    });

    it('should return isCommand: false for empty or !hat without query', () => {
      expect(parseKaraokeCommand('!hat').isCommand).toBe(false);
      expect(parseKaraokeCommand('!hat    ').isCommand).toBe(false);
      expect(parseKaraokeCommand('').isCommand).toBe(false);
    });
  });
});

