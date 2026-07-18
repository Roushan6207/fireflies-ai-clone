"use client";

import { useEffect, useRef } from "react";
import { Play, Pause, Volume2, Maximize } from "lucide-react";

interface MediaPlayerProps {
  durationSeconds: number;
  currentTime: number;
  isPlaying: boolean;
  onTimeUpdate: React.Dispatch<React.SetStateAction<number>>;
  onPlayPause: (playing: boolean) => void;
}

export function MediaPlayer({
  durationSeconds,
  currentTime,
  isPlaying,
  onTimeUpdate,
  onPlayPause,
}: MediaPlayerProps) {
  const progressRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Simulated playback since we don't have real audio files
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      audioRef.current?.play().catch(() => {});
      interval = setInterval(() => {
        onTimeUpdate((prev: number) => {
          if (prev >= durationSeconds) {
            onPlayPause(false);
            return durationSeconds;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      audioRef.current?.pause();
    }
    return () => clearInterval(interval);
  }, [isPlaying, durationSeconds, onTimeUpdate, onPlayPause]);

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = Math.floor(percent * durationSeconds);
    onTimeUpdate(Math.max(0, Math.min(newTime, durationSeconds)));
    if (audioRef.current) {
      // rough sync of audio to our timeline (module duration of song)
      audioRef.current.currentTime = newTime % (audioRef.current.duration || 1);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error("Error attempting to enable fullscreen", err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    const h = Math.floor(m / 60);
    if (h > 0) {
      return `${h}:${(m % 60).toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const progressPercent = durationSeconds > 0 ? (currentTime / durationSeconds) * 100 : 0;

  return (
    <div ref={containerRef} className="glass-card flex flex-col overflow-hidden bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl shadow-sm hover:border-[var(--border-strong)] transition-all group relative">
      <audio 
        ref={audioRef} 
        src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" 
        loop
        className="hidden" 
      />
      {/* Video/Audio dummy visualizer */}
      <div className="h-40 bg-gradient-to-b from-[var(--bg-elevated)] to-[var(--bg-base)] relative flex items-center justify-center overflow-hidden">
        <div className="flex gap-2 items-center h-16 z-10">
          {/* Simple animated bars to simulate audio when playing */}
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
            <div
              key={i}
              className={`audio-bar w-2 sm:w-2.5 rounded-full bg-gradient-to-t from-[var(--color-brand-blue)] to-[var(--color-brand-pink)] opacity-90 shadow-[var(--shadow-brand)] ${isPlaying ? "playing" : ""}`}
              style={{ height: isPlaying ? undefined : "15%" }}
            />
          ))}
        </div>
        
        {/* Decorative Grid */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNykiLz48L3N2Zz4=')] opacity-50 mix-blend-overlay pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-base)] via-transparent to-[var(--bg-base)] pointer-events-none opacity-40" />
      </div>

      {/* Controls */}
      <div className="p-4 space-y-4 bg-[var(--bg-card)] border-t border-[var(--border-subtle)] relative z-10">
        {/* Progress Bar */}
        <div
          ref={progressRef}
          role="slider"
          aria-valuemin={0}
          aria-valuemax={durationSeconds}
          aria-valuenow={currentTime}
          aria-label="Seek meeting timeline"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") onTimeUpdate(Math.min(currentTime + 5, durationSeconds));
            if (e.key === "ArrowLeft") onTimeUpdate(Math.max(currentTime - 5, 0));
          }}
          className="h-2 w-full bg-[var(--bg-elevated)] rounded-full cursor-pointer relative group flex items-center shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--interactive-primary)]"
          onClick={handleProgressClick}
        >
          <div
            className="absolute left-0 h-full bg-[var(--gradient-brand)] rounded-full transition-all duration-100 ease-linear shadow-[0_0_8px_rgba(156,39,176,0.5)]"
            style={{ width: `${progressPercent}%` }}
          />
          <div
            className="absolute w-4 h-4 bg-white rounded-full shadow-[0_0_12px_rgba(255,255,255,0.8)] opacity-0 group-hover:opacity-100 transition-opacity transform -translate-x-1/2 scale-75 group-hover:scale-100 duration-200"
            style={{ left: `${progressPercent}%` }}
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <button
              onClick={() => onPlayPause(!isPlaying)}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="w-11 h-11 rounded-full gradient-bg text-white flex items-center justify-center hover:scale-105 transition-transform shadow-[var(--shadow-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-card)] focus-visible:ring-[var(--interactive-primary)]"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 ml-1 fill-current" />}
            </button>
            <div className="text-[13px] font-medium font-mono text-[var(--text-primary)]">
              {formatTime(currentTime)} <span className="text-[var(--text-muted)] mx-1">/</span> <span className="text-[var(--text-secondary)]">{formatTime(durationSeconds)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <button aria-label="Volume" className="p-2 hover:text-[var(--text-primary)] transition-colors rounded-lg hover:bg-[var(--bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--interactive-primary)]">
              <Volume2 className="w-4 h-4" />
            </button>
            <button onClick={toggleFullscreen} aria-label="Fullscreen" className="p-2 hover:text-[var(--text-primary)] transition-colors rounded-lg hover:bg-[var(--bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--interactive-primary)]">
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
