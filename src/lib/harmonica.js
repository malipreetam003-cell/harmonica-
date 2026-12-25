// Standard 10-Hole Key of C Diatonic Harmonica (Richter tuning)
// Full chromatic coverage (C4–C#7) including Natural Blow/Draw, Draw Bends, Blow Bends, and Overblows/Overdraws.

export const HARMONICA_HOLES = [
  { hole: 1, blow: { note: 'C4', midi: 60, tab: '1' }, draw: { note: 'D4', midi: 62, tab: '-1' } },
  { hole: 2, blow: { note: 'E4', midi: 64, tab: '2' }, draw: { note: 'G4', midi: 67, tab: '-2' } },
  { hole: 3, blow: { note: 'G4', midi: 67, tab: '3' }, draw: { note: 'B4', midi: 71, tab: '-3' } },
  { hole: 4, blow: { note: 'C5', midi: 72, tab: '4' }, draw: { note: 'D5', midi: 74, tab: '-4' } },
  { hole: 5, blow: { note: 'E5', midi: 76, tab: '5' }, draw: { note: 'F5', midi: 77, tab: '-5' } },
  { hole: 6, blow: { note: 'G5', midi: 79, tab: '6' }, draw: { note: 'A5', midi: 81, tab: '-6' } },
  { hole: 7, blow: { note: 'C6', midi: 84, tab: '7' }, draw: { note: 'B5', midi: 83, tab: '-7' } },
  { hole: 8, blow: { note: 'E6', midi: 88, tab: '8' }, draw: { note: 'D6', midi: 86, tab: '-8' } },
  { hole: 9, blow: { note: 'G6', midi: 91, tab: '9' }, draw: { note: 'F6', midi: 89, tab: '-9' } },
  { hole: 10, blow: { note: 'C7', midi: 96, tab: '10' }, draw: { note: 'A6', midi: 93, tab: '-10' } },
];

// Full bends and overbends specification for Richter Key of C
export const HARMONICA_BENDS = [
  // Draw Bends (Purple ↓)
  {
    midi: 61,
    hole: 1,
    category: 'draw-bend',
    breath: 'draw',
    tab: "-1'",
    displayTab: "-1'↓",
    note: 'C#4/Db4',
    shortNote: 'C#4',
    bendSteps: 1,
    easyBend: false,
    description: 'Hole 1 Draw, half-step bend',
  },
  {
    midi: 65,
    hole: 2,
    category: 'draw-bend',
    breath: 'draw',
    tab: "-2''",
    displayTab: "-2''↓",
    note: 'F4',
    shortNote: 'F4',
    bendSteps: 2,
    easyBend: true,
    description: 'Hole 2 Draw, whole-step bend',
  },
  {
    midi: 66,
    hole: 2,
    category: 'draw-bend',
    breath: 'draw',
    tab: "-2'",
    displayTab: "-2'↓",
    note: 'F#4/Gb4',
    shortNote: 'F#4',
    bendSteps: 1,
    easyBend: false,
    description: 'Hole 2 Draw, half-step bend',
  },
  {
    midi: 68,
    hole: 3,
    category: 'draw-bend',
    breath: 'draw',
    tab: "-3'''",
    displayTab: "-3'''↓",
    note: 'G#4/Ab4',
    shortNote: 'G#4',
    bendSteps: 3,
    easyBend: false,
    description: 'Hole 3 Draw, 1.5-step bend',
  },
  {
    midi: 69,
    hole: 3,
    category: 'draw-bend',
    breath: 'draw',
    tab: "-3''",
    displayTab: "-3''↓",
    note: 'A4',
    shortNote: 'A4',
    bendSteps: 2,
    easyBend: true,
    description: 'Hole 3 Draw, whole-step bend',
  },
  {
    midi: 70,
    hole: 3,
    category: 'draw-bend',
    breath: 'draw',
    tab: "-3'",
    displayTab: "-3'↓",
    note: 'A#4/Bb4',
    shortNote: 'Bb4',
    bendSteps: 1,
    easyBend: false,
    description: 'Hole 3 Draw, half-step bend',
  },
  {
    midi: 73,
    hole: 4,
    category: 'draw-bend',
    breath: 'draw',
    tab: "-4'",
    displayTab: "-4'↓",
    note: 'C#5/Db5',
    shortNote: 'C#5',
    bendSteps: 1,
    easyBend: true,
    description: 'Hole 4 Draw, half-step bend',
  },
  {
    midi: 80,
    hole: 6,
    category: 'draw-bend',
    breath: 'draw',
    tab: "-6'",
    displayTab: "-6'↓",
    note: 'G#5/Ab5',
    shortNote: 'G#5',
    bendSteps: 1,
    easyBend: false,
    description: 'Hole 6 Draw, half-step bend',
  },

  // Blow Bends (Teal ↑)
  {
    midi: 87,
    hole: 8,
    category: 'blow-bend',
    breath: 'blow',
    tab: "8'",
    displayTab: "8'↑",
    note: 'D#6/Eb6',
    shortNote: 'Eb6',
    bendSteps: 1,
    easyBend: false,
    description: 'Hole 8 Blow, half-step bend',
  },
  {
    midi: 90,
    hole: 9,
    category: 'blow-bend',
    breath: 'blow',
    tab: "9'",
    displayTab: "9'↑",
    note: 'F#6/Gb6',
    shortNote: 'F#6',
    bendSteps: 1,
    easyBend: false,
    description: 'Hole 9 Blow, half-step bend',
  },
  {
    midi: 94,
    hole: 10,
    category: 'blow-bend',
    breath: 'blow',
    tab: "10''",
    displayTab: "10''↑",
    note: 'A#6/Bb6',
    shortNote: 'Bb6',
    bendSteps: 2,
    easyBend: false,
    description: 'Hole 10 Blow, whole-step bend',
  },
  {
    midi: 95,
    hole: 10,
    category: 'blow-bend',
    breath: 'blow',
    tab: "10'",
    displayTab: "10'↑",
    note: 'B6',
    shortNote: 'B6',
    bendSteps: 1,
    easyBend: false,
    description: 'Hole 10 Blow, half-step bend',
  },

  // Overblows / Overdraws (Red ob/od — fallback for otherwise unplayable notes)
  {
    midi: 63,
    hole: 1,
    category: 'overbend',
    breath: 'blow',
    tab: '1ob',
    displayTab: '1ob',
    note: 'D#4/Eb4',
    shortNote: 'Eb4',
    bendSteps: 0,
    easyBend: false,
    description: 'Hole 1 Overblow (advanced)',
  },
  {
    midi: 75,
    hole: 4,
    category: 'overbend',
    breath: 'blow',
    tab: '4ob',
    displayTab: '4ob',
    note: 'D#5/Eb5',
    shortNote: 'Eb5',
    bendSteps: 0,
    easyBend: false,
    description: 'Hole 4 Overblow (advanced)',
  },
  {
    midi: 78,
    hole: 5,
    category: 'overbend',
    breath: 'blow',
    tab: '5ob',
    displayTab: '5ob',
    note: 'F#5/Gb5',
    shortNote: 'F#5',
    bendSteps: 0,
    easyBend: false,
    description: 'Hole 5 Overblow (advanced)',
  },
  {
    midi: 82,
    hole: 6,
    category: 'overbend',
    breath: 'blow',
    tab: '6ob',
    displayTab: '6ob',
    note: 'A#5/Bb5',
    shortNote: 'Bb5',
    bendSteps: 0,
    easyBend: false,
    description: 'Hole 6 Overblow (advanced)',
  },
  {
    midi: 85,
    hole: 7,
    category: 'overbend',
    breath: 'draw',
    tab: '7od',
    displayTab: '7od',
    note: 'C#6/Db6',
    shortNote: 'C#6',
    bendSteps: 0,
    easyBend: false,
    description: 'Hole 7 Overdraw (advanced)',
  },
  {
    midi: 92,
    hole: 9,
    category: 'overbend',
    breath: 'draw',
    tab: '9od',
    displayTab: '9od',
    note: 'G#6/Ab6',
    shortNote: 'G#6',
    bendSteps: 0,
    easyBend: false,
    description: 'Hole 9 Overdraw (advanced)',
  },
  {
    midi: 97,
    hole: 10,
    category: 'overbend',
    breath: 'draw',
    tab: '10od',
    displayTab: '10od',
    note: 'C#7/Db7',
    shortNote: 'C#7',
    bendSteps: 0,
    easyBend: false,
    description: 'Hole 10 Overdraw (advanced)',
  },
];

export const MIN_HARMONICA_MIDI = 60; // C4
export const MAX_HARMONICA_MIDI = 97; // C#7 (10od)
export const MAX_NATURAL_MIDI = 96; // C7 (10↑)

// Lookup maps:
// 1. NATURAL_MIDI_TO_TAB: natural blow & draw notes only
// 2. FULL_MIDI_TO_TAB: all 38 chromatic notes (C4–C#7) with priority:
//    Natural Blow/Draw > Draw Bends > Blow Bends > Overblows/Overdraws
const NATURAL_MIDI_TO_TAB = new Map();
const FULL_MIDI_TO_TAB = new Map();

// Register all Blow notes first so G4 (MIDI 67) defaults to 3 Blow (beginner-friendly)
// with -2 Draw recorded as an alternate tab.
for (const item of HARMONICA_HOLES) {
  if (!NATURAL_MIDI_TO_TAB.has(item.blow.midi)) {
    const entry = {
      hole: item.hole,
      category: 'blow',
      breath: 'blow',
      tab: item.blow.tab,
      displayTab: `${item.blow.tab}↑`,
      note: item.blow.note,
      shortNote: item.blow.note,
      midi: item.blow.midi,
      isNatural: true,
      isBend: false,
      easyBend: false,
      inSweetSpot: item.hole >= 4 && item.hole <= 7,
      altTab: item.blow.midi === 67 ? '-2↓' : null,
      description: `Hole ${item.hole} Blow (exhale)`,
    };
    NATURAL_MIDI_TO_TAB.set(item.blow.midi, entry);
    FULL_MIDI_TO_TAB.set(item.blow.midi, entry);
  }
}

for (const item of HARMONICA_HOLES) {
  if (!NATURAL_MIDI_TO_TAB.has(item.draw.midi)) {
    const entry = {
      hole: item.hole,
      category: 'draw',
      breath: 'draw',
      tab: item.draw.tab,
      displayTab: `${item.draw.tab}↓`,
      note: item.draw.note,
      shortNote: item.draw.note,
      midi: item.draw.midi,
      isNatural: true,
      isBend: false,
      easyBend: false,
      inSweetSpot: item.hole >= 4 && item.hole <= 7,
      altTab: null,
      description: `Hole ${item.hole} Draw (inhale)`,
    };
    NATURAL_MIDI_TO_TAB.set(item.draw.midi, entry);
    FULL_MIDI_TO_TAB.set(item.draw.midi, entry);
  }
}

for (const bend of HARMONICA_BENDS) {
  if (!FULL_MIDI_TO_TAB.has(bend.midi)) {
    FULL_MIDI_TO_TAB.set(bend.midi, {
      ...bend,
      isNatural: false,
      isBend: true,
      inSweetSpot: bend.hole >= 4 && bend.hole <= 7,
      altTab: null,
    });
  }
}

// Helper to get bends belonging to a specific hole (for interactive harmonica detail bar)
export function getBendsForHole(holeNumber) {
  return HARMONICA_BENDS.filter((b) => b.hole === holeNumber);
}

const NOTE_OFFSETS = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NATURAL_MIDI_LIST = Array.from(NATURAL_MIDI_TO_TAB.keys()).sort((a, b) => a - b);

export function midiToFrequency(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteName(midi) {
  const pitchClass = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${SHARP_NAMES[pitchClass]}${octave}`;
}

export function noteNameToMidi(noteToken, defaultOctave = 5) {
  const match = /^([A-Ga-g])([#♯b♭]?)(-?\d)?$/.exec(noteToken.trim());
  if (!match) return null;

  const letter = match[1].toUpperCase();
  const accidental = match[2];
  const octave = match[3] !== undefined ? parseInt(match[3], 10) : defaultOctave;

  let semitone = NOTE_OFFSETS[letter];
  if (accidental === '#' || accidental === '♯') semitone += 1;
  if (accidental === 'b' || accidental === '♭') semitone -= 1;

  const midi = (octave + 1) * 12 + semitone;
  if (midi < 0 || midi > 127) return null;

  return {
    midi,
    hasExplicitOctave: match[3] !== undefined,
    normalizedName: midiToNoteName(midi),
    originalToken: noteToken.trim(),
  };
}

/**
 * Fold an outlier MIDI note by octaves into C4–C7 (60–96) so no note is dropped.
 */
export function foldMidiIntoHarmonicaRange(midi) {
  let adjusted = midi;
  let octaveFold = 0;
  while (adjusted < MIN_HARMONICA_MIDI) {
    adjusted += 12;
    octaveFold += 1;
  }
  while (adjusted > MAX_HARMONICA_MIDI) {
    adjusted -= 12;
    octaveFold -= 1;
  }
  return { midi: adjusted, octaveFold };
}

/**
 * Find the nearest natural (unbent) harmonica note to a given MIDI pitch.
 * In Easy Mode, optionally prefer holes 4–7 when equidistant.
 */
export function findNearestNaturalTab(midi) {
  let bestMidi = NATURAL_MIDI_LIST[0];
  let bestDist = Infinity;

  for (const candidate of NATURAL_MIDI_LIST) {
    const dist = Math.abs(candidate - midi);
    if (dist < bestDist) {
      bestDist = dist;
      bestMidi = candidate;
    } else if (dist === bestDist) {
      const candEntry = NATURAL_MIDI_TO_TAB.get(candidate);
      const bestEntry = NATURAL_MIDI_TO_TAB.get(bestMidi);
      if (candEntry.inSweetSpot && !bestEntry.inSweetSpot) {
        bestMidi = candidate;
      }
    }
  }

  return NATURAL_MIDI_TO_TAB.get(bestMidi);
}

/**
 * Look up a single MIDI pitch on the 10-hole C harmonica.
 * Supports modes: 'full', 'easy', 'smart'.
 */
export function lookupHarmonicaTab(midi, { mode = 'full', snapEasyAccidentals = false } = {}) {
  const { midi: rangedMidi, octaveFold } = foldMidiIntoHarmonicaRange(midi);
  const fullEntry = FULL_MIDI_TO_TAB.get(rangedMidi);

  if (mode === 'easy') {
    if (fullEntry && fullEntry.isNatural) {
      return {
        playable: true,
        ...fullEntry,
        midi: rangedMidi,
        noteName: midiToNoteName(rangedMidi),
        octaveFold,
        flaggedEasy: false,
        snappedFrom: null,
        nearestNatural: null,
      };
    }

    const nearest = findNearestNaturalTab(rangedMidi);

    if (snapEasyAccidentals) {
      return {
        playable: true,
        ...nearest,
        midi: nearest.midi,
        noteName: nearest.note,
        octaveFold,
        flaggedEasy: true,
        snappedFrom: midiToNoteName(rangedMidi),
        nearestNatural: nearest,
        description: `Snapped ${midiToNoteName(rangedMidi)} → nearest natural ${nearest.displayTab} (${nearest.note})`,
      };
    }

    // Flag stray sharp/flat cleanly without breaking, showing its real tab & easy alternative
    return {
      playable: true,
      ...fullEntry,
      midi: rangedMidi,
      noteName: midiToNoteName(rangedMidi),
      octaveFold,
      flaggedEasy: true,
      snappedFrom: null,
      nearestNatural: nearest,
      description: `${fullEntry.description} · Easy alt: ${nearest.displayTab} (${nearest.note})`,
    };
  }

  // Mode 1 ('full') and Mode 3 ('smart') map every single note chromatically across all 10 holes
  return {
    playable: true,
    ...fullEntry,
    midi: rangedMidi,
    noteName: midiToNoteName(rangedMidi),
    octaveFold,
    flaggedEasy: false,
    snappedFrom: null,
    nearestNatural: null,
  };
}

/**
 * Parse multiline text of note letters (e.g. "C D E F G" or "C5 E5 G5 | A5 G5")
 * into structured lines of tokens.
 */
export function parseNoteText(text, defaultOctave = 5) {
  if (!text || !text.trim()) return [];

  const rawLines = text.split(/\r?\n/);
  const parsedLines = [];

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const pieces = trimmed
      .replace(/\|/g, ' | ')
      .split(/[\s,;]+/)
      .filter(Boolean);

    const items = [];
    for (const token of pieces) {
      if (token === '|') {
        items.push({ type: 'divider' });
        continue;
      }

      const parsed = noteNameToMidi(token, defaultOctave);
      if (parsed) {
        items.push({
          type: 'note',
          midi: parsed.midi,
          noteName: parsed.normalizedName,
          originalToken: parsed.originalToken,
          hasExplicitOctave: parsed.hasExplicitOctave,
        });
      }
    }

    if (items.length > 0) {
      parsedLines.push(items);
    }
  }

  return parsedLines;
}

function extractFlatMidiNumbers(parsedLines) {
  const midiNotes = [];
  for (const line of parsedLines) {
    for (const item of line) {
      if (item.type === 'note') {
        midiNotes.push(item.midi);
      }
    }
  }
  return midiNotes;
}

/**
 * Mode 1: Full Range + Bends (Original Key)
 * Keeps the exact original key — only shifts by full octaves (multiples of 12)
 * when notes fall outside the harmonica's C4–C7 range.
 */
export function computeOriginalKeyOctaveShift(parsedLines) {
  const midiNotes = extractFlatMidiNumbers(parsedLines);
  if (midiNotes.length === 0) return { shift: 0, reason: 'No notes to shift' };

  const allInRangeAtZero = midiNotes.every(
    (m) => m >= MIN_HARMONICA_MIDI && m <= MAX_HARMONICA_MIDI
  );
  if (allInRangeAtZero) {
    return {
      shift: 0,
      reason: 'Original key preserved (all notes fit within C4–C7)',
    };
  }

  let best = null;
  for (let oct = -4; oct <= 4; oct += 1) {
    const delta = oct * 12;
    let inRange = 0;
    let naturalCount = 0;
    let overbendCount = 0;
    let distFromCenter = 0;

    for (const m of midiNotes) {
      const shifted = m + delta;
      if (shifted >= MIN_HARMONICA_MIDI && shifted <= MAX_HARMONICA_MIDI) {
        inRange += 1;
        const entry = FULL_MIDI_TO_TAB.get(shifted);
        if (entry?.isNatural) naturalCount += 1;
        if (entry?.category === 'overbend') overbendCount += 1;
      }
      distFromCenter += Math.abs(shifted - 76); // E5 center of harmonica
    }

    const avgDist = distFromCenter / midiNotes.length;
    const score = inRange * 100 + naturalCount * 4 - overbendCount * 6 - avgDist * 0.5 - Math.abs(oct) * 1.5;

    if (!best || score > best.score) {
      best = { shift: delta, inRange, score };
    }
  }

  const octaves = best.shift / 12;
  const sign = best.shift > 0 ? '+' : '';
  return {
    shift: best.shift,
    reason:
      best.shift === 0
        ? 'Original key preserved'
        : `Shifted ${sign}${best.shift} semitones (${sign}${octaves} octave${Math.abs(octaves) === 1 ? '' : 's'}) to fit C4–C7 · Original key preserved`,
  };
}

/**
 * Mode 2: Easy Mode (Key of C, Holes 4–7)
 * Auto-transposes into Key of C, strongly prioritizing unbent natural notes in holes 4–7.
 */
export function computeEasyModeShift(parsedLines) {
  const midiNotes = extractFlatMidiNumbers(parsedLines);
  if (midiNotes.length === 0) return { shift: 0, reason: 'No notes to shift' };

  const sorted = [...midiNotes].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const approxCenterShift = Math.round((78 - median) / 12) * 12;

  let best = null;

  for (let delta = approxCenterShift - 24; delta <= approxCenterShift + 24; delta += 1) {
    let naturalCount = 0;
    let sweetSpotCount = 0;
    let inRangeCount = 0;

    for (const m of midiNotes) {
      const shifted = m + delta;
      if (shifted >= MIN_HARMONICA_MIDI && shifted <= MAX_NATURAL_MIDI) {
        inRangeCount += 1;
      }
      const entry = NATURAL_MIDI_TO_TAB.get(shifted);
      if (entry) {
        naturalCount += 1;
        if (entry.inSweetSpot) sweetSpotCount += 1;
      }
    }

    const score =
      naturalCount * 100 +
      sweetSpotCount * 45 +
      inRangeCount * 10 -
      Math.abs(delta) * 0.35;

    if (!best || score > best.score) {
      best = { shift: delta, naturalCount, sweetSpotCount, score };
    }
  }

  const sign = best.shift > 0 ? '+' : '';
  const pctSweet = Math.round((best.sweetSpotCount / midiNotes.length) * 100);
  return {
    shift: best.shift,
    reason:
      best.shift === 0
        ? `Already in optimal Key of C (${pctSweet}% in holes 4–7)`
        : `Shifted ${sign}${best.shift} semitone${Math.abs(best.shift) === 1 ? '' : 's'} into Key of C (${pctSweet}% in holes 4–7)`,
  };
}

/**
 * Mode 3: Smart Natural Fit (Best Playability)
 * Tests all 12 semitone transpositions across the full 10 holes, rewarding natural
 * blow/draw notes and easy draw bends (-2'', -3'', -4'), while heavily penalizing
 * overbends and high blow bends.
 */
export function computeSmartNaturalShift(parsedLines) {
  const midiNotes = extractFlatMidiNumbers(parsedLines);
  if (midiNotes.length === 0) return { shift: 0, reason: 'No notes to shift' };

  const sorted = [...midiNotes].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const approxCenterShift = Math.round((76 - median) / 12) * 12;

  let best = null;

  // Evaluates all 12 pitch classes across ±2 octaves around the harmonica center
  for (let delta = approxCenterShift - 24; delta <= approxCenterShift + 24; delta += 1) {
    let score = 0;
    let naturalCount = 0;
    let drawBendCount = 0;
    let blowBendCount = 0;
    let overbendCount = 0;
    let outOfRangeCount = 0;

    for (const m of midiNotes) {
      const shifted = m + delta;
      if (shifted < MIN_HARMONICA_MIDI || shifted > MAX_HARMONICA_MIDI) {
        outOfRangeCount += 1;
        score -= 45;
        continue;
      }

      const entry = FULL_MIDI_TO_TAB.get(shifted);
      if (!entry) {
        outOfRangeCount += 1;
        score -= 45;
        continue;
      }

      if (entry.isNatural) {
        naturalCount += 1;
        score += entry.inSweetSpot ? 12 : 10;
      } else if (entry.category === 'draw-bend') {
        drawBendCount += 1;
        if (entry.easyBend) {
          // Reward easy, musical draw bends (-2'', -3'', -4')
          score += 5;
        } else if (entry.bendSteps === 3) {
          // -3''' is trickier than half/whole step bends
          score -= 2;
        } else {
          score += 1;
        }
      } else if (entry.category === 'blow-bend') {
        blowBendCount += 1;
        score -= 16;
      } else if (entry.category === 'overbend') {
        overbendCount += 1;
        score -= 30;
      }
    }

    // Gentle tie-breaker favoring minimal transposition distance
    score -= Math.abs(delta) * 0.08;

    if (!best || score > best.score) {
      best = {
        shift: delta,
        score,
        naturalCount,
        drawBendCount,
        blowBendCount,
        overbendCount,
        outOfRangeCount,
      };
    }
  }

  const sign = best.shift > 0 ? '+' : '';
  return {
    shift: best.shift,
    reason:
      best.shift === 0
        ? 'Original key is already the best natural fit (0 semitones)'
        : `Shifted ${sign}${best.shift} semitone${Math.abs(best.shift) === 1 ? '' : 's'} for best fit`,
  };
}

/**
 * Compute recommended shift for any of the 3 modes.
 */
export function computeAutoShiftForMode(parsedLines, mode) {
  if (mode === 'easy') return computeEasyModeShift(parsedLines);
  if (mode === 'smart') return computeSmartNaturalShift(parsedLines);
  return computeOriginalKeyOctaveShift(parsedLines);
}

/**
 * Convert parsed note lines into harmonica tab items with full category stats and bend legend.
 */
export function convertLinesToTabs(
  parsedLines,
  semitoneShift = 0,
  { mode = 'full', snapEasyAccidentals = false } = {}
) {
  let totalNotes = 0;
  let naturalNotes = 0;
  let sweetSpotNotes = 0;
  let drawBendNotes = 0;
  let blowBendNotes = 0;
  let overbendNotes = 0;
  let flaggedEasyNotes = 0;
  let octaveFoldedNotes = 0;
  let noteIndex = 0;

  const usedBendsMap = new Map();

  const lines = parsedLines.map((line) =>
    line.map((item) => {
      if (item.type === 'divider') return item;

      const shiftedMidi = Math.max(0, Math.min(127, item.midi + semitoneShift));
      const tabInfo = lookupHarmonicaTab(shiftedMidi, { mode, snapEasyAccidentals });

      totalNotes += 1;
      if (tabInfo.isNatural) naturalNotes += 1;
      if (tabInfo.inSweetSpot && tabInfo.isNatural) sweetSpotNotes += 1;
      if (tabInfo.category === 'draw-bend') drawBendNotes += 1;
      if (tabInfo.category === 'blow-bend') blowBendNotes += 1;
      if (tabInfo.category === 'overbend') overbendNotes += 1;
      if (tabInfo.flaggedEasy) flaggedEasyNotes += 1;
      if (tabInfo.octaveFold !== 0) octaveFoldedNotes += 1;

      if (tabInfo.isBend && !usedBendsMap.has(tabInfo.tab)) {
        usedBendsMap.set(tabInfo.tab, {
          tab: tabInfo.tab,
          displayTab: tabInfo.displayTab,
          category: tabInfo.category,
          note: tabInfo.note,
          description: tabInfo.description,
          hole: tabInfo.hole,
          midi: tabInfo.midi,
          breath: tabInfo.breath,
        });
      }

      const currentIndex = noteIndex;
      noteIndex += 1;

      return {
        type: 'note',
        index: currentIndex,
        originalMidi: item.midi,
        shiftedMidi,
        ...tabInfo,
      };
    })
  );

  // Sort bend legend by hole number then MIDI pitch
  const usedBends = Array.from(usedBendsMap.values()).sort((a, b) => a.midi - b.midi);

  return {
    lines,
    usedBends,
    stats: {
      totalNotes,
      naturalNotes,
      sweetSpotNotes,
      drawBendNotes,
      blowBendNotes,
      overbendNotes,
      flaggedEasyNotes,
      octaveFoldedNotes,
    },
  };
}
