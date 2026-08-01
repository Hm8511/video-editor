import React, { useState } from 'react';
import {
  Scissors,
  Palette,
  Image as ImageIcon,
  Mic,
  Music,
  Type,
  Layers,
  Sparkles,
  Plus,
  Trash2,
  Wand2,
  RefreshCw,
  Sliders,
  Play,
  Volume2,
  Check,
} from 'lucide-react';

import {
  ActiveTab,
  TrimConfig,
  ColorAdjustments,
  BackgroundConfig,
  VoicePitchConfig,
  MusicConfig,
  CaptionSegment,
  CaptionStyle,
  OverlayConfig,
  MusicTrack,
} from '../types';

import { PRESET_COLOR_GRADINGS, SAMPLE_BACKGROUND_IMAGES, SAMPLE_MUSIC_TRACKS } from '../data/samples';

interface ControlPanelProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  trim: TrimConfig;
  onTrimChange: (trim: TrimConfig) => void;
  colorAdjustments: ColorAdjustments;
  onColorChange: (color: ColorAdjustments) => void;
  background: BackgroundConfig;
  onBackgroundChange: (bg: BackgroundConfig) => void;
  voiceConfig: VoicePitchConfig;
  onVoiceChange: (voice: VoicePitchConfig) => void;
  musicConfig: MusicConfig;
  onMusicChange: (music: MusicConfig) => void;
  captions: CaptionSegment[];
  onCaptionsChange: (captions: CaptionSegment[]) => void;
  captionStyle: CaptionStyle;
  onCaptionStyleChange: (style: CaptionStyle) => void;
  overlay: OverlayConfig;
  onOverlayChange: (overlay: OverlayConfig) => void;
  videoDuration: number;
  onGenerateAICaptions: () => void;
  onGenerateAIBackground: (prompt: string) => Promise<void>;
  onEnhanceScript: (script: string) => Promise<string>;
  isAiGenerating: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  activeTab,
  onTabChange,
  trim,
  onTrimChange,
  colorAdjustments,
  onColorChange,
  background,
  onBackgroundChange,
  voiceConfig,
  onVoiceChange,
  musicConfig,
  onMusicChange,
  captions,
  onCaptionsChange,
  captionStyle,
  onCaptionStyleChange,
  overlay,
  onOverlayChange,
  videoDuration,
  onGenerateAICaptions,
  onGenerateAIBackground,
  onEnhanceScript,
  isAiGenerating,
}) => {
  const [aiBgPrompt, setAiBgPrompt] = useState('Futuristic cyber studio lounge with warm ambient lighting');
  const [scriptInput, setScriptInput] = useState('');
  const [scriptOutput, setScriptOutput] = useState('');
  const [isScriptLoading, setIsScriptLoading] = useState(false);

  const tabs = [
    { id: 'trim', label: 'Trim & Cut', icon: Scissors },
    { id: 'color', label: 'Color Grade', icon: Palette },
    { id: 'background', label: 'AI Background', icon: ImageIcon },
    { id: 'voice', label: 'Voice Pitch', icon: Mic },
    { id: 'music', label: 'Music BGM', icon: Music },
    { id: 'captions', label: 'Auto Captions', icon: Type },
    { id: 'overlay', label: 'PiP Overlay', icon: Layers },
    { id: 'ai-script', label: 'AI Director', icon: Sparkles },
  ] as const;

  const handleAddCaption = () => {
    const newCap: CaptionSegment = {
      id: `cap-${Date.now()}`,
      start: Math.min(0, trim.startSec),
      end: Math.min(3, videoDuration),
      text: 'New AI Caption Line',
      keyword: 'AI',
    };
    onCaptionsChange([...captions, newCap]);
  };

  const handleDeleteCaption = (id: string) => {
    onCaptionsChange(captions.filter((c) => c.id !== id));
  };

  const handleUpdateCaption = (id: string, key: keyof CaptionSegment, value: any) => {
    onCaptionsChange(
      captions.map((c) => (c.id === id ? { ...c, [key]: value } : c))
    );
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col h-full">
      {/* Navigation Tabs Header */}
      <div className="flex overflow-x-auto border-b border-slate-800 bg-slate-950/60 p-1.5 scrollbar-thin">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as ActiveTab)}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center space-x-2 whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Body */}
      <div className="p-4 overflow-y-auto max-h-[480px] space-y-4">
        {/* TAB 1: TRIM & CUT */}
        {activeTab === 'trim' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                <Scissors className="w-4 h-4 text-indigo-400" />
                Video Trimming & Duration
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                Duration: {(trim.endSec - trim.startSec).toFixed(1)}s
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Start Time (seconds)</label>
                <input
                  type="range"
                  min={0}
                  max={trim.endSec - 0.5}
                  step={0.1}
                  value={trim.startSec}
                  onChange={(e) => onTrimChange({ ...trim, startSec: parseFloat(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
                <div className="text-right text-xs text-indigo-300 font-mono">{trim.startSec.toFixed(1)}s</div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">End Time (seconds)</label>
                <input
                  type="range"
                  min={trim.startSec + 0.5}
                  max={videoDuration || 30}
                  step={0.1}
                  value={trim.endSec}
                  onChange={(e) => onTrimChange({ ...trim, endSec: parseFloat(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
                <div className="text-right text-xs text-indigo-300 font-mono">{trim.endSec.toFixed(1)}s</div>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">💡 Video Trimmer Tip:</p>
              <p>Drag the sliders or use quick social media presets to create optimal short clips for YouTube Shorts, Instagram Reels, or TikTok.</p>
            </div>
          </div>
        )}

        {/* TAB 2: COLOR GRADE & BRIGHTNESS */}
        {activeTab === 'color' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                <Palette className="w-4 h-4 text-pink-400" />
                Color Grading & Filters
              </h3>
              <button
                onClick={() =>
                  onColorChange({
                    brightness: 1.0,
                    contrast: 1.0,
                    saturation: 1.0,
                    hueShift: 0,
                    blur: 0,
                    sepia: 0,
                    invert: 0,
                    warmth: 0,
                  })
                }
                className="text-xs text-indigo-400 hover:underline"
              >
                Reset Colors
              </button>
            </div>

            {/* Presets Grid */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Cinematic Presets</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PRESET_COLOR_GRADINGS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => onColorChange(preset.style)}
                    className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg text-left text-xs flex items-center space-x-2 transition cursor-pointer"
                  >
                    <span className="text-base">{preset.icon}</span>
                    <span className="text-slate-200 font-medium truncate">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Fine-Tuning Sliders */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Brightness</span>
                    <span className="font-mono text-indigo-300">{Math.round(colorAdjustments.brightness * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.05}
                    value={colorAdjustments.brightness}
                    onChange={(e) => onColorChange({ ...colorAdjustments, brightness: parseFloat(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Contrast</span>
                    <span className="font-mono text-indigo-300">{Math.round(colorAdjustments.contrast * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.05}
                    value={colorAdjustments.contrast}
                    onChange={(e) => onColorChange({ ...colorAdjustments, contrast: parseFloat(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Saturation</span>
                    <span className="font-mono text-indigo-300">{Math.round(colorAdjustments.saturation * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2.5}
                    step={0.05}
                    value={colorAdjustments.saturation}
                    onChange={(e) => onColorChange({ ...colorAdjustments, saturation: parseFloat(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Hue Shift</span>
                    <span className="font-mono text-indigo-300">{colorAdjustments.hueShift}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={5}
                    value={colorAdjustments.hueShift}
                    onChange={(e) => onColorChange({ ...colorAdjustments, hueShift: parseInt(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Sepia Film</span>
                    <span className="font-mono text-indigo-300">{colorAdjustments.sepia}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={colorAdjustments.sepia}
                    onChange={(e) => onColorChange({ ...colorAdjustments, sepia: parseInt(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Soft Blur</span>
                    <span className="font-mono text-indigo-300">{colorAdjustments.blur}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={colorAdjustments.blur}
                    onChange={(e) => onColorChange({ ...colorAdjustments, blur: parseFloat(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: AI BACKGROUND REMOVAL & REPLACEMENT */}
        {activeTab === 'background' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-400" />
                AI Background Removal & Replacement
              </h3>
            </div>

            {/* Background Modes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'original', label: 'Original' },
                { id: 'chromakey', label: 'Green Screen AI' },
                { id: 'image', label: 'Custom Backdrop' },
                { id: 'color', label: 'Solid Color' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => onBackgroundChange({ ...background, mode: m.id as any })}
                  className={`p-2 rounded-lg text-xs font-medium border transition cursor-pointer ${
                    background.mode === m.id
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Chroma Key Controls */}
            {background.mode === 'chromakey' && (
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-3">
                <p className="text-xs text-slate-300 font-medium">Chroma Key Keying Controls:</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400">Keying Color</label>
                    <div className="flex items-center space-x-2 mt-1">
                      <input
                        type="color"
                        value={background.keyColor || '#00ff00'}
                        onChange={(e) => onBackgroundChange({ ...background, keyColor: e.target.value })}
                        className="w-8 h-8 rounded border border-slate-700 bg-slate-900 cursor-pointer"
                      />
                      <span className="font-mono text-xs text-slate-300">{background.keyColor}</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400">Color Tolerance</label>
                    <input
                      type="range"
                      min={0.05}
                      max={0.5}
                      step={0.01}
                      value={background.tolerance || 0.2}
                      onChange={(e) => onBackgroundChange({ ...background, tolerance: parseFloat(e.target.value) })}
                      className="w-full accent-emerald-500 mt-1"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* AI Background Generator via Gemini */}
            {(background.mode === 'image' || background.mode === 'chromakey') && (
              <div className="space-y-3 bg-slate-950/80 p-3.5 rounded-xl border border-indigo-500/30">
                <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-300">
                  <Wand2 className="w-4 h-4 text-indigo-400" />
                  <span>Generate New AI Studio Background</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiBgPrompt}
                    onChange={(e) => setAiBgPrompt(e.target.value)}
                    placeholder="Describe studio background (e.g. Cyberpunk podcast studio)..."
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => onGenerateAIBackground(aiBgPrompt)}
                    disabled={isAiGenerating}
                    className="px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition disabled:opacity-50 cursor-pointer"
                  >
                    {isAiGenerating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Generate</span>
                  </button>
                </div>

                {/* Preset Studio Backgrounds */}
                <div className="pt-2">
                  <p className="text-[11px] text-slate-400 mb-1.5">Or choose preset studio backdrop:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SAMPLE_BACKGROUND_IMAGES.map((img) => (
                      <button
                        key={img.name}
                        onClick={() => onBackgroundChange({ ...background, imageUrl: img.url, mode: 'image' })}
                        className="group relative rounded-lg overflow-hidden border border-slate-800 hover:border-indigo-500 transition h-16 cursor-pointer text-left"
                      >
                        <img src={img.url} alt={img.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                        <div className="absolute inset-0 bg-slate-950/60 p-1 flex items-end">
                          <span className="text-[10px] text-white font-medium truncate">{img.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: VOICE PITCH & VOICE CHANGE */}
        {activeTab === 'voice' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                <Mic className="w-4 h-4 text-amber-400" />
                Voice Pitch Shift & Audio FX
              </h3>
              <button
                onClick={() => onVoiceChange({ pitchSemitones: 0, echoDelay: 0, echoFeedback: 0, videoVolume: 1.0 })}
                className="text-xs text-indigo-400 hover:underline"
              >
                Reset Voice
              </button>
            </div>

            {/* Pitch Presets */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Voice Pitch Presets</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Normal Voice', semitones: 0, icon: '👤' },
                  { label: 'Deep Male (-4)', semitones: -4, icon: '🧔' },
                  { label: 'Sharp / Child (+4)', semitones: 4, icon: '🧒' },
                  { label: 'Chipmunk (+8)', semitones: 8, icon: '🐿️' },
                ].map((p) => (
                  <button
                    key={p.label}
                    onClick={() => onVoiceChange({ ...voiceConfig, pitchSemitones: p.semitones })}
                    className={`p-2.5 rounded-lg border text-xs text-left transition cursor-pointer flex items-center space-x-2 ${
                      voiceConfig.pitchSemitones === p.semitones
                        ? 'bg-amber-600/30 border-amber-500 text-amber-200 font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-base">{p.icon}</span>
                    <span className="truncate">{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Pitch Slider */}
            <div className="space-y-1 pt-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Custom Pitch Shift (Semitones)</span>
                <span className="font-mono text-amber-300">
                  {voiceConfig.pitchSemitones > 0 ? `+${voiceConfig.pitchSemitones}` : voiceConfig.pitchSemitones} semitones
                </span>
              </div>
              <input
                type="range"
                min={-12}
                max={12}
                step={1}
                value={voiceConfig.pitchSemitones}
                onChange={(e) => onVoiceChange({ ...voiceConfig, pitchSemitones: parseInt(e.target.value) })}
                className="w-full accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>-12 (Deep Bass)</span>
                <span>0 (Normal)</span>
                <span>+12 (High Cartoon)</span>
              </div>
            </div>

            {/* Echo & Volume Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Echo Delay</span>
                  <span className="font-mono text-amber-300">{voiceConfig.echoDelay.toFixed(2)}s</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.5}
                  step={0.05}
                  value={voiceConfig.echoDelay}
                  onChange={(e) => onVoiceChange({ ...voiceConfig, echoDelay: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Voice Volume</span>
                  <span className="font-mono text-amber-300">{Math.round(voiceConfig.videoVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={voiceConfig.videoVolume}
                  onChange={(e) => onVoiceChange({ ...voiceConfig, videoVolume: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: BACKGROUND MUSIC OVERLAY */}
        {activeTab === 'music' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                <Music className="w-4 h-4 text-purple-400" />
                Background Music & Audio Mixing
              </h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={musicConfig.enabled}
                  onChange={(e) => onMusicChange({ ...musicConfig, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                <span className="ml-2 text-xs font-medium text-slate-300">Enable Music</span>
              </label>
            </div>

            {/* Music Tracks Library */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Royalty-Free Music Tracks</label>
              <div className="space-y-2">
                {SAMPLE_MUSIC_TRACKS.map((track) => (
                  <div
                    key={track.id}
                    onClick={() =>
                      onMusicChange({
                        ...musicConfig,
                        enabled: true,
                        trackUrl: track.url,
                        trackName: track.name,
                      })
                    }
                    className={`p-2.5 rounded-lg border text-xs flex items-center justify-between cursor-pointer transition ${
                      musicConfig.trackName === track.name && musicConfig.enabled
                        ? 'bg-purple-900/30 border-purple-500 text-purple-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div>
                      <p className="font-semibold">{track.name}</p>
                      <p className="text-[10px] text-slate-400">{track.genre}</p>
                    </div>
                    {musicConfig.trackName === track.name && musicConfig.enabled && (
                      <Check className="w-4 h-4 text-purple-400" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Volume Slider */}
            <div className="space-y-1 pt-2 border-t border-slate-800">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Music Volume</span>
                <span className="font-mono text-purple-300">{Math.round(musicConfig.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1.0}
                step={0.05}
                value={musicConfig.volume}
                onChange={(e) => onMusicChange({ ...musicConfig, volume: parseFloat(e.target.value) })}
                className="w-full accent-purple-500"
              />
            </div>
          </div>
        )}

        {/* TAB 6: AUTO AI CAPTIONS & SUBTITLES */}
        {activeTab === 'captions' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                <Type className="w-4 h-4 text-indigo-400" />
                Auto AI Subtitles & Captions
              </h3>
              <button
                onClick={onGenerateAICaptions}
                disabled={isAiGenerating}
                className="px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-md hover:from-indigo-600 cursor-pointer disabled:opacity-50"
              >
                {isAiGenerating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                <span>Auto AI Captions</span>
              </button>
            </div>

            {/* Subtitle Styling Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
              <div>
                <label className="text-[10px] text-slate-400">Position</label>
                <select
                  value={captionStyle.position}
                  onChange={(e) => onCaptionStyleChange({ ...captionStyle, position: e.target.value as any })}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-slate-200 mt-0.5"
                >
                  <option value="bottom">Bottom</option>
                  <option value="center">Center</option>
                  <option value="top">Top</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400">Text Color</label>
                <input
                  type="color"
                  value={captionStyle.fontColor}
                  onChange={(e) => onCaptionStyleChange({ ...captionStyle, fontColor: e.target.value })}
                  className="w-full h-7 rounded border border-slate-700 bg-slate-900 cursor-pointer mt-0.5"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400">Highlight</label>
                <input
                  type="color"
                  value={captionStyle.highlightColor}
                  onChange={(e) => onCaptionStyleChange({ ...captionStyle, highlightColor: e.target.value })}
                  className="w-full h-7 rounded border border-slate-700 bg-slate-900 cursor-pointer mt-0.5"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400">Font Size</label>
                <input
                  type="number"
                  min={14}
                  max={48}
                  value={captionStyle.fontSize}
                  onChange={(e) => onCaptionStyleChange({ ...captionStyle, fontSize: parseInt(e.target.value) || 28 })}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-slate-200 mt-0.5 font-mono"
                />
              </div>
            </div>

            {/* Captions Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">Caption Segments ({captions.length})</span>
                <button
                  onClick={handleAddCaption}
                  className="text-xs text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Segment
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {captions.length === 0 ? (
                  <div className="text-center p-6 bg-slate-950 border border-slate-800 rounded-lg text-slate-500 text-xs">
                    No captions added yet. Click <strong>Auto AI Captions</strong> above to generate subtitles automatically with Gemini!
                  </div>
                ) : (
                  captions.map((cap) => (
                    <div key={cap.id} className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-400">Start:</span>
                        <input
                          type="number"
                          step={0.1}
                          value={cap.start}
                          onChange={(e) => handleUpdateCaption(cap.id, 'start', parseFloat(e.target.value) || 0)}
                          className="w-14 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 font-mono text-indigo-300 text-center"
                        />
                        <span className="text-slate-400">End:</span>
                        <input
                          type="number"
                          step={0.1}
                          value={cap.end}
                          onChange={(e) => handleUpdateCaption(cap.id, 'end', parseFloat(e.target.value) || 0)}
                          className="w-14 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 font-mono text-indigo-300 text-center"
                        />
                        <button
                          onClick={() => handleDeleteCaption(cap.id)}
                          className="ml-auto text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={cap.text}
                        onChange={(e) => handleUpdateCaption(cap.id, 'text', e.target.value)}
                        placeholder="Caption text..."
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200"
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: PIP & WATERMARK OVERLAY */}
        {activeTab === 'overlay' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Picture-in-Picture (PiP) & Logo Overlay
              </h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={overlay.enabled}
                  onChange={(e) => onOverlayChange({ ...overlay, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-600"></div>
                <span className="ml-2 text-xs font-medium text-slate-300">Enable Overlay</span>
              </label>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-300">Overlay Image / Logo URL</label>
                <input
                  type="text"
                  value={overlay.url}
                  onChange={(e) => onOverlayChange({ ...overlay, url: e.target.value })}
                  placeholder="https://example.com/logo.png"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 mt-1"
                />
              </div>

              {/* Quick Position Presets */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Quick Position Presets</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: 'Top Right Logo', x: 85, y: 15 },
                    { label: 'Top Left Watermark', x: 15, y: 15 },
                    { label: 'Bottom Right Inset', x: 85, y: 80 },
                    { label: 'Center PiP', x: 50, y: 50 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      onClick={() => onOverlayChange({ ...overlay, enabled: true, xPercent: p.x, yPercent: p.y })}
                      className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-xs text-slate-300 text-center transition cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scale & Opacity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Overlay Scale</span>
                    <span className="font-mono text-cyan-300">{Math.round(overlay.scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.6}
                    step={0.05}
                    value={overlay.scale}
                    onChange={(e) => onOverlayChange({ ...overlay, scale: parseFloat(e.target.value) })}
                    className="w-full accent-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Opacity</span>
                    <span className="font-mono text-cyan-300">{Math.round(overlay.opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1.0}
                    step={0.05}
                    value={overlay.opacity}
                    onChange={(e) => onOverlayChange({ ...overlay, opacity: parseFloat(e.target.value) })}
                    className="w-full accent-cyan-500"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: AI DIRECTOR & SCRIPT ASSISTANT */}
        {activeTab === 'ai-script' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                AI Video Director & Hook Enhancer
              </h3>
            </div>

            <p className="text-xs text-slate-400">
              Type your video script, topic, or dialogue below. Gemini AI will optimize it with viral hooks, visual cut recommendations, and background music vibes.
            </p>

            <textarea
              rows={3}
              value={scriptInput}
              onChange={(e) => setScriptInput(e.target.value)}
              placeholder="e.g. Welcome to my channel! Today we are testing AI video editing tools..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            />

            <button
              onClick={async () => {
                if (!scriptInput) return;
                setIsScriptLoading(true);
                const res = await onEnhanceScript(scriptInput);
                setScriptOutput(res);
                setIsScriptLoading(false);
              }}
              disabled={isScriptLoading || !scriptInput}
              className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 transition disabled:opacity-50 cursor-pointer"
            >
              {isScriptLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              <span>Enhance Script & Visual Cuts</span>
            </button>

            {scriptOutput && (
              <div className="p-3 bg-slate-950 border border-purple-500/30 rounded-lg text-xs text-slate-300 space-y-2 max-h-48 overflow-y-auto whitespace-pre-wrap">
                <p className="font-semibold text-purple-300">🎬 Gemini Director Recommendations:</p>
                <div>{scriptOutput}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
