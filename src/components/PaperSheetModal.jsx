import { useState, useRef, useMemo, useEffect } from 'react';
import {
  X,
  Download,
  Printer,
  Copy,
  Check,
  Loader2,
  FileText,
  Eye,
  EyeOff,
} from 'lucide-react';
import { domToPng } from 'modern-screenshot';

const MODE_DISPLAY_NAMES = {
  full: 'Full Range + Bends (Original Key)',
  easy: 'Easy Mode (Key of C, Holes 4–7)',
  smart: 'Smart Natural Fit',
};

/**
 * Chunk tab lines cleanly into neatly aligned horizontal rows (8 notes for Large Text,
 * 10 notes for Compact) while preserving natural musical phrase breaks.
 */
function buildPaperRows(lines, notesPerRow) {
  const rows = [];

  for (const line of lines) {
    const notesOnly = line.filter((item) => item.type === 'note');
    if (notesOnly.length === 0) continue;

    for (let i = 0; i < notesOnly.length; i += notesPerRow) {
      rows.push(notesOnly.slice(i, i + notesPerRow));
    }
  }

  return rows;
}

export default function PaperSheetModal({
  isOpen,
  initialTitle,
  lines,
  usedBends,
  mode,
  effectiveShift,
  onClose,
}) {
  const sheetRef = useRef(null);

  const [sheetTitle, setSheetTitle] = useState(initialTitle || 'Untitled Tune');
  const [showLetters, setShowLetters] = useState(true);
  const [paperStyle, setPaperStyle] = useState('cream'); // 'cream' | 'print'
  const [textDensity, setTextDensity] = useState('large'); // 'large' (8/row) | 'compact' (10/row)
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [exportError, setExportError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setSheetTitle(initialTitle?.trim() || 'Untitled Tune');
      setExportError(null);
    }
  }, [isOpen, initialTitle]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const notesPerRow = textDensity === 'compact' ? 10 : 8;
  const paperRows = useMemo(() => buildPaperRows(lines, notesPerRow), [lines, notesPerRow]);

  if (!isOpen) return null;

  const isCream = paperStyle === 'cream';
  const modeLabel = MODE_DISPLAY_NAMES[mode] || 'Smart Natural Fit';
  const transposeLabel =
    effectiveShift === 0
      ? null
      : `Transposed ${effectiveShift > 0 ? '+' : ''}${effectiveShift} semitone${
          Math.abs(effectiveShift) === 1 ? '' : 's'
        }`;

  const handleDownloadPng = async () => {
    if (!sheetRef.current) return;
    setIsExportingPng(true);
    setExportError(null);

    try {
      const dataUrl = await domToPng(sheetRef.current, {
        scale: 2,
        backgroundColor: isCream ? '#FAF6EE' : '#FFFFFF',
      });

      const safeFileName = (sheetTitle || 'harptab-sheet')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const link = document.createElement('a');
      link.download = `${safeFileName || 'harptab'}-sheet.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      setExportError('Could not generate the PNG image. Try Print / Save as PDF instead.');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyPlainText = async () => {
    const header = [
      sheetTitle || 'Untitled Tune',
      `10-Hole Key of C Diatonic · ${modeLabel}${transposeLabel ? ` · ${transposeLabel}` : ''}`,
      '',
    ].join('\n');

    const body = paperRows
      .map((row) =>
        row
          .map((item) => item.displayTab.padEnd(5, ' '))
          .join(' ')
          .trimEnd()
      )
      .join('\n');

    try {
      await navigator.clipboard.writeText(`${header}${body}`);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 1800);
    } catch {
      setExportError('Clipboard access was blocked by your browser.');
    }
  };

  const getTabTextColor = (item) => {
    if (!isCream) return 'text-black';
    switch (item.category) {
      case 'blow':
        return 'text-blue-700';
      case 'draw':
        return 'text-orange-700';
      case 'draw-bend':
        return 'text-purple-700';
      case 'blow-bend':
        return 'text-teal-700';
      case 'overbend':
        return 'text-rose-700';
      default:
        return 'text-stone-900';
    }
  };

  return (
    <div
      className="paper-sheet-print-root fixed inset-0 z-50 flex flex-col bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Paper Sheet View"
    >
      {/* Top Customization & Export Toolbar (never printed or included in PNG) */}
      <div className="no-print sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 py-3 shadow-xs">
        <div className="mx-auto max-w-4xl flex flex-col gap-3">
          {/* Row 1: Title + Export Actions + Close */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-bold text-slate-900">Paper Sheet View</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isExportingPng || paperRows.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
              >
                {isExportingPng ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                Download PNG Image
              </button>

              <button
                type="button"
                onClick={handlePrint}
                disabled={paperRows.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-slate-500" />
                Print / Save as PDF
              </button>

              <button
                type="button"
                onClick={handleCopyPlainText}
                disabled={paperRows.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                {copiedText ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    Copy Plain Text
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close paper sheet view"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Row 2: Quick Customization Toggles */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Show Letter Notes toggle */}
            <button
              type="button"
              onClick={() => setShowLetters((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-semibold transition cursor-pointer ${
                showLetters
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {showLetters ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              Show Letter Notes: {showLetters ? 'On' : 'Off'}
            </button>

            {/* Style Toggle: Vintage Cream vs Clean Print (B&W) */}
            <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setPaperStyle('cream')}
                className={`rounded-md px-2.5 py-1 font-semibold transition cursor-pointer ${
                  isCream
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Vintage Cream
              </button>
              <button
                type="button"
                onClick={() => setPaperStyle('print')}
                className={`rounded-md px-2.5 py-1 font-semibold transition cursor-pointer ${
                  !isCream
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Clean Print (B&amp;W)
              </button>
            </div>

            {/* Density Toggle: Compact vs Large Text */}
            <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setTextDensity('large')}
                className={`rounded-md px-2.5 py-1 font-semibold transition cursor-pointer ${
                  textDensity === 'large'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Large Text (8/line)
              </button>
              <button
                type="button"
                onClick={() => setTextDensity('compact')}
                className={`rounded-md px-2.5 py-1 font-semibold transition cursor-pointer ${
                  textDensity === 'compact'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Compact (10/line)
              </button>
            </div>
          </div>

          {exportError && (
            <p className="text-xs font-medium text-rose-600">{exportError}</p>
          )}
        </div>
      </div>

      {/* Centered Printable / Exportable Paper Page */}
      <div className="flex-1 px-3 py-6 sm:px-6 sm:py-8">
        <div
          ref={sheetRef}
          className={`paper-sheet-page mx-auto max-w-3xl rounded-2xl px-6 py-8 sm:px-12 sm:py-12 transition-colors ${
            isCream
              ? 'bg-[#FAF6EE] text-[#1F1B18] border border-[#D8CCB8] shadow-xl'
              : 'bg-white text-black border border-slate-300 shadow-xl'
          }`}
        >
          {/* Sheet Header: Editable Inline Song Title + Metadata */}
          <div
            className={`pb-5 mb-7 border-b-2 ${
              isCream ? 'border-[#1F1B18]/20' : 'border-black'
            }`}
          >
            <input
              type="text"
              value={sheetTitle}
              onChange={(e) => setSheetTitle(e.target.value)}
              aria-label="Editable song title"
              placeholder="Song Title"
              style={{
                fontFamily: isCream
                  ? "Georgia, 'Times New Roman', serif"
                  : "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
              }}
              className={`w-full bg-transparent text-2xl sm:text-3xl font-bold tracking-tight focus:outline-none border-b border-transparent hover:border-current/25 focus:border-current/50 pb-1 ${
                isCream ? 'text-[#1F1B18]' : 'text-black'
              }`}
            />
            <p
              className={`mt-2 text-xs sm:text-sm font-medium ${
                isCream ? 'text-[#5C5248]' : 'text-neutral-700'
              }`}
            >
              10-Hole Key of C Diatonic · {modeLabel}
              {transposeLabel ? ` · ${transposeLabel}` : ''}
            </p>
          </div>

          {/* Aligned Horizontal Tab Lines */}
          {paperRows.length === 0 ? (
            <p className="py-12 text-center text-sm opacity-60">
              No notes to display on this sheet.
            </p>
          ) : (
            <div className={textDensity === 'compact' ? 'space-y-4' : 'space-y-6'}>
              {paperRows.map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className={`paper-row pb-3 border-b ${
                    isCream ? 'border-[#1F1B18]/12' : 'border-neutral-200'
                  }`}
                >
                  <div
                    className={`grid gap-y-2 ${
                      textDensity === 'compact'
                        ? 'grid-cols-5 sm:grid-cols-10 gap-x-1.5'
                        : 'grid-cols-4 sm:grid-cols-8 gap-x-2'
                    }`}
                  >
                    {row.map((item, idx) => (
                      <div
                        key={`${rowIdx}-${idx}`}
                        className={`flex flex-col items-center justify-center rounded-lg py-1.5 px-1 ${
                          isCream
                            ? 'bg-white/65 border border-[#1F1B18]/12'
                            : 'bg-white border border-neutral-300'
                        }`}
                      >
                        <span
                          className={`font-mono font-bold tabular-nums leading-none ${
                            textDensity === 'compact'
                              ? 'text-base sm:text-lg'
                              : 'text-lg sm:text-2xl'
                          } ${getTabTextColor(item)}`}
                        >
                          {item.displayTab}
                        </span>
                        {showLetters && (
                          <span
                            className={`font-mono mt-1 font-medium leading-none ${
                              textDensity === 'compact' ? 'text-[10px]' : 'text-xs'
                            } ${isCream ? 'text-[#5C5248]' : 'text-neutral-600'}`}
                          >
                            {item.noteName}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Compact Symbol Legend Box */}
          <div
            className={`paper-legend mt-9 rounded-xl border p-4 text-xs ${
              isCream
                ? 'bg-[#F3ECE0] border-[#1F1B18]/20 text-[#3F3730]'
                : 'bg-neutral-50 border-black text-black'
            }`}
          >
            <div className="font-bold uppercase tracking-wider text-[11px] mb-2">
              Harmonica Tab Legend
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[11px]">
              <span>
                <strong>4↑</strong> = Blow (Exhale)
              </span>
              <span>
                <strong>-4↓</strong> = Draw (Inhale)
              </span>
              <span>
                <strong>&apos;</strong> = Half-step bend
              </span>
              <span>
                <strong>&apos;&apos;</strong> = Whole-step bend
              </span>
              <span>
                <strong>&apos;&apos;&apos;</strong> = 1.5-step bend
              </span>
              <span>
                <strong>ob / od</strong> = Overblow / Overdraw
              </span>
            </div>

            {usedBends.length > 0 && (
              <div
                className={`mt-2.5 pt-2.5 border-t flex flex-wrap gap-x-4 gap-y-1 text-[11px] ${
                  isCream ? 'border-[#1F1B18]/15' : 'border-neutral-300'
                }`}
              >
                <span className="font-semibold">Bends in this song:</span>
                {usedBends.map((b) => (
                  <span key={b.tab} className="font-mono">
                    <strong>{b.displayTab}</strong> ({b.description})
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
