import { useState, useRef, useEffect } from 'react';
import {
  X,
  Search,
  Bookmark,
  Pencil,
  Trash2,
  Check,
  Download,
  Upload,
  Music2,
  FileMusic,
  Mic,
  Type,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { downloadLibraryBackup, mergeImportedBackup } from '../lib/songLibrary.js';

const MODE_LABELS = {
  full: 'Full Range + Bends',
  easy: 'Easy Mode (4–7)',
  smart: 'Smart Natural Fit',
};

const SOURCE_META = {
  letters: { label: 'Letters', icon: Type },
  midi: { label: 'MIDI', icon: FileMusic },
  'audio/hum': { label: 'Audio / Hum', icon: Mic },
};

function formatDate(isoString) {
  try {
    return new Date(isoString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function LibraryDrawer({
  isOpen,
  songs,
  onClose,
  onLoadSong,
  onRenameSong,
  onDeleteSong,
  onImportSongs,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [statusBanner, setStatusBanner] = useState(null); // { type: 'success' | 'error', text }
  const importInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setEditingId(null);
      setConfirmDeleteId(null);
      setStatusBanner(null);
      return;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSongs = normalizedQuery
    ? songs.filter((song) => {
        const modeName = (MODE_LABELS[song.mode] || '').toLowerCase();
        const sourceName = (SOURCE_META[song.sourceType]?.label || '').toLowerCase();
        return (
          song.title.toLowerCase().includes(normalizedQuery) ||
          modeName.includes(normalizedQuery) ||
          sourceName.includes(normalizedQuery)
        );
      })
    : songs;

  const handleStartRename = (e, song) => {
    e.stopPropagation();
    setConfirmDeleteId(null);
    setEditingId(song.id);
    setEditingTitle(song.title);
  };

  const handleCommitRename = (e, id) => {
    e.stopPropagation();
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onRenameSong(id, trimmed);
    }
    setEditingId(null);
  };

  const handleExport = () => {
    if (songs.length === 0) {
      setStatusBanner({ type: 'error', text: 'Save at least one song before exporting a backup.' });
      return;
    }
    downloadLibraryBackup(songs);
    setStatusBanner({
      type: 'success',
      text: `Exported ${songs.length} saved song${songs.length === 1 ? '' : 's'} as a JSON backup.`,
    });
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const { mergedSongs, addedCount, skippedCount } = mergeImportedBackup(text, songs);
      onImportSongs(mergedSongs);
      setStatusBanner({
        type: 'success',
        text:
          addedCount > 0
            ? `Imported ${addedCount} song${addedCount === 1 ? '' : 's'}${
                skippedCount > 0 ? ` (${skippedCount} already in library)` : ''
              }.`
            : 'All songs from this backup are already in your library.',
      });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        text: err?.message || 'Could not import this backup file.',
      });
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="My Saved Songs Library"
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white border-l border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 border border-blue-200 text-blue-600">
              <Bookmark className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                My Saved Songs
              </h2>
              <p className="text-xs text-slate-500">
                {songs.length} song{songs.length === 1 ? '' : 's'} saved in this browser
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close library"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="border-b border-slate-100 px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved songs..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {/* Status Banner */}
        {statusBanner && (
          <div className="px-5 pt-3">
            <div
              className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                statusBanner.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {statusBanner.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{statusBanner.text}</span>
            </div>
          </div>
        )}

        {/* Saved Songs List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {songs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-10 text-center">
              <Music2 className="mx-auto w-8 h-8 text-slate-300 mb-2.5" />
              <p className="text-sm font-semibold text-slate-700">Your library is empty</p>
              <p className="text-xs text-slate-500 mt-1">
                Click <strong>Save to Library</strong> on any song to store its notes, mode,
                transpose offset, and playback speed right in your browser.
              </p>
            </div>
          ) : filteredSongs.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No saved songs match &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            filteredSongs.map((song) => {
              const sourceInfo = SOURCE_META[song.sourceType] || SOURCE_META.letters;
              const SourceIcon = sourceInfo.icon;
              const isEditing = editingId === song.id;
              const isConfirmingDelete = confirmDeleteId === song.id;

              return (
                <div
                  key={song.id}
                  onClick={() => {
                    if (!isEditing && !isConfirmingDelete) {
                      onLoadSong(song);
                      onClose();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !isEditing && !isConfirmingDelete) {
                      e.preventDefault();
                      onLoadSong(song);
                      onClose();
                    }
                  }}
                  className="group rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-300 hover:shadow-xs p-3.5 transition cursor-pointer"
                >
                  {/* Top Row: Title / Rename Input + Action Buttons */}
                  <div className="flex items-start justify-between gap-2">
                    {isEditing ? (
                      <div
                        className="flex flex-1 items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          autoFocus
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommitRename(e, song.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="w-full rounded-lg border border-blue-400 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                        <button
                          type="button"
                          onClick={(e) => handleCommitRename(e, song.id)}
                          aria-label="Confirm rename"
                          className="rounded-lg bg-blue-600 p-1.5 text-white hover:bg-blue-700 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingId(null);
                          }}
                          aria-label="Cancel rename"
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-slate-900 truncate group-hover:text-blue-700 transition">
                            {song.title}
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Saved {formatDate(song.dateSaved)}
                          </p>
                        </div>

                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={(e) => handleStartRename(e, song)}
                            title="Rename song"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(null);
                              setConfirmDeleteId(song.id);
                            }}
                            title="Delete song"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Metadata Badges */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                    <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200/80 px-2 py-0.5 text-blue-700">
                      {MODE_LABELS[song.mode] || 'Smart Natural Fit'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
                      <SourceIcon className="w-3 h-3" />
                      {sourceInfo.label}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-slate-600 tabular-nums">
                      {song.noteCount} notes
                    </span>
                    {song.playbackSpeed && Math.abs(song.playbackSpeed - 1) > 0.01 && (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 font-mono text-slate-600">
                        {song.playbackSpeed.toFixed(2)}x
                      </span>
                    )}
                  </div>

                  {/* Inline Delete Confirmation */}
                  {isConfirmingDelete && (
                    <div
                      className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="font-semibold text-rose-800">Delete this song?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSong(song.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-md bg-rose-600 hover:bg-rose-700 px-2.5 py-1 font-semibold text-white cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 font-semibold text-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Backup & Phone Transfer Footer */}
        <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 space-y-2">
          <p className="text-[11px] text-slate-500">
            Transfer songs to your phone or another browser with a free JSON backup:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              Export Backup (.json)
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-indigo-600" />
              Import Backup (.json)
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
