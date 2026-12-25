import { useState, useRef, useEffect } from 'react';
import { Copy, Check, Info, Sparkles, BookmarkPlus, FileText, X } from 'lucide-react';

function getBadgeStyle(item, mode) {
  if (mode === 'easy' && item.flaggedEasy) {
    if (item.snappedFrom) {
      return item.breath === 'draw'
        ? 'bg-orange-500 text-white border-2 border-dashed border-amber-200 shadow-xs'
        : 'bg-blue-600 text-white border-2 border-dashed border-amber-200 shadow-xs';
    }
    return 'bg-amber-100 text-amber-900 border-2 border-amber-400 shadow-2xs';
  }

  switch (item.category) {
    case 'blow':
      return 'bg-blue-600 text-white border border-blue-700 shadow-xs';
    case 'draw':
      return 'bg-orange-500 text-white border border-orange-600 shadow-xs';
    case 'draw-bend':
      return 'bg-purple-600 text-white border border-purple-700 shadow-xs';
    case 'blow-bend':
      return 'bg-teal-600 text-white border border-teal-700 shadow-xs';
    case 'overbend':
      return 'bg-rose-600 text-white border border-rose-700 shadow-xs';
    default:
      return 'bg-slate-200 text-slate-700 border border-slate-300';
  }
}

function getLegendPillStyle(category) {
  switch (category) {
    case 'draw-bend':
      return 'bg-purple-600 text-white';
    case 'blow-bend':
      return 'bg-teal-600 text-white';
    case 'overbend':
      return 'bg-rose-600 text-white';
    default:
      return 'bg-slate-600 text-white';
  }
}

export default function TabDisplay({
  lines,
  stats,
  usedBends,
  mode,
  playingIndex,
  isPlaying,
  onBadgeClick,
  onPreviewBend,
  onSaveToLibrary,
  onOpenPaperSheet,
  songTitle,
}) {
  const [copied, setCopied] = useState(false);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [saveTitleInput, setSaveTitleInput] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const badgeRefs = useRef({});

  useEffect(() => {
    if (playingIndex === null || playingIndex === undefined) return;
    const el = badgeRefs.current[playingIndex];
    if (el && isPlaying) {
      el.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [playingIndex, isPlaying]);

  const handleCopyTabs = async () => {
    const formatted = lines
      .map((line) =>
        line
          .map((item) => (item.type === 'divider' ? '|' : item.displayTab))
          .join(' ')
      )
      .join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const naturalPct =
    stats.totalNotes > 0 ? Math.round((stats.naturalNotes / stats.totalNotes) * 100) : 0;
  const totalBends = stats.drawBendNotes + stats.blowBendNotes;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm">
      {/* Header & Stats */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
            {songTitle ? `${songTitle} — Harmonica Tabs` : 'Harmonica Tabs'}
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            {stats.totalNotes > 0 ? (
              <>
                <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  {naturalPct}% natural ({stats.naturalNotes}/{stats.totalNotes})
                </span>
                {stats.drawBendNotes > 0 && (
                  <span className="inline-flex items-center rounded-full bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                    {stats.drawBendNotes} draw bend{stats.drawBendNotes === 1 ? '' : 's'}
                  </span>
                )}
                {stats.blowBendNotes > 0 && (
                  <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                    {stats.blowBendNotes} blow bend{stats.blowBendNotes === 1 ? '' : 's'}
                  </span>
                )}
                {stats.overbendNotes > 0 && (
                  <span className="inline-flex items-center rounded-full bg-rose-50 border border-rose-200/80 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                    {stats.overbendNotes} overbend{stats.overbendNotes === 1 ? '' : 's'}
                  </span>
                )}
                {stats.octaveFoldedNotes > 0 && (
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {stats.octaveFoldedNotes} octave-adjusted
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs text-slate-500">
                Enter notes, upload a MIDI file, hum a tune, or pick a starter song above.
              </span>
            )}
          </div>
        </div>

        {stats.totalNotes > 0 && (
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setSaveError(null);
                setSaveTitleInput(songTitle?.trim() || 'Untitled Tune');
                setShowSavePrompt((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-3 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition cursor-pointer"
            >
              {justSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  Saved!
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4" />
                  Save to Library
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenPaperSheet}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 transition cursor-pointer"
            >
              <FileText className="w-4 h-4 text-indigo-600" />
              Paper Sheet
            </button>

            <button
              type="button"
              onClick={handleCopyTabs}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-400" />
                  Copy
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Inline Save to Library Title Prompt */}
      {showSavePrompt && stats.totalNotes > 0 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = onSaveToLibrary(saveTitleInput.trim() || 'Untitled Tune');
            if (res && !res.ok) {
              setSaveError(res.error || 'Could not save song.');
              return;
            }
            setShowSavePrompt(false);
            setSaveError(null);
            setJustSaved(true);
            setTimeout(() => setJustSaved(false), 2000);
          }}
          className="mt-4 flex flex-col sm:flex-row sm:items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3"
        >
          <label htmlFor="save-song-title" className="text-xs font-semibold text-blue-950 shrink-0">
            Song Title:
          </label>
          <input
            id="save-song-title"
            type="text"
            autoFocus
            value={saveTitleInput}
            onChange={(e) => setSaveTitleInput(e.target.value)}
            placeholder="Untitled Tune"
            className="flex-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <div className="flex items-center gap-1.5">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setShowSavePrompt(false)}
              aria-label="Cancel saving"
              className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 p-1.5 text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {saveError && <p className="text-xs font-medium text-rose-700 w-full">{saveError}</p>}
        </form>
      )}

      {/* Tab Grid */}
      {lines.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm font-medium text-slate-500">No musical notes detected yet.</p>
          <p className="text-xs text-slate-400 mt-1">
            Type notes like{' '}
            <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">C D E F G</code> or
            record a quick hum in the Audio tab above.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {lines.map((line, lineIdx) => (
            <div key={lineIdx} className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {line.map((item, itemIdx) => {
                if (item.type === 'divider') {
                  return (
                    <div
                      key={`div-${lineIdx}-${itemIdx}`}
                      className="h-12 w-px bg-slate-200 mx-1"
                      aria-hidden="true"
                    />
                  );
                }

                const isCurrent = playingIndex === item.index;
                const badgeClasses = getBadgeStyle(item, mode);
                const showTooltipBubble = item.isBend || item.flaggedEasy || item.octaveFold !== 0;

                const tooltipLines = [
                  `${item.displayTab} = ${item.description}`,
                  item.altTab ? `Alt: ${item.altTab}` : null,
                  item.octaveFold !== 0
                    ? `Octave-fitted (${item.octaveFold > 0 ? '+' : ''}${item.octaveFold} oct)`
                    : null,
                ].filter(Boolean);

                return (
                  <button
                    key={`note-${lineIdx}-${itemIdx}`}
                    ref={(el) => {
                      if (el) badgeRefs.current[item.index] = el;
                      else delete badgeRefs.current[item.index];
                    }}
                    type="button"
                    onClick={() => onBadgeClick(item)}
                    title={`${item.noteName} · ${tooltipLines.join(' · ')}`}
                    className={`group relative scroll-mt-56 scroll-mb-40 flex flex-col items-center rounded-xl p-1 transition-all cursor-pointer select-none focus:outline-none ${
                      isCurrent
                        ? 'scale-110 ring-2 ring-blue-600 bg-blue-50/80 z-10'
                        : 'hover:-translate-y-0.5'
                    }`}
                  >
                    {showTooltipBubble && (
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-30 hidden group-hover:block group-focus-visible:block whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-white shadow-lg"
                      >
                        <span className="font-bold">{item.tab}</span> = {item.description}
                        {item.octaveFold !== 0 && (
                          <span className="text-slate-300">
                            {' '}
                            ({item.octaveFold > 0 ? '+' : ''}
                            {item.octaveFold} oct)
                          </span>
                        )}
                      </span>
                    )}

                    <span
                      className={`relative flex items-center justify-center min-w-[3.25rem] sm:min-w-[3.6rem] h-11 sm:h-12 px-2.5 rounded-xl text-base sm:text-lg font-extrabold tracking-tight tabular-nums transition ${badgeClasses} ${
                        isCurrent ? 'tab-playing-pulse' : ''
                      }`}
                    >
                      {item.displayTab}
                      {item.octaveFold !== 0 && (
                        <span
                          className="absolute -top-1.5 -right-1.5 rounded-full bg-slate-800 text-white text-[9px] font-bold px-1 leading-tight shadow-xs"
                          title="Octave-adjusted to stay within C4–C7"
                        >
                          8va
                        </span>
                      )}
                    </span>

                    <span
                      className={`mt-1 text-[11px] sm:text-xs font-semibold tracking-tight ${
                        isCurrent
                          ? 'text-blue-700'
                          : item.flaggedEasy
                          ? 'text-amber-700'
                          : 'text-slate-600'
                      }`}
                    >
                      {item.noteName}
                    </span>

                    {item.snappedFrom && (
                      <span className="text-[10px] leading-none text-amber-600 font-medium">
                        from {item.snappedFrom}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Bends & Techniques Used Legend */}
      {usedBends.length > 0 && (
        <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2.5">
            <Info className="w-3.5 h-3.5 text-purple-600" />
            <span>
              Bends & Techniques Used ({totalBends + stats.overbendNotes} note
              {totalBends + stats.overbendNotes === 1 ? '' : 's'})
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {usedBends.map((bend) => (
              <button
                key={bend.tab}
                type="button"
                onClick={() =>
                  onPreviewBend({
                    midi: bend.midi,
                    hole: bend.hole,
                    category: bend.category,
                    breath: bend.breath,
                    noteName: bend.note,
                    tab: bend.tab,
                    displayTab: bend.displayTab,
                    description: bend.description,
                  })
                }
                className="flex items-center gap-2.5 rounded-lg bg-white border border-slate-200/80 hover:border-slate-300 px-2.5 py-2 text-left transition cursor-pointer"
              >
                <span
                  className={`shrink-0 inline-flex items-center justify-center min-w-[2.75rem] rounded-md px-1.5 py-0.5 text-xs font-extrabold tabular-nums ${getLegendPillStyle(
                    bend.category
                  )}`}
                >
                  {bend.displayTab}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{bend.description}</p>
                  <p className="text-[11px] text-slate-500">{bend.note}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color Legend Footer */}
      {lines.length > 0 && (
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-blue-600" />
              <strong className="text-slate-700">Blow ↑</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-orange-500" />
              <strong className="text-slate-700">Draw ↓</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-purple-600" />
              <strong className="text-slate-700">Draw Bend (&apos;↓)</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-teal-600" />
              <strong className="text-slate-700">Blow Bend (&apos;↑)</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-rose-600" />
              <strong className="text-slate-700">Overblow / Overdraw (ob/od)</strong>
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Sparkles className="w-3.5 h-3.5" />
            Click any badge to jump or preview
          </span>
        </div>
      )}
    </section>
  );
}
