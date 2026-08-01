import React, { useState, useRef, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { VideoCanvas } from './components/VideoCanvas';
import { Timeline } from './components/Timeline';
import { ControlPanel } from './components/ControlPanel';
import { ExportModal } from './components/ExportModal';
import { SampleVideosModal } from './components/SampleVideosModal';

import {
  VideoSource,
  TrimConfig,
  ColorAdjustments,
  BackgroundConfig,
  VoicePitchConfig,
  MusicConfig,
  CaptionSegment,
  CaptionStyle,
  OverlayConfig,
  ActiveTab,
} from './types';

import { SAMPLE_VIDEOS, SAMPLE_BACKGROUND_IMAGES } from './data/samples';
import { VideoAudioEngine } from './utils/audioPitch';

export default function App() {
  const [currentVideo, setCurrentVideo] = useState<VideoSource>(SAMPLE_VIDEOS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(SAMPLE_VIDEOS[0].duration);
  const [isMuted, setIsMuted] = useState(false);

  const [trim, setTrim] = useState<TrimConfig>({ startSec: 0, endSec: SAMPLE_VIDEOS[0].duration });

  const [colorAdjustments, setColorAdjustments] = useState<ColorAdjustments>({
    brightness: 1.0,
    contrast: 1.0,
    saturation: 1.0,
    hueShift: 0,
    blur: 0,
    sepia: 0,
    invert: 0,
    warmth: 0,
  });

  const [background, setBackground] = useState<BackgroundConfig>({
    mode: 'original',
    color: '#0f172a',
    imageUrl: SAMPLE_BACKGROUND_IMAGES[0].url,
    keyColor: '#00ff00',
    tolerance: 0.2,
    smoothness: 0.1,
  });

  const [voiceConfig, setVoiceConfig] = useState<VoicePitchConfig>({
    pitchSemitones: 0,
    echoDelay: 0,
    echoFeedback: 0,
    videoVolume: 1.0,
  });

  const [musicConfig, setMusicConfig] = useState<MusicConfig>({
    enabled: false,
    trackUrl: '',
    trackName: '',
    volume: 0.3,
    loop: true,
  });

  const [captions, setCaptions] = useState<CaptionSegment[]>([
    {
      id: 'cap-1',
      start: 0.5,
      end: 3.5,
      text: '🚀 Welcome to AI Video Studio!',
      keyword: 'AI Video Studio',
    },
    {
      id: 'cap-2',
      start: 4.0,
      end: 7.5,
      text: '✨ Auto AI Captions & Pitch Shift in real-time!',
      keyword: 'Pitch Shift',
    },
  ]);

  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>({
    fontSize: 28,
    fontColor: '#FFFFFF',
    bgColor: 'rgba(15, 23, 42, 0.85)',
    position: 'bottom',
    fontWeight: 'bold',
    highlightColor: '#FFD700',
  });

  const [overlay, setOverlay] = useState<OverlayConfig>({
    enabled: false,
    url: 'https://cdn-icons-png.flaticon.com/512/1384/1384060.png',
    type: 'image',
    xPercent: 85,
    yPercent: 15,
    scale: 0.15,
    opacity: 0.9,
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('trim');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isSamplesModalOpen, setIsSamplesModalOpen] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioEngineRef = useRef<VideoAudioEngine | null>(null);

  // Initialize Audio Engine
  useEffect(() => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = new VideoAudioEngine();
    }
  }, []);

  // Update Audio Settings on Video change or Voice Pitch change
  useEffect(() => {
    const video = videoRef.current;
    if (video && audioEngineRef.current) {
      audioEngineRef.current.init(video, musicAudioRef.current);
      audioEngineRef.current.setVideoPitch(voiceConfig.pitchSemitones, video);
      audioEngineRef.current.setEcho(voiceConfig.echoDelay, voiceConfig.echoFeedback);
      audioEngineRef.current.setVideoVolume(isMuted ? 0 : voiceConfig.videoVolume);
    }
  }, [voiceConfig, isMuted, currentVideo]);

  // Handle Music BGM playback
  useEffect(() => {
    const music = musicAudioRef.current;
    if (!music) return;

    if (musicConfig.enabled && musicConfig.trackUrl) {
      if (music.src !== musicConfig.trackUrl) {
        music.src = musicConfig.trackUrl;
      }
      music.volume = musicConfig.volume;
      if (isPlaying) {
        music.play().catch(() => {});
      } else {
        music.pause();
      }
    } else {
      music.pause();
    }
  }, [musicConfig, isPlaying]);

  // Handle Video Selection
  const handleSelectVideo = (video: VideoSource) => {
    setCurrentVideo(video);
    setTrim({ startSec: 0, endSec: video.duration });
    setCurrentTime(0);
    setIsPlaying(false);
  };

  // Handle Custom Video Upload
  const handleUploadCustomVideo = (file: File) => {
    const url = URL.createObjectURL(file);
    const newVideo: VideoSource = {
      id: `custom-${Date.now()}`,
      name: file.name,
      url,
      duration: 30,
      width: 1280,
      height: 720,
    };
    handleSelectVideo(newVideo);
  };

  // AI Function: Auto Generate Captions via Gemini
  const handleGenerateAICaptions = async () => {
    try {
      setIsAiGenerating(true);
      const res = await fetch('/api/generate-captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoContext: currentVideo.name,
          duration: Math.round(trim.endSec - trim.startSec),
        }),
      });

      const data = await res.json();
      if (data.success && Array.isArray(data.captions)) {
        const formattedCaps: CaptionSegment[] = data.captions.map((c: any, index: number) => ({
          id: `ai-cap-${index}-${Date.now()}`,
          start: c.start || index * 3,
          end: c.end || (index + 1) * 3,
          text: c.text || 'AI Generated Subtitle',
          keyword: c.keyword || '',
        }));
        setCaptions(formattedCaps);
      }
    } catch (err) {
      console.error('Failed to generate AI captions:', err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  // AI Function: Generate AI Background Image via Gemini
  const handleGenerateAIBackground = async (prompt: string) => {
    try {
      setIsAiGenerating(true);
      const res = await fetch('/api/generate-ai-background', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      if (data.success && data.imageUrl) {
        setBackground({
          ...background,
          mode: 'image',
          imageUrl: data.imageUrl,
        });
      }
    } catch (err) {
      console.error('Failed to generate AI background:', err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  // AI Function: Script Enhancement via Gemini
  const handleEnhanceScript = async (script: string): Promise<string> => {
    try {
      const res = await fetch('/api/ai-script-enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script }),
      });

      const data = await res.json();
      return data.enhancement || 'Script enhancement complete.';
    } catch (err: any) {
      return `Script enhancement error: ${err.message}`;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Hidden BGM Audio element */}
      <audio ref={musicAudioRef} loop={musicConfig.loop} className="hidden" />

      {/* Top Navbar */}
      <Navbar
        appName="AI Video Studio"
        onOpenSamples={() => setIsSamplesModalOpen(true)}
        onUploadClick={() => setIsSamplesModalOpen(true)}
        onExportClick={() => setIsExportModalOpen(true)}
        onOpenAIScript={() => setActiveTab('ai-script')}
        isProcessing={isAiGenerating}
      />

      {/* Main Workspace Grid */}
      <main className="flex-1 p-3 sm:p-5 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Canvas Preview & Timeline Trimmer */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <VideoCanvas
            videoUrl={currentVideo.url}
            currentTime={currentTime}
            isPlaying={isPlaying}
            trim={trim}
            colorAdjustments={colorAdjustments}
            background={background}
            captions={captions}
            captionStyle={captionStyle}
            overlay={overlay}
            onTimeUpdate={(time) => setCurrentTime(time)}
            onDurationChange={(dur) => {
              setVideoDuration(dur);
              setTrim((prev) => ({ ...prev, endSec: Math.min(prev.endSec || dur, dur) }));
            }}
            onEnded={() => setIsPlaying(false)}
            videoRef={videoRef}
            canvasRef={canvasRef}
          />

          <Timeline
            currentTime={currentTime}
            duration={videoDuration}
            isPlaying={isPlaying}
            trim={trim}
            onPlayToggle={() => {
              if (audioEngineRef.current) audioEngineRef.current.resume();
              setIsPlaying(!isPlaying);
            }}
            onSeek={(time) => {
              setCurrentTime(time);
              if (videoRef.current) videoRef.current.currentTime = time;
            }}
            onTrimChange={(newTrim) => setTrim(newTrim)}
            isMuted={isMuted}
            onToggleMute={() => setIsMuted(!isMuted)}
          />
        </div>

        {/* Right Column: Multi-Tool Editing Panel */}
        <div className="lg:col-span-5 h-full">
          <ControlPanel
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            trim={trim}
            onTrimChange={setTrim}
            colorAdjustments={colorAdjustments}
            onColorChange={setColorAdjustments}
            background={background}
            onBackgroundChange={setBackground}
            voiceConfig={voiceConfig}
            onVoiceChange={setVoiceConfig}
            musicConfig={musicConfig}
            onMusicChange={setMusicConfig}
            captions={captions}
            onCaptionsChange={setCaptions}
            captionStyle={captionStyle}
            onCaptionStyleChange={setCaptionStyle}
            overlay={overlay}
            onOverlayChange={setOverlay}
            videoDuration={videoDuration}
            onGenerateAICaptions={handleGenerateAICaptions}
            onGenerateAIBackground={handleGenerateAIBackground}
            onEnhanceScript={handleEnhanceScript}
            isAiGenerating={isAiGenerating}
          />
        </div>
      </main>

      {/* Modals */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        canvasRef={canvasRef}
        videoRef={videoRef}
        trimmedDuration={trim.endSec - trim.startSec}
        trimStart={trim.startSec}
        trimEnd={trim.endSec}
      />

      <SampleVideosModal
        isOpen={isSamplesModalOpen}
        onClose={() => setIsSamplesModalOpen(false)}
        onSelectVideo={handleSelectVideo}
        onUploadCustomVideo={handleUploadCustomVideo}
      />
    </div>
  );
}
