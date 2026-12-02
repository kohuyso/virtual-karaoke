/**
 * Moderation and Command Parser Service
 * Strips HTML tags, flags toxic/profane language, and parses TikTok chat commands.
 */

// Profane root terms in Vietnamese (both accented & unaccented) and English
const PROFANE_WORDS = [
  'dcm',
  'vcl',
  'đm',
  'dm',
  'đkm',
  'dkm',
  'địt mẹ',
  'dit me',
  'địt',
  'dit',
  'đụ má',
  'du ma',
  'đụ',
  'du',
  'lồn',
  'lon',
  'cặc',
  'cac',
  'buồi',
  'buoi',
  'fuck',
  'shit',
  'bitch',
  'cunt',
  'asshole',
];

const HTML_TAG_REGEX = /<[^>]*>?/gm;

export interface ParsedKaraokeCommand {
  isCommand: boolean;
  songQuery: string;
}

/**
 * Normalizes Vietnamese text by removing diacritics and converting 'đ' to 'd'.
 */
export function removeDiacritics(text: string): string {
  return text
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Checks if raw text contains profanity from the blacklist.
 * Uses Unicode-aware boundary matching on both raw text and unaccented text.
 */
export function isProfane(text: string): boolean {
  if (!text.trim()) return false;

  const rawLower = text.toLowerCase();
  const normalizedLower = removeDiacritics(rawLower);

  return PROFANE_WORDS.some((word) => {
    // Escape regex special chars in word
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*');
    // Unicode boundary: start of string or non-letter/digit, followed by word, followed by end of string or non-letter/digit
    const regex = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?:$|[^\\p{L}\\p{N}])`, 'iu');
    return regex.test(rawLower) || regex.test(normalizedLower);
  });
}

/**
 * Strips HTML/XSS tags and collapses excessive spaces.
 */
export function sanitizeText(text: string): string {
  return text
    .replace(HTML_TAG_REGEX, '')
    .replace(/[&<>"']/g, (match) => {
      switch (match) {
        case '&':
          return '&amp;';
        case '<':
          return '&lt;';
        case '>':
          return '&gt;';
        case '"':
          return '&quot;';
        case "'":
          return '&#x27;';
        default:
          return match;
      }
    })
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parses user chat text to determine if it is a karaoke song request command.
 * Matches: "!hat [song query]"
 */
export function parseKaraokeCommand(chatText: string): ParsedKaraokeCommand {
  const cleanText = chatText.trim();
  const commandMatch = cleanText.match(/^!hat\s+(.+)$/i);

  if (!commandMatch || !commandMatch[1]) {
    return {
      isCommand: false,
      songQuery: '',
    };
  }

  // Normalize multi-spaces into single space
  const normalizedQuery = commandMatch[1].replace(/\s+/g, ' ').trim();

  return {
    isCommand: true,
    songQuery: normalizedQuery,
  };
}

