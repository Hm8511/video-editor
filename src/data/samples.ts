import { VideoSource, MusicTrack, ColorAdjustments } from '../types';

export const SAMPLE_VIDEOS: VideoSource[] = [
  {
    id: 'sample-1',
    name: 'Tech Vlog & Creator',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: 15,
    width: 1280,
    height: 720,
    isSample: true,
  },
  {
    id: 'sample-2',
    name: 'Nature & Landscape',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    duration: 15,
    width: 1280,
    height: 720,
    isSample: true,
  },
  {
    id: 'sample-3',
    name: 'Urban Motion & Action',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    duration: 60,
    width: 1280,
    height: 720,
    isSample: true,
  },
  {
    id: 'sample-4',
    name: 'Cinematic Elephant Trailer',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    duration: 30,
    width: 1280,
    height: 720,
    isSample: true,
  },
];

export const SAMPLE_BACKGROUND_IMAGES = [
  {
    name: 'Modern Studio Lounge',
    url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1280&q=80',
  },
  {
    name: 'Cyberpunk Neon Room',
    url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1280&q=80',
  },
  {
    name: 'Cozy Bookshelf Library',
    url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1280&q=80',
  },
  {
    name: 'Sunset Ocean View',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1280&q=80',
  },
  {
    name: 'Minimalist Office Studio',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1280&q=80',
  },
];

export const SAMPLE_MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'music-1',
    name: 'Upbeat Energetic Beats',
    genre: 'Pop / Vlog',
    url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=upbeat-pop-112191.mp3',
  },
  {
    id: 'music-2',
    name: 'Relaxing Lofi Chill',
    genre: 'Lofi / Hip Hop',
    url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=lofi-study-112191.mp3',
  },
  {
    id: 'music-3',
    name: 'Cinematic Inspiration',
    genre: 'Orchestral',
    url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a8e1b1.mp3?filename=cinematic-atmosphere-112191.mp3',
  },
  {
    id: 'music-4',
    name: 'Synthwave Night Ride',
    genre: 'Electronic',
    url: 'https://cdn.pixabay.com/download/audio/2021/08/09/audio_8b71d6006e.mp3?filename=synthwave-112191.mp3',
  },
];

export const PRESET_COLOR_GRADINGS: { name: string; icon: string; style: ColorAdjustments }[] = [
  {
    name: 'Original',
    icon: '✨',
    style: { brightness: 1.0, contrast: 1.0, saturation: 1.0, hueShift: 0, blur: 0, sepia: 0, invert: 0, warmth: 0 },
  },
  {
    name: 'Cinematic Vlog',
    icon: '🎬',
    style: { brightness: 1.1, contrast: 1.25, saturation: 1.2, hueShift: -5, blur: 0, sepia: 0, invert: 0, warmth: 10 },
  },
  {
    name: 'Vibrant Pop',
    icon: '🌈',
    style: { brightness: 1.15, contrast: 1.15, saturation: 1.6, hueShift: 0, blur: 0, sepia: 0, invert: 0, warmth: 5 },
  },
  {
    name: 'Vintage Film 70s',
    icon: '📷',
    style: { brightness: 1.05, contrast: 1.1, saturation: 0.85, hueShift: 10, blur: 0, sepia: 35, invert: 0, warmth: 20 },
  },
  {
    name: 'Moody Cyberpunk',
    icon: '🌆',
    style: { brightness: 0.95, contrast: 1.35, saturation: 1.4, hueShift: -30, blur: 0, sepia: 0, invert: 0, warmth: -25 },
  },
  {
    name: 'Black & White Film',
    icon: '🏁',
    style: { brightness: 1.05, contrast: 1.4, saturation: 0, hueShift: 0, blur: 0, sepia: 0, invert: 0, warmth: 0 },
  },
];
