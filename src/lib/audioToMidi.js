import { midiToNoteName } from './harmonica.js';

const TARGET_SAMPLE_RATE = 22050;
const MAX_ANALYSIS_SECONDS = 45;

let cachedBasicPitchPromise = null;
let cachedModulePromise = null;

function getModelUrl() {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}basic-pitch-model/model.json`;
}

async function loadBasicPitchLibraryAndModel() {
  if (!cachedModulePromise) {
    cachedModulePromise = import('@spotify/basic-pitch');
  }
  const mod = await cachedModulePromise;

  if (!cachedBasicPitchPromise) {
    const modelUrl = getModelUrl();
    cachedBasicPitchPromise = Promise.resolve(new mod.BasicPitch(modelUrl));
  }
  const basicPitch = await cachedBasicPitchPromise;
  return { mod, basicPitch };
}

/**
 * Decode an uploaded audio File or recorded Blob and resample it to 22,050 Hz mono
 * using Web Audio API's OfflineAudioContext.
 */
export async function decodeAndResampleTo22050Mono(blobOrFile) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error('Web Audio API is not supported in this browser.');
  }

  const arrayBuffer = await blobOrFile.arrayBuffer();
  const decodeCtx = new AudioContextClass();

  let decoded;
  try {
    decoded = await decodeCtx.decodeAudioData(arrayBuffer.slice(0));
  } catch {
    throw new Error('Could not decode this audio file. Please try a standard .mp3 or .wav file.');
  } finally {
    if (decodeCtx.state !== 'closed') {
      await decodeCtx.close().catch(() => {});
    }
  }

  if (!decoded || decoded.duration <= 0) {
    throw new Error('The audio clip appears to be empty.');
  }

  const wasTrimmed = decoded.duration > MAX_ANALYSIS_SECONDS;
  const analyzeDuration = Math.min(decoded.duration, MAX_ANALYSIS_SECONDS);
  const targetFrameCount = Math.max(1, Math.ceil(analyzeDuration * TARGET_SAMPLE_RATE));

  // OfflineAudioContext with 1 channel automatically downmixes stereo/multi-channel to mono
  // and resamples cleanly to 22,050 Hz.
  const offlineCtx = new OfflineAudioContext(1, targetFrameCount, TARGET_SAMPLE_RATE);
  const source = offlineCtx.createBufferSource();
  source.buffer = decoded;
  source.connect(offlineCtx.destination);
  source.start(0, 0, analyzeDuration);

  const resampledBuffer = await offlineCtx.startRendering();

  return {
    audioBuffer: resampledBuffer,
    durationSeconds: analyzeDuration,
    originalDurationSeconds: decoded.duration,
    wasTrimmed,
  };
}

/**
 * Convert detected Basic Pitch note events into clean monophonic melody lines
 * suitable for the 3-mode harmonica tab engine.
 */
function formatDetectedNotesToText(notes, minDurationSeconds = 0.1) {
  const rawTotal = notes.length;

  // 1. Filter out tiny noise notes under 100ms
  const durationFiltered = notes.filter((n) => n.durationSeconds >= minDurationSeconds);
  const filteredOutCount = rawTotal - durationFiltered.length;

  if (durationFiltered.length === 0) {
    return {
      noteText: '',
      noteCount: 0,
      filteredOutCount,
    };
  }

  // 2. Sort chronologically; for simultaneous detections, prefer stronger amplitude then higher pitch
  const sorted = [...durationFiltered].sort((a, b) => {
    if (Math.abs(a.startTimeSeconds - b.startTimeSeconds) < 0.01) {
      if (Math.abs(b.amplitude - a.amplitude) > 0.08) {
        return b.amplitude - a.amplitude;
      }
      return b.pitchMidi - a.pitchMidi;
    }
    return a.startTimeSeconds - b.startTimeSeconds;
  });

  // 3. Deduplicate near-simultaneous overtone/chord detections (within 55ms)
  const melody = [];
  for (const note of sorted) {
    const prev = melody[melody.length - 1];
    if (prev && note.startTimeSeconds - prev.startTimeSeconds <= 0.055) {
      if (note.amplitude > prev.amplitude + 0.08) {
        melody[melody.length - 1] = note;
      }
    } else {
      melody.push(note);
    }
  }

  // 4. Group into readable musical phrases based on pauses
  const gaps = [];
  for (let i = 1; i < melody.length; i += 1) {
    const gap = melody[i].startTimeSeconds - (melody[i - 1].startTimeSeconds + melody[i - 1].durationSeconds);
    if (gap > 0.02) gaps.push(gap);
  }
  const avgGap = gaps.length > 0 ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0.35;
  const phraseBreakGap = Math.max(0.45, avgGap * 2.1);

  const lines = [];
  let currentLine = [];

  for (let i = 0; i < melody.length; i += 1) {
    const note = melody[i];
    if (i > 0) {
      const prev = melody[i - 1];
      const silence = note.startTimeSeconds - (prev.startTimeSeconds + prev.durationSeconds);
      if ((silence >= phraseBreakGap && currentLine.length >= 3) || currentLine.length >= 10) {
        lines.push(currentLine.join(' '));
        currentLine = [];
      }
    }
    currentLine.push(midiToNoteName(Math.round(note.pitchMidi)));
  }

  if (currentLine.length > 0) {
    lines.push(currentLine.join(' '));
  }

  return {
    noteText: lines.join('\n'),
    noteCount: melody.length,
    filteredOutCount,
  };
}

/**
 * End-to-end client-side Audio / Hum to Notes pipeline using Spotify Basic Pitch.
 */
export async function transcribeAudioToNotes(
  blobOrFile,
  {
    onProgress,
    sensitivity = 'balanced',
    minDurationSeconds = 0.1,
  } = {}
) {
  const report = (stage, percent) => {
    if (typeof onProgress === 'function') {
      onProgress({ stage, percent: Math.max(0, Math.min(100, Math.round(percent))) });
    }
  };

  report('Decoding & resampling audio to 22,050 Hz mono...', 8);
  const { audioBuffer, durationSeconds, wasTrimmed } = await decodeAndResampleTo22050Mono(blobOrFile);

  report('Loading Basic Pitch neural model...', 20);
  const { mod, basicPitch } = await loadBasicPitchLibraryAndModel();

  const frames = [];
  const onsets = [];
  const contours = [];

  report('Analyzing pitch with Basic Pitch...', 28);
  await basicPitch.evaluateModel(
    audioBuffer,
    (f, o, c) => {
      frames.push(...f);
      onsets.push(...o);
      contours.push(...c);
    },
    (pct) => {
      // Map model progress (0..1) into UI progress (28..92)
      report('Analyzing pitch with Basic Pitch...', 28 + pct * 64);
    }
  );

  report('Filtering noise (<100ms) & extracting melody notes...', 95);

  const thresholds = {
    sensitive: { onset: 0.35, frame: 0.25 },
    balanced: { onset: 0.48, frame: 0.32 },
    strict: { onset: 0.6, frame: 0.42 },
  }[sensitivity] || { onset: 0.48, frame: 0.32 };

  // minNoteLen=8 frames (~93ms) before exact 100ms filter; frequency range C2 (65 Hz) – C#7 (2250 Hz)
  const rawNotes = mod.outputToNotesPoly(
    frames,
    onsets,
    thresholds.onset,
    thresholds.frame,
    8,
    true,
    2250,
    65
  );
  const notesWithBends = mod.addPitchBendsToNoteEvents(contours, rawNotes);
  const timedNotes = mod.noteFramesToTime(notesWithBends);

  const { noteText, noteCount, filteredOutCount } = formatDetectedNotesToText(
    timedNotes,
    minDurationSeconds
  );

  report('Done!', 100);

  if (noteCount === 0) {
    throw new Error(
      'No clear musical notes (≥100ms) were detected. Try humming louder or switching sensitivity to "More Sensitive".'
    );
  }

  return {
    noteText,
    noteCount,
    filteredOutCount,
    durationSeconds,
    wasTrimmed,
  };
}
