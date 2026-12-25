import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Mic,
  Square,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Volume2,
  FileAudio,
} from 'lucide-react';
import { transcribeAudioToNotes } from '../lib/audioToMidi.js';

const MAX_RECORD_SECONDS = 30;
const RECOMMENDED_MIN_SECONDS = 5;

export default function AudioHumTab({ onNotesDetected }) {
  const fileInputRef = useRef(null);

  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState({ stage: '', percent: 0 });
  const [sensitivity, setSensitivity] = useState('balanced');
  const [isDragging, setIsDragging] = useState(false);

  const [audioSource, setAudioSource] = useState(null);
  const [resultSummary, setResultSummary] = useState(null);
  const [error, setError] = useState(null);

  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const meterFrameRef = useRef(null);
  const meterCtxRef = useRef(null);
  const recordingStartRef = useRef(0);

  const cleanupRecordingResources = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (meterFrameRef.current) {
      cancelAnimationFrame(meterFrameRef.current);
      meterFrameRef.current = null;
    }
    if (meterCtxRef.current && meterCtxRef.current.state !== 'closed') {
      meterCtxRef.current.close().catch(() => {});
      meterCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setMicLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      cleanupRecordingResources();
    };
  }, [cleanupRecordingResources]);

  useEffect(() => {
    return () => {
      if (audioSource?.url) {
        URL.revokeObjectURL(audioSource.url);
      }
    };
  }, [audioSource]);

  const runTranscription = useCallback(
    async (blobOrFile, labelName, activeSensitivity) => {
      setError(null);
      setResultSummary(null);
      setIsAnalyzing(true);
      setProgress({ stage: 'Preparing audio...', percent: 4 });

      try {
        const result = await transcribeAudioToNotes(blobOrFile, {
          sensitivity: activeSensitivity,
          minDurationSeconds: 0.1,
          onProgress: (p) => setProgress(p),
        });

        setResultSummary({
          ...result,
          name: labelName,
        });

        onNotesDetected({
          noteText: result.noteText,
          title: labelName.replace(/\.(mp3|wav|webm|ogg|m4a)$/i, ''),
        });
      } catch (err) {
        setError(err?.message || 'Failed to analyze audio. Please try again.');
      } finally {
        setIsAnalyzing(false);
      }
    },
    [onNotesDetected]
  );

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    setIsRecording(false);
    cleanupRecordingResources();
  }, [cleanupRecordingResources]);

  const startRecording = async () => {
    setError(null);
    setResultSummary(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        const meterCtx = new AudioContextClass();
        meterCtxRef.current = meterCtx;
        const source = meterCtx.createMediaStreamSource(stream);
        const analyser = meterCtx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateMeter = () => {
          analyser.getByteTimeDomainData(dataArray);
          let sumSq = 0;
          for (let i = 0; i < dataArray.length; i += 1) {
            const norm = (dataArray[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / dataArray.length);
          setMicLevel(Math.min(100, Math.round(rms * 320)));
          meterFrameRef.current = requestAnimationFrame(updateMeter);
        };
        meterFrameRef.current = requestAnimationFrame(updateMeter);
      }

      const preferredMime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(
        (type) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)
      );

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const recordedSec = (Date.now() - recordingStartRef.current) / 1000;

        if (blob.size === 0 || recordedSec < 0.8) {
          setError('Recording was too short. Try humming a melody for 5–30 seconds.');
          return;
        }

        const url = URL.createObjectURL(blob);
        const label = 'Hummed Melody';
        setAudioSource({ blob, url, name: label });
        runTranscription(blob, label, sensitivity);
      };

      mediaRecorderRef.current = recorder;
      recordingStartRef.current = Date.now();
      setElapsedSeconds(0);
      setIsRecording(true);
      recorder.start(250);

      timerRef.current = setInterval(() => {
        const sec = (Date.now() - recordingStartRef.current) / 1000;
        setElapsedSeconds(Math.min(MAX_RECORD_SECONDS, sec));
        if (sec >= MAX_RECORD_SECONDS) {
          stopRecording();
        }
      }, 100);
    } catch (err) {
      cleanupRecordingResources();
      setIsRecording(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setError('Microphone permission was denied. Allow mic access in your browser to record humming.');
      } else {
        setError('Could not access your microphone. Check that a mic is connected and enabled.');
      }
    }
  };

  const handleAudioFile = (file) => {
    if (!file) return;
    setError(null);

    if (!/\.(mp3|wav)$/i.test(file.name) && !/^audio\/(mpeg|mp3|wav|x-wav|wave)$/i.test(file.type)) {
      setError('Please upload a short solo .mp3 or .wav audio file.');
      return;
    }

    const url = URL.createObjectURL(file);
    setAudioSource({ blob: file, url, name: file.name });
    runTranscription(file, file.name, sensitivity);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    handleAudioFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleAudioFile(file);
  };

  const formatTimer = (sec) => {
    const s = Math.floor(sec);
    const tenths = Math.floor((sec - s) * 10);
    return `0:${String(s).padStart(2, '0')}.${tenths}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Audio / Hum to Tabs · Spotify Basic Pitch (100% Browser)
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Hum or sing a solo melody (5–30s) or upload a short .mp3 / .wav clip. Notes under 100ms are filtered automatically.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label htmlFor="pitch-sensitivity" className="text-xs font-medium text-slate-500">
            Sensitivity:
          </label>
          <select
            id="pitch-sensitivity"
            value={sensitivity}
            disabled={isRecording || isAnalyzing}
            onChange={(e) => setSensitivity(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none disabled:opacity-50"
          >
            <option value="sensitive">More Sensitive</option>
            <option value="balanced">Balanced (Default)</option>
            <option value="strict">Stricter Noise Filter</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Option 1: Mic Recorder */}
        <div
          className={`flex flex-col justify-between rounded-xl border p-4 transition ${
            isRecording
              ? 'border-rose-300 bg-rose-50/60 ring-2 ring-rose-500/20'
              : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    isRecording
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-white border border-slate-200 text-blue-600 shadow-2xs'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Record Humming / Voice</h3>
                  <p className="text-xs text-slate-500">5–30 seconds · Auto-stops at 30s</p>
                </div>
              </div>

              {isRecording && (
                <span className="font-mono text-xs font-bold text-rose-700 bg-white border border-rose-200 rounded-lg px-2 py-1 tabular-nums">
                  {formatTimer(elapsedSeconds)} / 0:30
                </span>
              )}
            </div>

            {isRecording && (
              <div className="mt-3 space-y-2">
                <div className="h-2 w-full rounded-full bg-rose-200/70 overflow-hidden">
                  <div
                    className="h-full bg-rose-600 transition-all duration-100"
                    style={{ width: `${(elapsedSeconds / MAX_RECORD_SECONDS) * 100}%` }}
                  />
                </div>
                <div className="flex items-center gap-2 text-[11px] text-rose-800">
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <div className="h-1.5 flex-1 rounded-full bg-white/80 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-75"
                      style={{ width: `${micLevel}%` }}
                    />
                  </div>
                  <span className="shrink-0 font-medium">
                    {elapsedSeconds < RECOMMENDED_MIN_SECONDS
                      ? `Aim for ${RECOMMENDED_MIN_SECONDS}s+`
                      : 'Good length!'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4">
            {isRecording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition cursor-pointer"
              >
                <Square className="w-4 h-4 fill-current" />
                Stop & Transcribe
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                disabled={isAnalyzing}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                Start Recording (5–30s)
              </button>
            )}
          </div>
        </div>

        {/* Option 2: Upload .mp3 or .wav */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isRecording && !isAnalyzing) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            if (!isRecording && !isAnalyzing) handleDrop(e);
            else e.preventDefault();
          }}
          onClick={() => {
            if (!isRecording && !isAnalyzing) fileInputRef.current?.click();
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !isRecording && !isAnalyzing) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`flex flex-col justify-between rounded-xl border-2 border-dashed p-4 transition ${
            isRecording || isAnalyzing
              ? 'opacity-60 cursor-not-allowed border-slate-200 bg-slate-50/50'
              : isDragging
              ? 'border-blue-500 bg-blue-50/70 cursor-pointer'
              : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-50 cursor-pointer'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".mp3,.wav,audio/mpeg,audio/wav"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-indigo-600 shadow-2xs">
              {audioSource && audioSource.name !== 'Hummed Melody' ? (
                <FileAudio className="w-4 h-4" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">Upload Short Solo Audio</h3>
              <p className="text-xs text-slate-500 truncate">
                Drop a .mp3 or .wav file here, or click to browse
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">Resampled to 22,050 Hz mono</span>
            <span className="shrink-0 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs">
              Choose .mp3 / .wav
            </span>
          </div>
        </div>
      </div>

      {isAnalyzing && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-blue-950">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
              <span>{progress.stage || 'Analyzing audio...'}</span>
            </span>
            <span className="font-mono font-bold text-blue-700 tabular-nums">
              {progress.percent}%
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-blue-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-200"
              style={{ width: `${Math.max(4, progress.percent)}%` }}
            />
          </div>
          <p className="text-[11px] text-blue-800/80">
            Running Spotify Basic Pitch neural network locally in your browser — no audio leaves your device.
          </p>
        </div>
      )}

      {audioSource && !isRecording && (
        <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 truncate">
              Clip: <span className="text-slate-900">{audioSource.name}</span>
            </span>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => runTranscription(audioSource.blob, audioSource.name, sensitivity)}
              className="inline-flex items-center self-start sm:self-auto gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Re-analyze with current sensitivity
            </button>
          </div>
          <audio controls src={audioSource.url} className="w-full h-9" />
        </div>
      )}

      {resultSummary && !isAnalyzing && (
        <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p>
            Detected <strong>{resultSummary.noteCount}</strong> melody note
            {resultSummary.noteCount === 1 ? '' : 's'} from {resultSummary.durationSeconds.toFixed(1)}s
            of audio
            {resultSummary.filteredOutCount > 0
              ? ` (filtered ${resultSummary.filteredOutCount} tiny noise note${
                  resultSummary.filteredOutCount === 1 ? '' : 's'
                } <100ms)`
              : ''}
            {resultSummary.wasTrimmed ? ' · Trimmed to first 45s' : ''}. Use the playback bar below or switch modes anytime!
          </p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
