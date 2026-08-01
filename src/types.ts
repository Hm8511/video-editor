export interface VideoSource {
  id: string;
  name: string;
  url: string;
  duration: number;
  width: number;
  height: number;
  isSample?: boolean;
}

export interface TrimConfig {
  startSec: number;
  endSec: number;
}

export interface ColorAdjustments {
  brightness: number; // 0.5 to 2.0 (default 1.0)
  contrast: number;   // 0.5 to 2.0 (default 1.0)
  saturation: number; // 0 to 2.5 (default 1.0)
  hueShift: number;   // -180 to 180 deg (default 0)
  blur: number;       // 0 to 10 px
  sepia: number;      // 0 to 100 %
  invert: number;     // 0 to 100 %
  warmth: number;     // -50 to 50
}

export type BackgroundMode = 'original' | 'color' | 'image' | 'chromakey';

export interface BackgroundConfig {
  mode: BackgroundMode;
  color: string;
  imageUrl: string;
  keyColor: string; // Hex e.g. #00ff00
  tolerance: number; // 0.05 to 0.5
  smoothness: number; // 0 to 0.2
}

export interface VoicePitchConfig {
  pitchSemitones: number; // -12 to +12
  echoDelay: number;     // 0 to 0.5 sec
  echoFeedback: number;  // 0 to 0.8
  videoVolume: number;   // 0 to 1.5
}

export interface MusicTrack {
  id: string;
  name: string;
  genre: string;
  url: string;
  duration?: number;
}

export interface MusicConfig {
  enabled: boolean;
  trackUrl: string;
  trackName: string;
  volume: number; // 0 to 1.0
  loop: boolean;
}

export interface CaptionSegment {
  id: string;
  start: number;
  end: number;
  text: string;
  keyword?: string;
}

export interface CaptionStyle {
  fontSize: number; // e.g. 28
  fontColor: string; // e.g. #FFFF00
  bgColor: string;   // e.g. rgba(0,0,0,0.7)
  position: 'top' | 'center' | 'bottom';
  fontWeight: 'normal' | 'bold' | '800';
  highlightColor: string; // e.g. #FF3366
}

export interface OverlayConfig {
  enabled: boolean;
  url: string;
  type: 'image' | 'video';
  xPercent: number; // 0 to 100
  yPercent: number; // 0 to 100
  scale: number;    // 0.05 to 0.8
  opacity: number;  // 0.1 to 1.0
}

export type ActiveTab = 'trim' | 'color' | 'background' | 'voice' | 'music' | 'captions' | 'overlay' | 'ai-script';
