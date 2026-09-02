import React, { useState, useRef, useEffect } from 'react';
import {
  Music,
  Upload,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Link,
  Sparkles,
  Radio,
  FileAudio
} from 'lucide-react';
import { api } from '../../api';

interface AudioUploadZoneProps {
  label: string;
  audioUrl: string;
  audioTitle?: string;
  onAudioChange: (url: string, title?: string) => void;
  description?: string;
  placeholderTitle?: string;
}

const ROMANTIC_PRESETS = [
  {
    title: 'Until I Found You (Acoustic Chime Box)',
    url: '', // Built-in synthesizer
    type: 'synth',
    desc: 'Sweet & nostalgic music-box chime'
  },
  {
    title: 'Soft Romantic Piano & Strings',
    url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3',
    type: 'stream',
    desc: 'Warm acoustic melody perfect for memories'
  },
  {
    title: 'Sweet Love & Gentle Melodies',
    url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=sweet-love-111166.mp3',
    type: 'stream',
    desc: 'Uplifting romantic piano'
  },
  {
    title: 'Cinematic Endless Romance',
    url: 'https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939f792cb.mp3?filename=gentle-romantic-piano-123485.mp3',
    type: 'stream',
    desc: 'Cinematic orchestral atmosphere'
  }
];

export const AudioUploadZone: React.FC<AudioUploadZoneProps> = ({
  label,
  audioUrl,
  audioTitle = '',
  onAudioChange,
  description = 'Upload any song file from your phone or computer (.mp3, .m4a, .wav, .aac, .ogg) or choose a melody.',
  placeholderTitle = 'e.g. Stephen Sanchez - Until I Found You 💖'
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [customUrl, setCustomUrl] = useState(audioUrl || '');
  const [currentTitle, setCurrentTitle] = useState(audioTitle || '');

  // Audio Playback Preview State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCustomUrl(audioUrl || '');
    setCurrentTitle(audioTitle || '');
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setCurrentTime(0);
    }
  }, [audioUrl, audioTitle]);

  const handleFileSelect = async (file: File) => {
    if (!file) return;

    // Validate mime or extension
    const isAudio =
      file.type.startsWith('audio/') ||
      /\.(mp3|wav|ogg|m4a|aac|flac|wma|opus|oga|weba)$/i.test(file.name);

    if (!isAudio) {
      setError('Please select a valid audio file (MP3, M4A, WAV, OGG, AAC, FLAC, etc.)');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError('Audio file size exceeds 100MB limit');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      setUploadProgress(20);

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => (prev < 90 ? prev + 15 : prev));
      }, 200);

      const res = await api.uploadAudio(file);
      clearInterval(progressInterval);
      setUploadProgress(100);

      const autoTitle = file.name.replace(/\.[^/.]+$/, '');
      setCurrentTitle(autoTitle);
      onAudioChange(res.url, autoTitle);
      setShowUrlInput(false);
    } catch (err: unknown) {
      const e = err as Error;
      setError(e.message || 'Failed to upload audio file');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleApplyUrl = () => {
    if (!customUrl.trim()) return;
    onAudioChange(customUrl.trim(), currentTitle.trim() || 'Custom Song 🎵');
    setShowUrlInput(false);
  };

  const handleTitleChange = (val: string) => {
    setCurrentTitle(val);
    onAudioChange(audioUrl, val);
  };

  const handleRemove = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    setCustomUrl('');
    setCurrentTitle('');
    onAudioChange('', '');
  };

  const handleSelectPreset = (preset: typeof ROMANTIC_PRESETS[0]) => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    setCustomUrl(preset.url);
    setCurrentTitle(preset.title);
    onAudioChange(preset.url, preset.title);
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs === 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const hasAudio = Boolean(audioUrl && audioUrl.trim() !== '');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-rose-950 flex items-center gap-1.5">
          <Music className="w-4 h-4 text-rose-600" />
          <span>{label}</span>
        </label>
        {hasAudio ? (
          <span className="text-[11px] font-sans font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Custom Song Selected</span>
          </span>
        ) : (
          <span className="text-[11px] font-sans font-medium text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
            Default Romantic Chimes Active
          </span>
        )}
      </div>

      {description && (
        <p className="text-xs text-stone-600 font-sans leading-relaxed">
          {description}
        </p>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* When Audio is present: Show Rich Audio Player Card */}
      {hasAudio ? (
        <div className="p-5 rounded-2xl bg-[#180b1c] border border-rose-500/40 shadow-xl relative overflow-hidden space-y-4 text-rose-100">
          <audio
            ref={audioRef}
            src={audioUrl}
            onTimeUpdate={() => {
              if (audioRef.current) {
                setCurrentTime(audioRef.current.currentTime);
                setDuration(audioRef.current.duration || 0);
              }
            }}
            onLoadedMetadata={() => {
              if (audioRef.current) {
                setDuration(audioRef.current.duration || 0);
              }
            }}
            onEnded={() => setIsPlaying(false)}
            muted={isMuted}
          />

          {/* Song Title Input */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-rose-300 mb-1 flex items-center justify-between">
              <span>Track Name / Song Title</span>
              <span className="text-[10px] text-rose-400 font-normal">Shown on music player banner</span>
            </label>
            <input
              type="text"
              value={currentTitle}
              onChange={e => handleTitleChange(e.target.value)}
              placeholder={placeholderTitle}
              className="w-full px-3.5 py-2.5 bg-[#120614] border border-rose-500/40 rounded-xl text-xs font-sans text-rose-50 placeholder-rose-400/40 focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400"
            />
          </div>

          {/* Player Controls Preview */}
          <div className="p-3.5 rounded-xl bg-black/40 border border-rose-500/30 flex flex-col gap-2">
            <div className="flex items-center gap-3">
              {/* Play / Pause button */}
              <button
                type="button"
                onClick={togglePlay}
                className="w-10 h-10 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer shrink-0 border border-pink-300/30"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-white" />
                ) : (
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                )}
              </button>

              {/* Progress Slider */}
              <div className="flex-1 flex flex-col gap-1">
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full h-1.5 bg-rose-950 rounded-lg appearance-none cursor-pointer accent-rose-500"
                />
                <div className="flex justify-between text-[10px] text-rose-300/80 font-mono">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Mute Toggle */}
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 text-rose-300 hover:text-white transition-colors cursor-pointer"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Actions: Replace / Remove */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 px-4 py-1.5 rounded-full shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Different Song</span>
              </button>

              <button
                type="button"
                onClick={() => setShowUrlInput(!showUrlInput)}
                className="text-xs font-semibold text-rose-300 hover:text-rose-100 underline cursor-pointer px-2 py-1"
              >
                {showUrlInput ? 'Hide URL' : 'Edit Link'}
              </button>
            </div>

            <button
              type="button"
              onClick={handleRemove}
              className="text-xs font-semibold text-rose-300 hover:text-white bg-red-950/60 hover:bg-red-900/80 border border-red-500/40 flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" />
              <span>Reset to Default Chimes</span>
            </button>
          </div>

          {showUrlInput && (
            <div className="pt-2 flex gap-2">
              <input
                type="url"
                value={customUrl}
                onChange={e => setCustomUrl(e.target.value)}
                placeholder="https://example.com/audio.mp3"
                className="flex-1 px-3 py-2 bg-[#120614] border border-rose-500/40 rounded-xl text-xs font-sans text-rose-100 placeholder-rose-400/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyUrl}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
              >
                Apply
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Empty State: Upload Dropzone & Quick Pick Options */
        <div className="space-y-4">
          <div
            onDragOver={e => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all duration-300 bg-rose-50/40 hover:bg-rose-50 border-rose-300 hover:border-rose-500 ${
              isDragOver ? 'border-rose-600 bg-rose-100/70 scale-[1.01]' : ''
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-rose-600 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-rose-300/50">
              <Upload className="w-7 h-7" />
            </div>

            <h4 className="text-sm font-sans font-bold text-rose-950 mb-1">
              Click to choose song file or drag & drop here
            </h4>
            <p className="text-xs text-stone-600 font-sans max-w-sm mx-auto">
              Upload any audio track of your choice (.mp3, .m4a, .wav, .ogg, .aac, .flac). Max 100MB.
            </p>

            {uploading && (
              <div className="mt-4 max-w-xs mx-auto space-y-2">
                <div className="w-full h-2.5 bg-rose-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-xs font-semibold text-rose-700 animate-pulse font-sans">
                  Uploading song file... {uploadProgress}%
                </p>
              </div>
            )}
          </div>

          {/* Quick Option to Paste Direct URL */}
          <div className="flex items-center justify-between text-xs px-1">
            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="text-xs font-semibold text-rose-700 hover:text-rose-900 flex items-center gap-1.5 underline cursor-pointer"
            >
              <Link className="w-3.5 h-3.5 text-rose-600" />
              <span>{showUrlInput ? 'Hide link input' : 'Or paste a direct audio/stream URL link'}</span>
            </button>
            <span className="text-xs text-stone-600 font-sans">
              Continuous whole site music
            </span>
          </div>

          {showUrlInput && (
            <div className="p-4 rounded-2xl bg-white border border-rose-200 shadow-sm space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-rose-950">
                Direct Audio URL (MP3 / WAV / Stream)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={customUrl}
                  onChange={e => setCustomUrl(e.target.value)}
                  placeholder="https://example.com/favorite-song.mp3"
                  className="flex-1 px-3.5 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-xs font-sans text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
                <button
                  type="button"
                  onClick={handleApplyUrl}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer shadow-md"
                >
                  Set as Song
                </button>
              </div>
            </div>
          )}

          {/* Romantic Melody Presets */}
          <div className="pt-2">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-rose-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                Or Quick-Pick a Romantic Melody Preset:
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ROMANTIC_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className="p-3 rounded-2xl border border-rose-200 hover:border-rose-400 bg-white hover:bg-rose-50/80 text-left transition-all cursor-pointer shadow-2xs group flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-xl bg-rose-100 group-hover:bg-rose-500 group-hover:text-white text-rose-700 flex items-center justify-center shrink-0 transition-colors">
                    <Music className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-rose-950 group-hover:text-rose-700 truncate font-serif">
                      {preset.title}
                    </div>
                    <div className="text-[11px] text-stone-600 font-sans truncate">
                      {preset.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.opus,.weba"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) handleFileSelect(file);
        }}
        className="hidden"
      />
    </div>
  );
};

