import { useRef, useState } from 'react';
import { Upload, FileMusic, AlertCircle, X, Music2 } from 'lucide-react';
import { parseMidiArrayBuffer } from '../lib/midiParser';

export default function MidiUploader({ midiInfo, onMidiLoaded, onTrackChange, onClearMidi }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);

  const processFile = async (file) => {
    if (!file) return;
    setError(null);

    if (!/\.(mid|midi)$/i.test(file.name)) {
      setError('Please upload a valid .mid or .midi file.');
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const parsed = parseMidiArrayBuffer(arrayBuffer, file.name);
      onMidiLoaded(parsed);
    } catch (err) {
      setError(err?.message || 'Could not read this MIDI file. Please try another .mid file.');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const activeTrack = midiInfo?.tracks.find((t) => t.index === midiInfo.selectedTrackIndex);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          MIDI File Import (.mid)
        </label>
        {midiInfo && (
          <button
            type="button"
            onClick={onClearMidi}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Clear file
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border-2 border-dashed px-4 py-3.5 transition cursor-pointer ${
          isDragging
            ? 'border-blue-500 bg-blue-50/70'
            : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".mid,.midi,audio/midi,audio/x-midi"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-blue-600 shadow-2xs">
            {midiInfo ? <FileMusic className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
          </div>
          <div className="min-w-0 text-center sm:text-left">
            <p className="text-sm font-medium text-slate-800 truncate">
              {midiInfo ? midiInfo.fileName : 'Drop any .mid file here or click to browse'}
            </p>
            <p className="text-xs text-slate-500">
              {midiInfo
                ? `${midiInfo.tracks.length} instrument track${midiInfo.tracks.length === 1 ? '' : 's'}${
                    midiInfo.ignoredPercussionCount > 0
                      ? ` · ${midiInfo.ignoredPercussionCount} drum/percussion track${
                          midiInfo.ignoredPercussionCount === 1 ? '' : 's'
                        } ignored`
                      : ''
                  }`
                : 'Auto-ignores drums (Ch. 10), picks the lead melody, and extracts top chord notes'}
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs">
          Choose .mid
        </span>
      </div>

      {midiInfo && midiInfo.tracks.length > 0 && (
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label
              htmlFor="midi-track-select"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 shrink-0"
            >
              <Music2 className="w-3.5 h-3.5 text-blue-600" />
              Instrument Track:
            </label>
            <select
              id="midi-track-select"
              value={midiInfo.selectedTrackIndex}
              onChange={(e) => onTrackChange(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {midiInfo.tracks.map((track) => (
                <option key={track.index} value={track.index}>
                  {track.label}
                </option>
              ))}
            </select>
          </div>

          {activeTrack && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <span>
                Extracted <strong className="text-slate-700">{activeTrack.melodyNoteCount}</strong>{' '}
                clean melody notes
                {activeTrack.noteCount > activeTrack.melodyNoteCount
                  ? ` (top note extracted from ${activeTrack.noteCount} chord notes)`
                  : ''}
              </span>
              {activeTrack.truncated && (
                <span className="text-amber-700 font-medium">· Capped at first 2,000 notes</span>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
