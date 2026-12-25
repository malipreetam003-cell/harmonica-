import { useState, useEffect } from 'react';
import { Volume2, ArrowUp, ArrowDown, ChevronDown, ChevronUp } from 'lucide-react';
import { HARMONICA_HOLES, getBendsForHole } from '../lib/harmonica';

const BEND_CHIP_STYLES = {
  'draw-bend': 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-800',
  'blow-bend': 'bg-teal-50 hover:bg-teal-100 border-teal-200 text-teal-800',
  overbend: 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-800',
};

const ACTIVE_PILL_STYLES = {
  blow: 'bg-blue-600 text-white',
  draw: 'bg-orange-500 text-white',
  'draw-bend': 'bg-purple-600 text-white',
  'blow-bend': 'bg-teal-600 text-white',
  overbend: 'bg-rose-600 text-white',
};

export default function HarmonicaVisual({ activeNote, onPlayHole }) {
  const [defaultBreath, setDefaultBreath] = useState('blow');
  const [selectedHole, setSelectedHole] = useState(HARMONICA_HOLES[3]); // Hole 4
  const [showHoleDetails, setShowHoleDetails] = useState(false);

  useEffect(() => {
    if (activeNote?.hole) {
      const match = HARMONICA_HOLES.find((h) => h.hole === activeNote.hole);
      if (match) setSelectedHole(match);
    }
  }, [activeNote]);

  const handleTrigger = (holeObj, breath) => {
    setSelectedHole(holeObj);
    const noteData = breath === 'blow' ? holeObj.blow : holeObj.draw;
    onPlayHole({
      hole: holeObj.hole,
      category: breath,
      breath,
      midi: noteData.midi,
      note: noteData.note,
      tab: noteData.tab,
      displayTab: breath === 'blow' ? `${noteData.tab}↑` : `${noteData.tab}↓`,
      description: `Hole ${holeObj.hole} ${breath === 'blow' ? 'Blow' : 'Draw'}`,
    });
  };

  const handleTriggerBend = (bend) => {
    const holeObj = HARMONICA_HOLES.find((h) => h.hole === bend.hole);
    if (holeObj) setSelectedHole(holeObj);
    onPlayHole({
      hole: bend.hole,
      category: bend.category,
      breath: bend.breath,
      midi: bend.midi,
      note: bend.shortNote,
      tab: bend.tab,
      displayTab: bend.displayTab,
      description: bend.description,
    });
  };

  const selectedBends = selectedHole ? getBendsForHole(selectedHole.hole) : [];

  return (
    <section
      aria-label="Interactive 10-Hole Key of C Harmonica"
      className="sticky top-[57px] z-20 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-3.5 py-3 sm:px-5 sm:py-3.5 shadow-sm"
    >
      {/* Compact Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-sm sm:text-base font-semibold text-slate-900 tracking-tight">
            Interactive 10-Hole Harmonica
          </h2>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            Key of C
          </span>

          {activeNote && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums shadow-2xs ${
                ACTIVE_PILL_STYLES[activeNote.category] || ACTIVE_PILL_STYLES.blow
              }`}
            >
              <span>{activeNote.displayTab || activeNote.tab}</span>
              <span className="opacity-90">{activeNote.note}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setDefaultBreath('blow')}
              className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-1 transition cursor-pointer ${
                defaultBreath === 'blow'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUp className="w-3 h-3" />
              Blow
            </button>
            <button
              type="button"
              onClick={() => setDefaultBreath('draw')}
              className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-1 transition cursor-pointer ${
                defaultBreath === 'draw'
                  ? 'bg-orange-500 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDown className="w-3 h-3" />
              Draw
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHoleDetails((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 transition cursor-pointer"
          >
            <span className="hidden sm:inline">Hole {selectedHole?.hole} Bends</span>
            {showHoleDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Scrollable Harmonica Visual */}
      <div className="harp-scroll overflow-x-auto pb-1 -mx-1 px-1">
        <div className="min-w-[560px]">
          <div className="rounded-xl bg-gradient-to-b from-slate-100 via-slate-200/70 to-slate-100 border border-slate-300/80 p-2 shadow-inner">
            {/* Blow row */}
            <div className="grid grid-cols-10 gap-1 sm:gap-1.5 mb-1.5">
              {HARMONICA_HOLES.map((item) => {
                const isBlowActive =
                  activeNote?.hole === item.hole && activeNote?.category === 'blow';
                const isBlowBendActive =
                  activeNote?.hole === item.hole && activeNote?.category === 'blow-bend';
                const inSweetSpot = item.hole >= 4 && item.hole <= 7;

                return (
                  <button
                    key={`blow-${item.hole}`}
                    type="button"
                    onClick={() => handleTrigger(item, 'blow')}
                    aria-label={`Hole ${item.hole} Blow ${item.blow.note}`}
                    className={`flex items-center justify-center rounded-lg py-1 px-1 border text-[11px] sm:text-xs font-bold transition-all cursor-pointer select-none ${
                      isBlowActive
                        ? 'bg-blue-600 text-white border-blue-700 scale-105 shadow-sm ring-2 ring-blue-300'
                        : isBlowBendActive
                        ? 'bg-teal-600 text-white border-teal-700 scale-105 shadow-sm ring-2 ring-teal-300'
                        : inSweetSpot
                        ? 'bg-blue-50/90 hover:bg-blue-100 text-blue-800 border-blue-200'
                        : 'bg-white/90 hover:bg-blue-50 text-blue-700 border-slate-200'
                    }`}
                  >
                    {item.blow.note}
                  </button>
                );
              })}
            </div>

            {/* Comb chambers */}
            <div className="rounded-lg bg-gradient-to-b from-slate-800 via-slate-900 to-slate-800 p-1.5 shadow-sm border border-slate-700">
              <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
                {HARMONICA_HOLES.map((item) => {
                  const isHoleActive = activeNote?.hole === item.hole;
                  const isSelected = selectedHole?.hole === item.hole;
                  const inSweetSpot = item.hole >= 4 && item.hole <= 7;

                  let chamberRing = 'border-slate-700/90 bg-slate-950/90 hover:bg-slate-800';
                  if (isHoleActive) {
                    if (activeNote.category === 'blow') {
                      chamberRing = 'border-blue-400 bg-blue-500/35 ring-2 ring-blue-400/70 scale-105';
                    } else if (activeNote.category === 'draw') {
                      chamberRing = 'border-orange-400 bg-orange-500/35 ring-2 ring-orange-400/70 scale-105';
                    } else if (activeNote.category === 'draw-bend') {
                      chamberRing = 'border-purple-400 bg-purple-500/40 ring-2 ring-purple-400/70 scale-105';
                    } else if (activeNote.category === 'blow-bend') {
                      chamberRing = 'border-teal-400 bg-teal-500/40 ring-2 ring-teal-400/70 scale-105';
                    } else if (activeNote.category === 'overbend') {
                      chamberRing = 'border-rose-400 bg-rose-500/40 ring-2 ring-rose-400/70 scale-105';
                    }
                  } else if (isSelected) {
                    chamberRing = 'border-slate-400 bg-slate-700/80';
                  } else if (inSweetSpot) {
                    chamberRing = 'border-emerald-500/45 bg-slate-950/90 hover:bg-slate-800';
                  }

                  return (
                    <button
                      key={`hole-${item.hole}`}
                      type="button"
                      onClick={() => handleTrigger(item, defaultBreath)}
                      aria-label={`Play hole ${item.hole} (${defaultBreath})`}
                      className={`flex flex-col items-center justify-center h-9 sm:h-10 rounded-md border transition-all cursor-pointer select-none ${chamberRing}`}
                    >
                      <span className="text-xs sm:text-sm font-bold text-white tabular-nums leading-none">
                        {item.hole}
                      </span>
                      {isHoleActive && (
                        <span className="text-[9px] font-bold text-white/90 leading-none mt-0.5">
                          {activeNote.category === 'blow'
                            ? '↑'
                            : activeNote.category === 'draw'
                            ? '↓'
                            : activeNote.category === 'draw-bend'
                            ? "'↓"
                            : activeNote.category === 'blow-bend'
                            ? "'↑"
                            : 'ob'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Draw row */}
            <div className="grid grid-cols-10 gap-1 sm:gap-1.5 mt-1.5">
              {HARMONICA_HOLES.map((item) => {
                const isDrawActive =
                  activeNote?.hole === item.hole && activeNote?.category === 'draw';
                const isDrawBendActive =
                  activeNote?.hole === item.hole && activeNote?.category === 'draw-bend';
                const inSweetSpot = item.hole >= 4 && item.hole <= 7;

                return (
                  <button
                    key={`draw-${item.hole}`}
                    type="button"
                    onClick={() => handleTrigger(item, 'draw')}
                    aria-label={`Hole ${item.hole} Draw ${item.draw.note}`}
                    className={`flex items-center justify-center rounded-lg py-1 px-1 border text-[11px] sm:text-xs font-bold transition-all cursor-pointer select-none ${
                      isDrawActive
                        ? 'bg-orange-500 text-white border-orange-600 scale-105 shadow-sm ring-2 ring-orange-300'
                        : isDrawBendActive
                        ? 'bg-purple-600 text-white border-purple-700 scale-105 shadow-sm ring-2 ring-purple-300'
                        : inSweetSpot
                        ? 'bg-orange-50/90 hover:bg-orange-100 text-orange-800 border-orange-200'
                        : 'bg-white/90 hover:bg-orange-50 text-orange-700 border-slate-200'
                    }`}
                  >
                    {item.draw.note}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Selected Hole & Bends Info Bar */}
      {showHoleDetails && selectedHole && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-semibold text-slate-700">Hole {selectedHole.hole}:</span>
            <button
              type="button"
              onClick={() => handleTrigger(selectedHole, 'blow')}
              className="rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 font-semibold text-blue-700 cursor-pointer"
            >
              {selectedHole.blow.tab}↑ {selectedHole.blow.note}
            </button>
            <button
              type="button"
              onClick={() => handleTrigger(selectedHole, 'draw')}
              className="rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 px-2 py-0.5 font-semibold text-orange-700 cursor-pointer"
            >
              {selectedHole.draw.tab}↓ {selectedHole.draw.note}
            </button>
          </div>

          {selectedBends.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Bends:
              </span>
              {selectedBends.map((bend) => (
                <button
                  key={bend.tab}
                  type="button"
                  onClick={() => handleTriggerBend(bend)}
                  title={`${bend.displayTab} = ${bend.description} (${bend.note})`}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-medium transition cursor-pointer ${
                    BEND_CHIP_STYLES[bend.category]
                  }`}
                >
                  <span className="font-bold">{bend.displayTab}</span>
                  <span className="opacity-85">{bend.shortNote}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
