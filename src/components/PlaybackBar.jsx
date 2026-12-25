import { Play, Pause, Square, Repeat, Gauge } from 'lucide-react';

const SPEED_PRESETS = [0.5, 0.75, 1.0, 1.25, 1.5];

function formatDuration(seconds) {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function PlaybackBar({
  totalNotes,
  currentIndex,
  isPlaying,
  isLooping,
  speed,
  baseStepMs,
  activeTabItem,
  onPlayPause,
  onStop,
  onToggleLoop,
  onSpeedChange,
  onSeek,
}) {
  const hasNotes = totalNotes > 0;
  const clampedIndex = hasNotes ? Math.max(0, Math.min(totalNotes - 1, currentIndex ?? 0)) : 0;

  const stepSeconds = baseStepMs / 1000 / speed;
  const totalSeconds = totalNotes * stepSeconds;
  const currentSeconds = (currentIndex !== null ? clampedIndex + 1 : 0) * stepSeconds;

  return (
    <aside
      aria-label="Playback Controls"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.08)]"
    >
      <div className="mx-auto max-w-5xl px-3.5 py-2.5 sm:px-6 sm:py-3 space-y-2">
        {/* Progress Bar / Timeline Scrubber */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] font-medium text-slate-500 w-9 text-right tabular-nums shrink-0">
            {formatDuration(currentSeconds)}
          </span>

          <input
            type="range"
            min={0}
            max={Math.max(0, totalNotes - 1)}
            step={1}
            value={clampedIndex}
            disabled={!hasNotes}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Song playback timeline"
            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-slate-200 accent-blue-600 disabled:opacity-40"
          />

          <span className="font-mono text-[11px] font-medium text-slate-500 w-9 tabular-nums shrink-0">
            {formatDuration(totalSeconds)}
          </span>
        </div>

        {/* Transport & Speed Controls */}
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
          {/* Left: Play/Pause, Stop/Reset, Loop, Active Note */}
          <div className="flex items-center justify-between md:justify-start gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onPlayPause}
                disabled={!hasNotes}
                aria-label={isPlaying ? 'Pause playback' : 'Play melody'}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-40 ${
                  isPlaying
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-slate-900 hover:bg-slate-800'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Play
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onStop}
                disabled={!hasNotes || (!isPlaying && currentIndex === null)}
                title="Stop and reset to start"
                aria-label="Stop and reset"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition cursor-pointer disabled:opacity-40"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              <button
                type="button"
                onClick={onToggleLoop}
                disabled={!hasNotes}
                title="Toggle song loop"
                aria-pressed={isLooping}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-40 ${
                  isLooping
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Loop</span>
              </button>
            </div>

            {/* Live Note Counter & Active Tab */}
            <div className="font-mono flex items-center gap-1.5 text-[11px] font-medium text-slate-500 bg-slate-100 rounded-lg px-2.5 py-1">
              <span className="tabular-nums">
                {hasNotes ? `${currentIndex !== null ? clampedIndex + 1 : 0}/${totalNotes}` : '0/0'}
              </span>
              {activeTabItem && (
                <span className="text-slate-900 font-semibold border-l border-slate-300 pl-1.5">
                  {activeTabItem.displayTab} ({activeTabItem.noteName})
                </span>
              )}
            </div>
          </div>

          {/* Right: Speed Slider + Preset Pills */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2">
            <div className="flex items-center gap-2">
              <Gauge className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-mono text-xs font-semibold text-slate-800 w-10 tabular-nums">
                {speed.toFixed(2)}x
              </span>
              <input
                type="range"
                min={0.25}
                max={2.0}
                step={0.05}
                value={speed}
                onChange={(e) => onSpeedChange(Number(e.target.value))}
                aria-label="Playback speed"
                className="w-24 sm:w-28 h-1.5 rounded-lg appearance-none cursor-pointer bg-slate-200 accent-blue-600"
              />
            </div>

            <div className="flex items-center gap-1">
              {SPEED_PRESETS.map((preset) => {
                const isActive = Math.abs(speed - preset) < 0.01;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onSpeedChange(preset)}
                    className={`font-mono rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                      isActive
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {preset}x
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
