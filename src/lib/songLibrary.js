const STORAGE_KEY = 'harptab_saved_songs';

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `song_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function isValidSongEntry(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.noteText === 'string'
  );
}

/**
 * Safely read saved songs array from localStorage.
 */
export function loadSavedSongs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSongEntry);
  } catch {
    return [];
  }
}

/**
 * Safely persist saved songs array to localStorage.
 */
export function persistSavedSongs(songs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
    return { ok: true, error: null };
  } catch (err) {
    return {
      ok: false,
      error:
        err?.name === 'QuotaExceededError'
          ? 'Browser storage is full. Export a backup and remove older songs to free space.'
          : 'Could not save to browser storage.',
    };
  }
}

/**
 * Create and save a new song entry.
 */
export function createSavedSongEntry({
  title,
  sourceType = 'letters',
  noteText,
  noteCount = 0,
  mode = 'smart',
  manualOffset = 0,
  snapEasyAccidentals = false,
  playbackSpeed = 1.0,
}) {
  return {
    id: generateId(),
    title: (title || '').trim() || 'Untitled Tune',
    dateSaved: new Date().toISOString(),
    sourceType,
    noteText,
    noteCount,
    mode,
    manualOffset,
    snapEasyAccidentals: Boolean(snapEasyAccidentals),
    playbackSpeed: Number(playbackSpeed) || 1.0,
  };
}

/**
 * Trigger a browser download of all saved songs as a single .json backup file.
 */
export function downloadLibraryBackup(songs) {
  const payload = {
    app: 'HarpTab',
    version: 1,
    exportedAt: new Date().toISOString(),
    songs,
  };

  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `harptab-library-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Parse an imported JSON backup and merge it into existing songs without overwriting existing entries.
 */
export function mergeImportedBackup(jsonText, existingSongs) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  const incomingRaw = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.songs)
    ? parsed.songs
    : null;

  if (!incomingRaw) {
    throw new Error('No HarpTab saved songs were found in this backup file.');
  }

  const existingIds = new Set(existingSongs.map((s) => s.id));
  const toAdd = [];
  let skippedCount = 0;

  for (const raw of incomingRaw) {
    if (!raw || typeof raw !== 'object' || typeof raw.noteText !== 'string') {
      skippedCount += 1;
      continue;
    }

    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id : generateId();
    if (existingIds.has(id)) {
      skippedCount += 1;
      continue;
    }

    existingIds.add(id);
    toAdd.push({
      id,
      title: (typeof raw.title === 'string' && raw.title.trim()) || 'Untitled Tune',
      dateSaved:
        typeof raw.dateSaved === 'string' && raw.dateSaved
          ? raw.dateSaved
          : new Date().toISOString(),
      sourceType:
        raw.sourceType === 'midi' || raw.sourceType === 'audio/hum' || raw.sourceType === 'letters'
          ? raw.sourceType
          : 'letters',
      noteText: raw.noteText,
      noteCount: typeof raw.noteCount === 'number' ? raw.noteCount : 0,
      mode:
        raw.mode === 'full' || raw.mode === 'easy' || raw.mode === 'smart' ? raw.mode : 'smart',
      manualOffset: typeof raw.manualOffset === 'number' ? raw.manualOffset : 0,
      snapEasyAccidentals: Boolean(raw.snapEasyAccidentals),
      playbackSpeed:
        typeof raw.playbackSpeed === 'number' && raw.playbackSpeed >= 0.25 && raw.playbackSpeed <= 2.0
          ? raw.playbackSpeed
          : 1.0,
    });
  }

  const mergedSongs = [...toAdd, ...existingSongs];
  return {
    mergedSongs,
    addedCount: toAdd.length,
    skippedCount,
  };
}
