import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Music, Play, Pause, Square, Sliders, ChevronDown } from 'lucide-react';
import { romanticAudio, AudioState } from '../utils/audio';

interface RomanticMusicPlayerProps {
  className?: string;
}

export const RomanticMusicPlayer: React.FC<RomanticMusicPlayerProps> = ({ className = '' }) => {
  const [audioState, setAudioState] = useState<AudioState>(romanticAudio.getState());
  const [showControls, setShowControls] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = romanticAudio.subscribe(setAudioState);
    return () => unsubscribe();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowControls(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = () => {
    romanticAudio.toggle();
  };

  const handleStop = () => {
    romanticAudio.stop();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    romanticAudio.setVolume(vol);
  };

  const handleMuteToggle = () => {
    romanticAudio.setMuted(!audioState.isMuted);
  };

  const isPlaying = audioState.isPlaying;

  return (
    <div ref={containerRef} className={`relative flex items-center ${className}`}>
      {/* Primary Capsule Button */}
      <div className="flex items-center rounded-full bg-[#180b1c]/90 backdrop-blur-md border border-rose-500/40 shadow-xl shadow-black/60 overflow-hidden">
        {/* Main Play/Pause Button */}
        <button
          id="romantic-music-toggle-btn"
          type="button"
          onClick={handleToggle}
          className={`flex items-center gap-2.5 px-3.5 sm:px-4 py-2 text-xs font-medium transition-all duration-300 cursor-pointer active:scale-95 max-w-[220px] sm:max-w-[260px] ${
            isPlaying
              ? 'bg-gradient-to-r from-rose-600 via-pink-600 to-rose-600 text-white shadow-inner'
              : 'text-rose-200 hover:text-white hover:bg-rose-950/40'
          }`}
          title={
            isPlaying
              ? `Playing: ${audioState.currentTitle} (Click to pause)`
              : `Play: ${audioState.currentTitle} (Click to play)`
          }
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
        >
          <span className="relative flex items-center justify-center shrink-0">
            {isPlaying ? (
              <>
                <Volume2 className="w-3.5 h-3.5 animate-pulse text-white" />
                <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-white rounded-full animate-ping" />
              </>
            ) : (
              <Play className="w-3.5 h-3.5 text-rose-400 fill-rose-400/30 ml-0.5" />
            )}
          </span>

          <span className="font-sans font-medium tracking-wide truncate">
            {isPlaying ? (
              audioState.currentTitle
            ) : (
              <span className="flex items-center gap-1.5">
                <Music className="w-3 h-3 text-rose-400" />
                <span>Play Romantic Song</span>
              </span>
            )}
          </span>

          {isPlaying && (
            <div className="flex items-center gap-0.5 h-3 shrink-0 ml-1">
              <span className="w-0.5 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-0.5 h-3.5 bg-white rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-0.5 h-1.5 bg-white rounded-full animate-bounce" />
            </div>
          )}
        </button>

        {/* Quick Stop Button (when playing) */}
        {isPlaying && (
          <button
            id="romantic-music-stop-btn"
            type="button"
            onClick={handleStop}
            className="px-2.5 py-2 hover:bg-rose-900/50 text-rose-300 hover:text-white border-l border-rose-500/30 transition-colors cursor-pointer"
            title="Stop music completely"
            aria-label="Stop music"
          >
            <Square className="w-3 h-3 fill-rose-300/80" />
          </button>
        )}

        {/* Open Controls Dropdown */}
        <button
          type="button"
          onClick={() => setShowControls(prev => !prev)}
          className="px-2.5 py-2 hover:bg-rose-900/50 text-rose-300 hover:text-white border-l border-rose-500/30 transition-colors cursor-pointer"
          title="Audio volume and options"
          aria-label="Audio options"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showControls ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Expanded Audio Settings & Quick Controls Flyout */}
      {showControls && (
        <div className="absolute top-full right-0 mt-2 w-72 rounded-2xl bg-[#1a0c1e] border border-rose-500/40 shadow-2xl shadow-black/80 p-4 z-50 text-rose-100 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-rose-900/60">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-rose-600/30 flex items-center justify-center text-rose-400">
                <Music className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-200">
                Background Music
              </span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-500/30">
              Whole Site
            </span>
          </div>

          <div className="text-xs font-serif font-medium text-rose-100 mb-3 truncate" title={audioState.currentTitle}>
            {audioState.currentTitle}
          </div>

          {/* Quick Playback Controls */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <button
              type="button"
              onClick={handleToggle}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-white" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleStop}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-200 hover:text-white text-xs font-medium border border-rose-500/30 active:scale-95 transition-all cursor-pointer"
              title="Stop and reset to beginning"
            >
              <Square className="w-3.5 h-3.5 fill-rose-300" />
              <span>Stop</span>
            </button>
          </div>

          {/* Volume Control */}
          <div className="space-y-1.5 pt-2 border-t border-rose-900/60">
            <div className="flex items-center justify-between text-[11px] text-rose-300">
              <span className="flex items-center gap-1">
                <Sliders className="w-3 h-3 text-rose-400" />
                <span>Volume</span>
              </span>
              <span>{Math.round((audioState.isMuted ? 0 : audioState.volume) * 100)}%</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleMuteToggle}
                className="p-1.5 rounded-lg hover:bg-rose-900/40 text-rose-300 hover:text-white transition-colors cursor-pointer"
                title={audioState.isMuted ? 'Unmute' : 'Mute'}
              >
                {audioState.isMuted || audioState.volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-rose-300" />
                )}
              </button>

              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={audioState.isMuted ? 0 : audioState.volume}
                onChange={handleVolumeChange}
                className="w-full h-1.5 bg-rose-950 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
            </div>
          </div>

          <div className="mt-3 pt-2 text-[10px] text-rose-400/80 text-center">
            Plays continuously across all chapters & pages 💖
          </div>
        </div>
      )}
    </div>
  );
};

