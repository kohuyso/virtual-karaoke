export interface LyricLine {
  id: string;
  startTime: number; // in seconds
  endTime: number;   // in seconds
  text: string;
}

export interface LyricPlaybackState {
  currentLine: LyricLine | null;
  nextLine: LyricLine | null;
  currentIndex: number;
  progress: number; // 0.0 to 1.0 within the active line
}

/**
 * Regex for standard LRC timestamps: [mm:ss.xx] or [mm:ss.xxx]
 */
const TIMESTAMP_REGEX = /\[(\d{2}):(\d{2}(?:\.\d{1,3})?)\]/g;
const METADATA_TAG_REGEX = /^\[[a-zA-Z]+:[^\]]*\]$/;

/**
 * Parses raw LRC string into a sorted list of LyricLine objects with computed end times.
 */
export function parseLrc(lrcText: string, totalDuration?: number): LyricLine[] {
  if (!lrcText || typeof lrcText !== 'string') {
    return [];
  }

  const rawLines = lrcText.split(/\r?\n/);
  const parsedItems: { startTime: number; text: string }[] = [];

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Skip metadata lines like [ti:], [ar:], [al:]
    if (METADATA_TAG_REGEX.test(trimmed)) {
      continue;
    }

    // Find all timestamps on this line
    const timestamps: number[] = [];
    let match: RegExpExecArray | null;
    TIMESTAMP_REGEX.lastIndex = 0;

    while ((match = TIMESTAMP_REGEX.exec(trimmed)) !== null) {
      const minutesStr = match[1];
      const secondsStr = match[2];
      if (minutesStr !== undefined && secondsStr !== undefined) {
        const minutes = parseInt(minutesStr, 10);
        const seconds = parseFloat(secondsStr);
        timestamps.push(minutes * 60 + seconds);
      }
    }

    if (timestamps.length === 0) continue;

    // Extract lyric text by stripping all timestamp brackets
    const text = trimmed.replace(TIMESTAMP_REGEX, '').trim();

    // In case of duplicate timestamps for chorus repeats, push each
    for (const time of timestamps) {
      parsedItems.push({ startTime: time, text });
    }
  }

  if (parsedItems.length === 0) {
    return [];
  }

  // Sort chronologically
  parsedItems.sort((a, b) => a.startTime - b.startTime);

  // Compute endTimes sequentially
  const lyricLines: LyricLine[] = [];
  for (let i = 0; i < parsedItems.length; i++) {
    const item = parsedItems[i];
    if (!item) continue;

    const nextItem = parsedItems[i + 1];
    let endTime: number;

    if (nextItem) {
      endTime = nextItem.startTime;
    } else if (totalDuration !== undefined && totalDuration > item.startTime) {
      endTime = totalDuration;
    } else {
      endTime = item.startTime + 4.0; // Default fallback line span of 4s
    }

    lyricLines.push({
      id: `lyric-${i}-${item.startTime.toFixed(2)}`,
      startTime: item.startTime,
      endTime,
      text: item.text,
    });
  }

  return lyricLines;
}

/**
 * Binary search to find the active lyric line at the given timecode.
 */
export function findActiveLyric(
  lines: LyricLine[],
  currentTime: number,
  totalDuration?: number
): LyricPlaybackState {
  if (!lines || lines.length === 0) {
    return {
      currentLine: null,
      nextLine: null,
      currentIndex: -1,
      progress: 0,
    };
  }

  const firstLine = lines[0];
  if (!firstLine) {
    return {
      currentLine: null,
      nextLine: null,
      currentIndex: -1,
      progress: 0,
    };
  }

  // Before the first lyric line begins
  if (currentTime < firstLine.startTime) {
    return {
      currentLine: null,
      nextLine: firstLine,
      currentIndex: -1,
      progress: 0,
    };
  }

  const lastLine = lines[lines.length - 1];
  if (lastLine && (currentTime >= lastLine.endTime || (totalDuration !== undefined && currentTime >= totalDuration))) {
    return {
      currentLine: lastLine,
      nextLine: null,
      currentIndex: lines.length - 1,
      progress: 1.0,
    };
  }

  // Binary search for the line satisfying: startTime <= currentTime < endTime
  let low = 0;
  let high = lines.length - 1;
  let foundIndex = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = lines[mid];
    if (!candidate) break;

    if (currentTime >= candidate.startTime && currentTime < candidate.endTime) {
      foundIndex = mid;
      break;
    } else if (currentTime < candidate.startTime) {
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }

  // Fallback: If not found exactly within bounds (e.g. slight gap between lines), find closest preceding line
  if (foundIndex === -1) {
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i];
      if (line && currentTime >= line.startTime) {
        foundIndex = i;
        break;
      }
    }
  }

  if (foundIndex === -1) {
    foundIndex = 0;
  }

  const activeLine = lines[foundIndex] ?? null;
  const nextLine = foundIndex + 1 < lines.length ? (lines[foundIndex + 1] ?? null) : null;

  let progress = 0;
  if (activeLine && activeLine.endTime > activeLine.startTime) {
    const span = activeLine.endTime - activeLine.startTime;
    const elapsed = currentTime - activeLine.startTime;
    progress = Math.min(Math.max(elapsed / span, 0.0), 1.0);
  }

  return {
    currentLine: activeLine,
    nextLine,
    currentIndex: foundIndex,
    progress,
  };
}

