import React from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Scissors, Clock, Sparkles } from 'lucide-react';
import { TrimConfig } from '../types';

interface TimelineProps {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  trim: TrimConfig;
  onPlayToggle: () => void;
  onSeek: (time: number) => void;
  onTrimChange: (trim: TrimConfig) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  currentTime,
  duration,
  isPlaying,
  trim,
  onPlayToggle,
  onSeek,
  onTrimChange,
  isMuted,
  onToggleMute,
}) => {
  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  const safeDuration = duration > 0 ? duration : 30;
  const trimmedDuration = Math.max(0, trim.endSec - trim.startSec);

  const startPercent = (trim.startSec / safeDuration) * 100;
  const endPercent = (trim.endSec / safeDuration) * 100;
  const currentPercent = (currentTime / safeDuration) * 100;

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 text-white shadow-lg space-y-3">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        {/* Playback Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onPlayToggle}
            className="w-10 h-10 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition shadow-md shadow-indigo-600/30 cursor-pointer"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          <button
            onClick={() => onSeek(trim.startSec)}
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition border border-slate-700 cursor-pointer"
            title="Jump to Trim Start"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleMute}
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition border border-slate-700 cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Time Displays */}
          <div className="ml-2 px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg font-mono text-xs sm:text-sm text-indigo-300 flex items-center space-x-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{formatTime(currentTime)}</span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400">{formatTime(safeDuration)}</span>
          </div>
        </div>

        {/* Trim Quick Presets */}
        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-slate-400 text-[11px] font-medium hidden sm:inline">Shorts Presets:</span>
          <button
            onClick={() => onTrimChange({ startSec: 0, endSec: Math.min(15, safeDuration) })}
            className="px-2.5 py-1 bg-slate-800 hover:bg-indigo-900/50 hover:text-indigo-300 text-slate-300 rounded border border-slate-700 text-[11px] transition cursor-pointer"
          >
            15s Reel
          </button>
          <button
            onClick={() => onTrimChange({ startSec: 0, endSec: Math.min(30, safeDuration) })}
            className="px-2.5 py-1 bg-slate-800 hover:bg-indigo-900/50 hover:text-indigo-300 text-slate-300 rounded border border-slate-700 text-[11px] transition cursor-pointer"
          >
            30s Clip
          </button>
          <button
            onClick={() => onTrimChange({ startSec: 0, endSec: safeDuration })}
            className="px-2.5 py-1 bg-slate-800 hover:bg-indigo-900/50 hover:text-indigo-300 text-slate-300 rounded border border-slate-700 text-[11px] transition cursor-pointer"
          >
            Full Length
          </button>
        </div>
      </div>

      {/* Interactive Trimmer & Scrubber Strip */}
      <div className="relative pt-2 pb-1">
        {/* Timeline Track Container */}
        <div className="relative h-12 bg-slate-950 border border-slate-800 rounded-lg overflow-hidden flex items-center cursor-pointer select-none">
          {/* Simulated Video Frame Thumbnail Strip */}
          <div className="absolute inset-0 opacity-20 flex justify-between items-center pointer-events-none px-2">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="h-8 w-10 bg-slate-700/50 rounded border border-slate-600/30 flex items-center justify-center">
                <Scissors className="w-3 h-3 text-slate-500" />
              </div>
            ))}
          </div>

          {/* Dimmed Out Unused Left */}
          <div
            className="absolute left-0 top-0 bottom-0 bg-slate-950/80 backdrop-blur-[1px] z-10 border-r border-indigo-500/50"
            style={{ width: `${startPercent}%` }}
          />

          {/* Active Trimmed Region Highlight */}
          <div
            className="absolute top-0 bottom-0 bg-indigo-500/15 border-t-2 border-b-2 border-indigo-500 z-10"
            style={{ left: `${startPercent}%`, width: `${endPercent - startPercent}%` }}
          />

          {/* Dimmed Out Unused Right */}
          <div
            className="absolute right-0 top-0 bottom-0 bg-slate-950/80 backdrop-blur-[1px] z-10 border-l border-indigo-500/50"
            style={{ width: `${100 - endPercent}%` }}
          />

          {/* Playhead Marker */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)] z-30 pointer-events-none flex flex-col items-center justify-between"
            style={{ left: `${Math.min(100, Math.max(0, currentPercent))}%` }}
          >
            <div className="w-3 h-3 bg-rose-500 rounded-full -mt-1.5 shadow" />
            <div className="w-3 h-3 bg-rose-500 rounded-full -mb-1.5 shadow" />
          </div>

          {/* Seek Input Overlay */}
          <input
            type="range"
            min={0}
            max={safeDuration}
            step={0.05}
            value={currentTime}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 z-20 cursor-pointer"
          />
        </div>

        {/* Start / End Handles Control Row */}
        <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-2 flex items-center justify-between">
            <span className="text-slate-400 font-medium">Trim Start:</span>
            <div className="flex items-center space-x-1">
              <input
                type="number"
                min={0}
                max={trim.endSec - 0.5}
                step={0.1}
                value={Number(trim.startSec.toFixed(1))}
                onChange={(e) => {
                  const val = Math.max(0, parseFloat(e.target.value) || 0);
                  if (val < trim.endSec) {
                    onTrimChange({ ...trim, startSec: val });
                  }
                }}
                className="w-16 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right font-mono text-indigo-300 text-xs focus:outline-none focus:border-indigo-500"
              />
              <span className="text-slate-500">s</span>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-2 flex items-center justify-between">
            <span className="text-slate-400 font-medium">Trim End:</span>
            <div className="flex items-center space-x-1">
              <input
                type="number"
                min={trim.startSec + 0.5}
                max={safeDuration}
                step={0.1}
                value={Number(trim.endSec.toFixed(1))}
                onChange={(e) => {
                  const val = Math.min(safeDuration, parseFloat(e.target.value) || safeDuration);
                  if (val > trim.startSec) {
                    onTrimChange({ ...trim, endSec: val });
                  }
                }}
                className="w-16 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right font-mono text-indigo-300 text-xs focus:outline-none focus:border-indigo-500"
              />
              <span className="text-slate-500">s</span>
            </div>
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>Active Clip Duration: <strong className="text-emerald-400 font-mono">{trimmedDuration.toFixed(1)}s</strong></span>
          <span>Original Length: <strong className="text-slate-300 font-mono">{safeDuration.toFixed(1)}s</strong></span>
        </div>
      </div>
    </div>
  );
};
