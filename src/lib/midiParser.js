import { Midi } from '@tonejs/midi';
import { midiToNoteName } from './harmonica.js';

const MELODY_KEYWORDS = [
  'melody',
  'vocal',
  'voice',
  'lead',
  'sing',
  'flute',
  'harp',
  'harmonica',
  'violin',
  'sax',
  'trumpet',
  'clarinet',
  'right',
  'solo',
  'soprano',
  'piano',
];

const ACCOMPANIMENT_KEYWORDS = ['bass', 'chord', 'pad', 'rhythm', 'left', 'accomp', 'sub'];
const PERCUSSION_KEYWORDS = ['drum', 'percussion', 'kit', 'hihat', 'hi-hat', 'snare', 'cymbal', 'timpani'];

function isPercussionTrack(track) {
  // Standard MIDI percussion channel is Channel 10 (0-indexed channel === 9)
  if (track.channel === 9) return true;
  if (track.instrument?.percussion) return true;

  const family = (track.instrument?.family || '').toLowerCase();
  if (family.includes('drum') || family.includes('percussion')) return true;

  // Also filter untagged GM percussion kits if instrument name explicitly mentions drums
  const instName = (track.instrument?.name || '').toLowerCase();
  if (instName.includes('drum') || instName.includes('percussion') || instName.includes('kit')) {
    return true;
  }

  return false;
}

function buildTrackLabel(track, originalIndex) {
  const rawName = (track.name || '').trim();
  const rawInst = (track.instrument?.name || '').trim();

  // Clean up redundant or null-byte MIDI strings
  const cleanName = rawName.replace(/\0/g, '').trim();
  const cleanInst = rawInst.replace(/\0/g, '').trim();

  let title = '';
  if (cleanName && cleanInst) {
    if (cleanName.toLowerCase() === cleanInst.toLowerCase()) {
      title = cleanName;
    } else if (cleanName.toLowerCase().includes(cleanInst.toLowerCase())) {
      title = cleanName;
    } else {
      title = `${cleanName} / ${cleanInst}`;
    }
  } else {
    title = cleanName || cleanInst || `Instrument ${originalIndex + 1}`;
  }

  const noteCount = track.notes.length;
  return `Track ${originalIndex + 1}: ${title} - ${noteCount} note${noteCount === 1 ? '' : 's'}`;
}

/**
 * Score a non-percussion MIDI track to auto-select the most likely main melody track.
 */
function scoreTrack(track) {
  if (!track.notes || track.notes.length === 0) return -1;
  if (isPercussionTrack(track)) return -1;

  const notes = track.notes;
  let score = 0;

  // Favor melodic register (C4=60 to C6=84)
  const avgMidi = notes.reduce((sum, n) => sum + n.midi, 0) / notes.length;
  if (avgMidi >= 60 && avgMidi <= 84) {
    score += 45;
  } else if (avgMidi >= 54 && avgMidi <= 92) {
    score += 24;
  } else if (avgMidi < 48) {
    score -= 25; // likely bass line
  }

  // Slightly reward higher average pitch (melody sits above accompaniment)
  score += Math.min(avgMidi, 86) * 0.35;

  // Measure monophony (ratio of unique time slices to total notes)
  const sorted = [...notes].sort((a, b) => a.time - b.time);
  let uniqueSlices = 0;
  let lastTime = -1;
  for (const n of sorted) {
    if (lastTime < 0 || n.time - lastTime > 0.045) {
      uniqueSlices += 1;
      lastTime = n.time;
    }
  }
  const monophonyRatio = uniqueSlices / notes.length;
  score += monophonyRatio * 38;

  // Reward substantial melodic activity (avoid tiny 2-note intro cues)
  score += Math.min(uniqueSlices, 120) * 0.25;
  if (uniqueSlices < 6) {
    score -= 20;
  }

  // Name & instrument heuristics
  const combinedName = `${track.name || ''} ${track.instrument?.name || ''}`.toLowerCase();
  if (MELODY_KEYWORDS.some((kw) => combinedName.includes(kw))) {
    score += 28;
  }
  if (ACCOMPANIMENT_KEYWORDS.some((kw) => combinedName.includes(kw))) {
    score -= 30;
  }
  if (PERCUSSION_KEYWORDS.some((kw) => combinedName.includes(kw))) {
    score -= 40;
  }

  return score;
}

/**
 * Extract the top melody note whenever chords occur simultaneously, preserving
 * the entire song cleanly into readable musical phrase lines without dropping notes.
 */
export function extractMelodyFromTrack(track, maxNotes = 2000) {
  if (!track || !track.notes || track.notes.length === 0) {
    return { noteText: '', extractedCount: 0, truncated: false };
  }

  const sorted = [...track.notes].sort((a, b) => {
    if (Math.abs(a.time - b.time) < 0.001) {
      return b.midi - a.midi;
    }
    return a.time - b.time;
  });

  // Keep highest note when multiple notes strike within 45ms (chord simplification)
  const melody = [];
  for (const note of sorted) {
    const prev = melody[melody.length - 1];
    if (prev && note.time - prev.time <= 0.045) {
      if (note.midi > prev.midi) {
        melody[melody.length - 1] = note;
      }
    } else {
      melody.push(note);
    }
  }

  const truncated = melody.length > maxNotes;
  const limited = truncated ? melody.slice(0, maxNotes) : melody;

  if (limited.length === 0) {
    return { noteText: '', extractedCount: 0, truncated: false };
  }

  // Estimate natural phrase breaks from silence gaps between consecutive melody notes
  const gaps = [];
  for (let i = 1; i < limited.length; i += 1) {
    const gap = limited[i].time - (limited[i - 1].time + limited[i - 1].duration);
    if (gap > 0.02) gaps.push(gap);
  }
  const avgGap = gaps.length > 0 ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0.35;
  const phraseBreakGap = Math.max(0.45, avgGap * 2.2);

  const lines = [];
  let currentLine = [];

  for (let i = 0; i < limited.length; i += 1) {
    const note = limited[i];
    if (i > 0) {
      const prev = limited[i - 1];
      const silence = note.time - (prev.time + prev.duration);
      if ((silence >= phraseBreakGap && currentLine.length >= 3) || currentLine.length >= 12) {
        lines.push(currentLine.join(' '));
        currentLine = [];
      }
    }
    currentLine.push(midiToNoteName(note.midi));
  }

  if (currentLine.length > 0) {
    lines.push(currentLine.join(' '));
  }

  return {
    noteText: lines.join('\n'),
    extractedCount: limited.length,
    truncated,
  };
}

/**
 * Parse a .mid ArrayBuffer using @tonejs/midi.
 * Filters out percussion/drum tracks (channel 10), lists all instrument tracks
 * in original track order, and auto-selects the highest-scoring melody track.
 */
export function parseMidiArrayBuffer(arrayBuffer, fileName = 'Uploaded MIDI') {
  const midi = new Midi(arrayBuffer);

  let ignoredPercussionCount = 0;
  const instrumentTracks = [];

  midi.tracks.forEach((track, idx) => {
    if (!track.notes || track.notes.length === 0) return;
    if (isPercussionTrack(track)) {
      ignoredPercussionCount += 1;
      return;
    }

    const extracted = extractMelodyFromTrack(track);
    instrumentTracks.push({
      index: idx,
      label: buildTrackLabel(track, idx),
      name: track.name?.trim() || track.instrument?.name?.trim() || `Track ${idx + 1}`,
      instrument: track.instrument?.name || 'Instrument',
      channel: track.channel + 1, // 1-based MIDI channel display
      noteCount: track.notes.length,
      melodyNoteCount: extracted.extractedCount,
      truncated: extracted.truncated,
      noteText: extracted.noteText,
      score: scoreTrack(track),
    });
  });

  if (instrumentTracks.length === 0) {
    throw new Error(
      ignoredPercussionCount > 0
        ? 'Only percussion/drum tracks were found in this MIDI file. Please upload a file with a melodic instrument track.'
        : 'No instrument tracks with notes were found in this MIDI file.'
    );
  }

  // Pick the highest-scoring melody track while keeping dropdown ordered by track number
  const bestTrack = instrumentTracks.reduce(
    (best, curr) => (curr.score > best.score ? curr : best),
    instrumentTracks[0]
  );

  return {
    fileName,
    songName: midi.name?.trim() || fileName.replace(/\.(mid|midi)$/i, ''),
    ignoredPercussionCount,
    tracks: instrumentTracks,
    selectedTrackIndex: bestTrack.index,
    noteText: bestTrack.noteText,
  };
}
