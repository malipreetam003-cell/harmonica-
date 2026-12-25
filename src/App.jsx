import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Music,
  Sparkles,
  RotateCcw,
  Trash2,
  ArrowUp,
  ArrowDown,
  Minus,
  Plus,
  SlidersHorizontal,
  Compass,
  Feather,
  Wand2,
  Type,
  FileMusic,
  Mic,
  Bookmark,
} from 'lucide-react';
import HarmonicaVisual from './components/HarmonicaVisual';
import MidiUploader from './components/MidiUploader';
import AudioHumTab from './components/AudioHumTab';
import TabDisplay from './components/TabDisplay';
import PlaybackBar from './components/PlaybackBar';
import LibraryDrawer from './components/LibraryDrawer';
import PaperSheetModal from './components/PaperSheetModal';
import { PRESET_SONGS } from './data/presets';
import {
  parseNoteText,
  convertLinesToTabs,
  computeAutoShiftForMode,
} from './lib/harmonica';
import { playHarmonicaNote } from './lib/audio';
import {
  loadSavedSongs,
  persistSavedSongs,
  createSavedSongEntry,
} from './lib/songLibrary';

const BASE_STEP_MS = 460;

const INPUT_TABS = [
  { id: 'letters', label: 'Letter Notes', icon: Type },
  { id: 'midi', label: 'MIDI File (.mid)', icon: FileMusic },
  { id: 'audio', label: 'Audio / Hum to Tabs', icon: Mic },
];

const TRANSCRIPTION_MODES = [
  {
    id: 'full',
    title: 'Full Range + Bends',
    subtitle: 'Original Key · All 10 holes',
    description:
      'Keeps the original key (octave-shifts only if outside C4–C7) using all bends & overbends.',
    icon: Compass,
  },
  {
    id: 'easy',
    title: 'Easy Mode',
    subtitle: 'Key of C · Holes 4–7',
    description:
      'Transposes into Key of C prioritizing natural unbent notes in holes 4–7.',
    icon: Feather,
  },
  {
    id: 'smart',
    title: 'Smart Natural Fit',
    subtitle: 'Best Playability · Auto 12-Key',
    description:
      'Scores all 12 keys across 10 holes, favoring natural notes & easy draw bends while avoiding overbends.',
    icon: Wand2,
  },
];

export default function App() {
  const [inputTab, setInputTab] = useState('letters');
  const [sourceType, setSourceType] = useState('letters'); // 'letters' | 'midi' | 'audio/hum'
  const [noteInput, setNoteInput] = useState(PRESET_SONGS[0].notes);
  const [activePresetId, setActivePresetId] = useState(PRESET_SONGS[0].id);
  const [songTitle, setSongTitle] = useState(PRESET_SONGS[0].title);
  const [midiInfo, setMidiInfo] = useState(null);

  // My Saved Songs library + Paper Sheet modal state
  const [savedSongs, setSavedSongs] = useState(() => loadSavedSongs());
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isPaperSheetOpen, setIsPaperSheetOpen] = useState(false);

  const [mode, setMode] = useState('smart');
  const [manualOffset, setManualOffset] = useState(0);
  const [snapEasyAccidentals, setSnapEasyAccidentals] = useState(false);

  const [activeHarmonicaNote, setActiveHarmonicaNote] = useState(null);
  const highlightTimerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [playingIndex, setPlayingIndex] = useState(null);
  const [isLooping, setIsLooping] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);

  const parsedLines = useMemo(() => parseNoteText(noteInput, 5), [noteInput]);
  const autoTransposeResult = useMemo(
    () => computeAutoShiftForMode(parsedLines, mode),
    [parsedLines, mode]
  );
  const effectiveShift = autoTransposeResult.shift + manualOffset;

  const {
    lines: tabLines,
    usedBends,
    stats,
  } = useMemo(
    () =>
      convertLinesToTabs(parsedLines, effectiveShift, {
        mode,
        snapEasyAccidentals,
      }),
    [parsedLines, effectiveShift, mode, snapEasyAccidentals]
  );

  const flatNotes = useMemo(() => {
    const arr = [];
    for (const line of tabLines) {
      for (const item of line) {
        if (item.type === 'note') arr.push(item);
      }
    }
    return arr;
  }, [tabLines]);

  const flatNotesRef = useRef(flatNotes);
  const speedRef = useRef(playbackSpeed);
  const isLoopingRef = useRef(isLooping);
  const isPlayingRef = useRef(isPlaying);
  const playingIndexRef = useRef(playingIndex);
  const stepTimerRef = useRef(null);
  const stepStartedAtRef = useRef(0);
  const stepPlannedDelayRef = useRef(BASE_STEP_MS);

  useEffect(() => {
    flatNotesRef.current = flatNotes;
  }, [flatNotes]);

  useEffect(() => {
    speedRef.current = playbackSpeed;
  }, [playbackSpeed]);

  useEffect(() => {
    isLoopingRef.current = isLooping;
  }, [isLooping]);

  const clearStepTimer = useCallback(() => {
    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  }, []);

  const flashHarmonicaNote = useCallback((noteHighlight, durationMs = 450) => {
    setActiveHarmonicaNote(noteHighlight);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      setActiveHarmonicaNote(null);
    }, durationMs);
  }, []);

  const stopAndReset = useCallback(() => {
    clearStepTimer();
    isPlayingRef.current = false;
    setIsPlaying(false);
    playingIndexRef.current = null;
    setPlayingIndex(null);
    setActiveHarmonicaNote(null);
  }, [clearStepTimer]);

  const pausePlayback = useCallback(() => {
    clearStepTimer();
    isPlayingRef.current = false;
    setIsPlaying(false);
  }, [clearStepTimer]);

  useEffect(() => {
    return () => {
      clearStepTimer();
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, [clearStepTimer]);

  const scheduleNextStep = useCallback(
    (delayMs) => {
      clearStepTimer();
      stepStartedAtRef.current = performance.now();
      stepPlannedDelayRef.current = delayMs;

      stepTimerRef.current = setTimeout(() => {
        if (!isPlayingRef.current) return;

        const notes = flatNotesRef.current;
        if (notes.length === 0) {
          stopAndReset();
          return;
        }

        const nextIdx = (playingIndexRef.current ?? -1) + 1;
        if (nextIdx >= notes.length) {
          if (isLoopingRef.current) {
            const first = notes[0];
            playingIndexRef.current = 0;
            setPlayingIndex(0);
            const currentStepMs = BASE_STEP_MS / speedRef.current;
            playHarmonicaNote(first.midi, {
              breath: first.breath || 'blow',
              category: first.category,
              duration: Math.max(0.15, (currentStepMs / 1000) * 0.88),
            });
            if (first.hole) {
              flashHarmonicaNote(
                {
                  hole: first.hole,
                  category: first.category || first.breath,
                  breath: first.breath,
                  midi: first.midi,
                  note: first.noteName,
                  tab: first.tab,
                  displayTab: first.displayTab,
                  description: first.description,
                },
                Math.max(180, currentStepMs * 0.92)
              );
            }
            scheduleNextStep(currentStepMs);
          } else {
            stopAndReset();
          }
          return;
        }

        const item = notes[nextIdx];
        playingIndexRef.current = nextIdx;
        setPlayingIndex(nextIdx);
        const currentStepMs = BASE_STEP_MS / speedRef.current;

        playHarmonicaNote(item.midi, {
          breath: item.breath || 'blow',
          category: item.category,
          duration: Math.max(0.15, (currentStepMs / 1000) * 0.88),
        });
        if (item.hole) {
          flashHarmonicaNote(
            {
              hole: item.hole,
              category: item.category || item.breath,
              breath: item.breath,
              midi: item.midi,
              note: item.noteName,
              tab: item.tab,
              displayTab: item.displayTab,
              description: item.description,
            },
            Math.max(180, currentStepMs * 0.92)
          );
        }
        scheduleNextStep(currentStepMs);
      }, delayMs);
    },
    [clearStepTimer, flashHarmonicaNote, stopAndReset]
  );

  const playNoteAndSync = useCallback(
    (index, { autoAdvance = false } = {}) => {
      const notes = flatNotesRef.current;
      if (notes.length === 0 || index < 0 || index >= notes.length) return;

      const item = notes[index];
      playingIndexRef.current = index;
      setPlayingIndex(index);

      const stepMs = BASE_STEP_MS / speedRef.current;
      playHarmonicaNote(item.midi, {
        breath: item.breath || 'blow',
        category: item.category,
        duration: autoAdvance ? Math.max(0.15, (stepMs / 1000) * 0.88) : 0.48,
      });

      if (item.hole) {
        flashHarmonicaNote(
          {
            hole: item.hole,
            category: item.category || item.breath,
            breath: item.breath,
            midi: item.midi,
            note: item.noteName,
            tab: item.tab,
            displayTab: item.displayTab,
            description: item.description,
          },
          autoAdvance ? Math.max(180, stepMs * 0.92) : 480
        );
      }

      if (autoAdvance) {
        scheduleNextStep(stepMs);
      }
    },
    [flashHarmonicaNote, scheduleNextStep]
  );

  const handlePlayPause = useCallback(() => {
    if (isPlayingRef.current) {
      pausePlayback();
      return;
    }
    const notes = flatNotesRef.current;
    if (notes.length === 0) return;

    const startIdx =
      playingIndexRef.current !== null && playingIndexRef.current < notes.length
        ? playingIndexRef.current
        : 0;

    isPlayingRef.current = true;
    setIsPlaying(true);
    playNoteAndSync(startIdx, { autoAdvance: true });
  }, [pausePlayback, playNoteAndSync]);

  const handleSeek = useCallback(
    (targetIndex) => {
      const notes = flatNotesRef.current;
      if (notes.length === 0) return;
      const clamped = Math.max(0, Math.min(notes.length - 1, targetIndex));
      clearStepTimer();

      if (isPlayingRef.current) {
        playNoteAndSync(clamped, { autoAdvance: true });
      } else {
        playNoteAndSync(clamped, { autoAdvance: false });
      }
    },
    [clearStepTimer, playNoteAndSync]
  );

  const handleSpeedChange = useCallback(
    (nextSpeed) => {
      const clamped = Math.max(0.25, Math.min(2.0, Number(nextSpeed)));
      speedRef.current = clamped;
      setPlaybackSpeed(clamped);

      if (isPlayingRef.current && stepTimerRef.current) {
        const elapsed = performance.now() - stepStartedAtRef.current;
        const progressRatio = Math.min(0.98, Math.max(0, elapsed / stepPlannedDelayRef.current));
        const newTotalDelay = BASE_STEP_MS / clamped;
        const remainingDelay = Math.max(25, newTotalDelay * (1 - progressRatio));
        scheduleNextStep(remainingDelay);
      }
    },
    [scheduleNextStep]
  );

  const handlePlayHole = useCallback(
    ({ hole, category, breath, midi, note, tab, displayTab, description }) => {
      playHarmonicaNote(midi, { breath, category, duration: 0.52 });
      flashHarmonicaNote(
        { hole, category: category || breath, breath, midi, note, tab, displayTab, description },
        480
      );
    },
    [flashHarmonicaNote]
  );

  const handlePreviewBend = useCallback(
    (bend) => {
      playHarmonicaNote(bend.midi, {
        breath: bend.breath || 'draw',
        category: bend.category,
        duration: 0.52,
      });
      if (bend.hole) {
        flashHarmonicaNote(
          {
            hole: bend.hole,
            category: bend.category,
            breath: bend.breath,
            midi: bend.midi,
            note: bend.noteName,
            tab: bend.tab,
            displayTab: bend.displayTab,
            description: bend.description,
          },
          500
        );
      }
    },
    [flashHarmonicaNote]
  );

  const handleBadgeClick = useCallback(
    (item) => {
      handleSeek(item.index);
    },
    [handleSeek]
  );

  const handleModeChange = (nextMode) => {
    stopAndReset();
    setMode(nextMode);
    setManualOffset(0);
  };

  const handleSelectPreset = (song) => {
    stopAndReset();
    setNoteInput(song.notes);
    setSourceType('letters');
    setActivePresetId(song.id);
    setSongTitle(song.title);
    setManualOffset(0);
    setMidiInfo(null);
  };

  const handleTextChange = (e) => {
    stopAndReset();
    setNoteInput(e.target.value);
    setSourceType('letters');
    setActivePresetId(null);
    if (!midiInfo) setSongTitle('');
    setManualOffset(0);
  };

  const handleMidiLoaded = (parsed) => {
    stopAndReset();
    setMidiInfo(parsed);
    setNoteInput(parsed.noteText);
    setSourceType('midi');
    setActivePresetId(null);
    setSongTitle(parsed.songName);
    setManualOffset(0);
  };

  const handleAudioNotesDetected = useCallback(
    ({ noteText, title }) => {
      stopAndReset();
      setNoteInput(noteText);
      setSourceType('audio/hum');
      setActivePresetId(null);
      setMidiInfo(null);
      setSongTitle(title || 'Audio / Hum Melody');
      setManualOffset(0);
    },
    [stopAndReset]
  );

  const handleSaveToLibrary = (title) => {
    const entry = createSavedSongEntry({
      title,
      sourceType,
      noteText: noteInput,
      noteCount: stats.totalNotes,
      mode,
      manualOffset,
      snapEasyAccidentals,
      playbackSpeed,
    });
    const nextSongs = [entry, ...savedSongs];
    const result = persistSavedSongs(nextSongs);
    if (result.ok) {
      setSavedSongs(nextSongs);
      setSongTitle(entry.title);
    }
    return result;
  };

  const handleLoadSavedSong = (song) => {
    stopAndReset();
    setNoteInput(song.noteText);
    setSongTitle(song.title);
    setSourceType(song.sourceType || 'letters');
    setActivePresetId(null);
    setMidiInfo(null);
    setMode(song.mode || 'smart');
    setManualOffset(typeof song.manualOffset === 'number' ? song.manualOffset : 0);
    setSnapEasyAccidentals(Boolean(song.snapEasyAccidentals));
    const nextSpeed =
      typeof song.playbackSpeed === 'number' && song.playbackSpeed >= 0.25 && song.playbackSpeed <= 2.0
        ? song.playbackSpeed
        : 1.0;
    speedRef.current = nextSpeed;
    setPlaybackSpeed(nextSpeed);
  };

  const handleRenameSavedSong = (id, newTitle) => {
    const nextSongs = savedSongs.map((s) => (s.id === id ? { ...s, title: newTitle } : s));
    if (persistSavedSongs(nextSongs).ok) {
      setSavedSongs(nextSongs);
    }
  };

  const handleDeleteSavedSong = (id) => {
    const nextSongs = savedSongs.filter((s) => s.id !== id);
    if (persistSavedSongs(nextSongs).ok) {
      setSavedSongs(nextSongs);
    }
  };

  const handleImportSavedSongs = (mergedSongs) => {
    if (persistSavedSongs(mergedSongs).ok) {
      setSavedSongs(mergedSongs);
    }
  };

  const handleTrackChange = (trackIndex) => {
    if (!midiInfo) return;
    stopAndReset();
    const chosen = midiInfo.tracks.find((t) => t.index === trackIndex);
    if (!chosen) return;
    setMidiInfo({ ...midiInfo, selectedTrackIndex: trackIndex });
    setNoteInput(chosen.noteText);
    setManualOffset(0);
  };

  const handleClearMidi = () => {
    stopAndReset();
    setMidiInfo(null);
    setSongTitle('');
    setManualOffset(0);
  };

  const handleClearNotes = () => {
    stopAndReset();
    setNoteInput('');
    setActivePresetId(null);
    setSongTitle('');
    setMidiInfo(null);
    setManualOffset(0);
  };

  const handleTransposeSlider = (nextTotalShift) => {
    stopAndReset();
    const clamped = Math.max(-24, Math.min(24, nextTotalShift));
    setManualOffset(clamped - autoTransposeResult.shift);
  };

  const handleNudge = (delta) => {
    handleTransposeSlider(effectiveShift + delta);
  };

  const formatSignedSemitones = (val) => {
    if (val === 0) return '0 semitones';
    return `${val > 0 ? '+' : ''}${val} semitone${Math.abs(val) === 1 ? '' : 's'}`;
  };

  const transposeSliderValue = Math.max(-24, Math.min(24, effectiveShift));
  const activeTabItem =
    playingIndex !== null && flatNotes[playingIndex] ? flatNotes[playingIndex] : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">
                HarpTab
              </h1>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                Full 10-Hole Key of C Diatonic Harmonica · Bends, MIDI & Hum-to-Tabs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-1.5 text-xs font-medium">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200/80 px-2.5 py-1 text-blue-700">
                <ArrowUp className="w-3 h-3" />
                Blow
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200/80 px-2.5 py-1 text-orange-700">
                <ArrowDown className="w-3 h-3" />
                Draw
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200/80 px-2.5 py-1 text-purple-700">
                Bend &apos;
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsLibraryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-800 shadow-2xs transition cursor-pointer"
            >
              <Bookmark className="w-4 h-4 text-blue-600" />
              <span>My Library</span>
              <span className="inline-flex items-center justify-center min-w-[1.25rem] h-5 rounded-full bg-blue-600 px-1.5 text-[11px] font-bold text-white tabular-nums">
                {savedSongs.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="no-print mx-auto max-w-5xl space-y-5 px-4 pt-5 pb-44 sm:px-6 sm:pt-6 sm:pb-36">
        {/* Compact Pinned 10-Hole Interactive Harmonica */}
        <HarmonicaVisual
          activeNote={activeHarmonicaNote}
          onPlayHole={handlePlayHole}
        />

        {/* Starter Beginner Songs */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Starter Beginner Songs
            </h2>
            <span className="text-xs text-slate-400">Tap to load instantly</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {PRESET_SONGS.map((song) => {
              const isSelected = activePresetId === song.id;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => handleSelectPreset(song)}
                  className={`flex flex-col items-start rounded-xl border px-3.5 py-3 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500/30'
                      : 'border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`text-sm font-semibold ${
                      isSelected ? 'text-blue-900' : 'text-slate-800'
                    }`}
                  >
                    {song.title}
                  </span>
                  <span
                    className={`text-xs mt-0.5 ${
                      isSelected ? 'text-blue-700' : 'text-slate-500'
                    }`}
                  >
                    {song.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tabbed Input Studio: Letters | MIDI File | Audio / Hum to Tabs */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm space-y-5">
          <div
            role="tablist"
            aria-label="Note input methods"
            className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1"
          >
            {INPUT_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = inputTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setInputTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {inputTab === 'letters' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="note-input"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Letter-to-Tab Converter
                </label>
                <button
                  type="button"
                  onClick={handleClearNotes}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              </div>
              <textarea
                id="note-input"
                rows={4}
                value={noteInput}
                onChange={handleTextChange}
                placeholder="Paste musical notes like: C D E F G  or  G4 Bb4 C5 Db5 D5 F5 G5  (use new lines for phrases)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3 font-mono text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Letters without an octave number (like{' '}
                <code className="font-mono bg-slate-100 px-1 rounded">C D E F G</code>) default to
                octave 5. Every chromatic note across C4–C#7 is supported with bends & overbends.
              </p>
            </div>
          )}

          {inputTab === 'midi' && (
            <MidiUploader
              midiInfo={midiInfo}
              onMidiLoaded={handleMidiLoaded}
              onTrackChange={handleTrackChange}
              onClearMidi={handleClearMidi}
            />
          )}

          {inputTab === 'audio' && (
            <AudioHumTab onNotesDetected={handleAudioNotesDetected} />
          )}
        </section>

        {/* 3-Mode Selector & Manual Semitone Transpose Slider */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 tracking-tight flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                Transcription Mode & Transpose
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Switch modes live at any time without re-uploading your song or recording.
              </p>
            </div>

            {manualOffset !== 0 && (
              <button
                type="button"
                onClick={() => {
                  stopAndReset();
                  setManualOffset(0);
                }}
                className="inline-flex items-center self-start sm:self-auto gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset to Mode Auto ({formatSignedSemitones(autoTransposeResult.shift)})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {TRANSCRIPTION_MODES.map((m) => {
              const Icon = m.icon;
              const isSelected = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeChange(m.id)}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/75 ring-2 ring-blue-500/20 shadow-2xs'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 w-full">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-bold leading-tight ${
                          isSelected ? 'text-blue-950' : 'text-slate-800'
                        }`}
                      >
                        {m.title}
                      </div>
                      <div
                        className={`text-[11px] font-medium ${
                          isSelected ? 'text-blue-700' : 'text-slate-500'
                        }`}
                      >
                        {m.subtitle}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{m.description}</p>
                </button>
              );
            })}
          </div>

          {parsedLines.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-xl bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-slate-50 border border-blue-200/70 px-3.5 py-2.5">
              <p className="text-xs sm:text-sm font-medium text-blue-950">
                {manualOffset === 0
                  ? autoTransposeResult.reason
                  : `Manual transpose active: ${formatSignedSemitones(effectiveShift)} (Mode auto was ${formatSignedSemitones(autoTransposeResult.shift)})`}
              </p>

              {mode === 'easy' && (
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer shrink-0 select-none">
                  <input
                    type="checkbox"
                    checked={snapEasyAccidentals}
                    onChange={(e) => setSnapEasyAccidentals(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Snap stray sharps/flats to natural C
                </label>
              )}
            </div>
          )}

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                <span>Manual Transpose</span>
                <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 font-mono text-xs font-bold text-blue-700 tabular-nums">
                  {effectiveShift > 0 ? `+${effectiveShift}` : effectiveShift} st
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleNudge(-12)}
                  disabled={parsedLines.length === 0}
                  title="Down 1 octave (-12 semitones)"
                  className="rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 px-2 py-1 font-semibold text-slate-700 cursor-pointer"
                >
                  -1 Oct
                </button>
                <button
                  type="button"
                  onClick={() => handleNudge(-1)}
                  disabled={parsedLines.length === 0}
                  title="Down 1 semitone"
                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 px-2 py-1 font-semibold text-slate-700 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNudge(1)}
                  disabled={parsedLines.length === 0}
                  title="Up 1 semitone"
                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 px-2 py-1 font-semibold text-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNudge(12)}
                  disabled={parsedLines.length === 0}
                  title="Up 1 octave (+12 semitones)"
                  className="rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 px-2 py-1 font-semibold text-slate-700 cursor-pointer"
                >
                  +1 Oct
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono font-medium text-slate-400 w-7 text-right">
                -24
              </span>
              <input
                type="range"
                min={-24}
                max={24}
                step={1}
                value={transposeSliderValue}
                disabled={parsedLines.length === 0}
                onChange={(e) => handleTransposeSlider(Number(e.target.value))}
                aria-label="Transpose semitones"
                className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-200 accent-blue-600 disabled:opacity-40"
              />
              <span className="text-[11px] font-mono font-medium text-slate-400 w-7">
                +24
              </span>
            </div>
          </div>
        </section>

        {/* Rendered Harmonica Tabs */}
        <TabDisplay
          lines={tabLines}
          stats={stats}
          usedBends={usedBends}
          mode={mode}
          playingIndex={playingIndex}
          isPlaying={isPlaying}
          onBadgeClick={handleBadgeClick}
          onPreviewBend={handlePreviewBend}
          onSaveToLibrary={handleSaveToLibrary}
          onOpenPaperSheet={() => setIsPaperSheetOpen(true)}
          songTitle={songTitle}
        />

        <footer className="pt-2 text-center text-xs text-slate-400">
          HarpTab · 100% client-side in your browser · Full Chromatic 10-Hole Key of C Richter Harmonica
        </footer>
      </main>

      {/* Sticky Bottom Playback Control Bar */}
      <div className="no-print">
        <PlaybackBar
          totalNotes={flatNotes.length}
          currentIndex={playingIndex}
          isPlaying={isPlaying}
          isLooping={isLooping}
          speed={playbackSpeed}
          baseStepMs={BASE_STEP_MS}
          activeTabItem={activeTabItem}
          onPlayPause={handlePlayPause}
          onStop={stopAndReset}
          onToggleLoop={() => setIsLooping((v) => !v)}
          onSpeedChange={handleSpeedChange}
          onSeek={handleSeek}
        />
      </div>

      {/* My Saved Songs Library Drawer */}
      <LibraryDrawer
        isOpen={isLibraryOpen}
        songs={savedSongs}
        onClose={() => setIsLibraryOpen(false)}
        onLoadSong={handleLoadSavedSong}
        onRenameSong={handleRenameSavedSong}
        onDeleteSong={handleDeleteSavedSong}
        onImportSongs={handleImportSavedSongs}
      />

      {/* Printable / Exportable Paper Sheet View */}
      <PaperSheetModal
        isOpen={isPaperSheetOpen}
        initialTitle={songTitle}
        lines={tabLines}
        usedBends={usedBends}
        mode={mode}
        effectiveShift={effectiveShift}
        onClose={() => setIsPaperSheetOpen(false)}
      />
    </div>
  );
}
