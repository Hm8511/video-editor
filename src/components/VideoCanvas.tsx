import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  ColorAdjustments,
  BackgroundConfig,
  CaptionSegment,
  CaptionStyle,
  OverlayConfig,
  TrimConfig,
} from '../types';

interface VideoCanvasProps {
  videoUrl: string;
  currentTime: number;
  isPlaying: boolean;
  trim: TrimConfig;
  colorAdjustments: ColorAdjustments;
  background: BackgroundConfig;
  captions: CaptionSegment[];
  captionStyle: CaptionStyle;
  overlay: OverlayConfig;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onEnded: () => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export const VideoCanvas: React.FC<VideoCanvasProps> = ({
  videoUrl,
  currentTime,
  isPlaying,
  trim,
  colorAdjustments,
  background,
  captions,
  captionStyle,
  overlay,
  onTimeUpdate,
  onDurationChange,
  onEnded,
  videoRef,
  canvasRef,
}) => {
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const overlayImgRef = useRef<HTMLImageElement | null>(null);
  const overlayVideoRef = useRef<HTMLVideoElement | null>(null);

  const [videoLoaded, setVideoLoaded] = useState(false);
  const animationFrameId = useRef<number | null>(null);

  // Load Background Image if set
  useEffect(() => {
    if (background.mode === 'image' || background.mode === 'chromakey') {
      if (background.imageUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = background.imageUrl;
        img.onload = () => {
          bgImageRef.current = img;
        };
      } else {
        bgImageRef.current = null;
      }
    } else {
      bgImageRef.current = null;
    }
  }, [background.mode, background.imageUrl]);

  // Load Overlay Image or Video
  useEffect(() => {
    if (overlay.enabled && overlay.url) {
      if (overlay.type === 'image') {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = overlay.url;
        img.onload = () => {
          overlayImgRef.current = img;
        };
      } else if (overlay.type === 'video') {
        const vid = document.createElement('video');
        vid.crossOrigin = 'anonymous';
        vid.src = overlay.url;
        vid.loop = true;
        vid.muted = true;
        vid.play().catch(() => {});
        overlayVideoRef.current = vid;
      }
    } else {
      overlayImgRef.current = null;
      overlayVideoRef.current = null;
    }
  }, [overlay.enabled, overlay.url, overlay.type]);

  // Video playback handle
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      // Check if current time is outside trim limits
      if (video.currentTime < trim.startSec || video.currentTime >= trim.endSec) {
        video.currentTime = trim.startSec;
      }
      video.play().catch((err) => console.log('Playback interrupted:', err));
    } else {
      video.pause();
    }
  }, [isPlaying, trim.startSec, trim.endSec, videoRef]);

  // Sync seek time from props
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (Math.abs(video.currentTime - currentTime) > 0.3) {
      video.currentTime = currentTime;
    }
  }, [currentTime, videoRef]);

  // Main Render Loop onto Canvas
  const renderCanvas = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !videoLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    // 1. Draw Background
    if (background.mode === 'color') {
      ctx.fillStyle = background.color || '#000000';
      ctx.fillRect(0, 0, width, height);
    } else if ((background.mode === 'image' || background.mode === 'chromakey') && bgImageRef.current) {
      ctx.drawImage(bgImageRef.current, 0, 0, width, height);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);
    }

    // Build CSS Filter string for Color Grading
    const filterString = `
      brightness(${colorAdjustments.brightness})
      contrast(${colorAdjustments.contrast})
      saturate(${colorAdjustments.saturation})
      hue-rotate(${colorAdjustments.hueShift}deg)
      blur(${colorAdjustments.blur}px)
      sepia(${colorAdjustments.sepia}%)
      invert(${colorAdjustments.invert}%)
    `.trim();

    // Save state
    ctx.save();
    ctx.filter = filterString;

    // 2. Draw Video Frame (with optional Chroma Key / Background Removal)
    if (background.mode === 'chromakey') {
      // Temporary canvas for Chroma Key processing
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = width;
      tempCanvas.height = height;
      const tempCtx = tempCanvas.getContext('2d');

      if (tempCtx) {
        tempCtx.drawImage(video, 0, 0, width, height);
        const imgData = tempCtx.getImageData(0, 0, width, height);
        const data = imgData.data;

        // Parse key color (default green #00ff00)
        let keyR = 0, keyG = 255, keyB = 0;
        if (background.keyColor && background.keyColor.startsWith('#')) {
          const hex = background.keyColor.substring(1);
          keyR = parseInt(hex.substring(0, 2), 16) || 0;
          keyG = parseInt(hex.substring(2, 4), 16) || 255;
          keyB = parseInt(hex.substring(4, 6), 16) || 0;
        }

        const tol = (background.tolerance || 0.2) * 255;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const diffR = Math.abs(r - keyR);
          const diffG = Math.abs(g - keyG);
          const diffB = Math.abs(b - keyB);
          const dist = Math.sqrt(diffR * diffR + diffG * diffG + diffB * diffB);

          if (dist < tol) {
            data[i + 3] = 0; // Transparent
          }
        }

        tempCtx.putImageData(imgData, 0, 0);
        ctx.drawImage(tempCanvas, 0, 0, width, height);
      }
    } else {
      // Direct video draw
      ctx.drawImage(video, 0, 0, width, height);
    }

    ctx.restore(); // Reset filter

    // 3. Draw Overlay (PiP Image or Video)
    if (overlay.enabled) {
      const overlayWidth = width * (overlay.scale || 0.25);
      const overlayHeight = overlayWidth * 0.65; // Aspect ratio approximation
      const x = (width * (overlay.xPercent || 80)) / 100 - overlayWidth / 2;
      const y = (height * (overlay.yPercent || 20)) / 100 - overlayHeight / 2;

      ctx.save();
      ctx.globalAlpha = overlay.opacity || 1.0;

      if (overlay.type === 'image' && overlayImgRef.current) {
        ctx.drawImage(overlayImgRef.current, x, y, overlayWidth, overlayHeight);
      } else if (overlay.type === 'video' && overlayVideoRef.current) {
        ctx.drawImage(overlayVideoRef.current, x, y, overlayWidth, overlayHeight);
      }
      ctx.restore();
    }

    // 4. Draw Active Subtitles / Captions
    const currentVidTime = video.currentTime;
    const activeCaption = captions.find(
      (c) => currentVidTime >= c.start && currentVidTime <= c.end
    );

    if (activeCaption && activeCaption.text) {
      ctx.save();
      const fontSize = Math.max(16, (width / 1280) * (captionStyle.fontSize || 28));
      ctx.font = `${captionStyle.fontWeight === 'bold' ? 'bold' : '800'} ${fontSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      let captionY = height * 0.85; // Bottom default
      if (captionStyle.position === 'top') captionY = height * 0.15;
      if (captionStyle.position === 'center') captionY = height * 0.5;

      const text = activeCaption.text;
      const metrics = ctx.measureText(text);
      const textWidth = metrics.width;
      const paddingX = 20;
      const paddingY = 12;

      // Draw Subtitle Background Pill
      ctx.fillStyle = captionStyle.bgColor || 'rgba(0, 0, 0, 0.75)';
      const rectX = width / 2 - textWidth / 2 - paddingX;
      const rectY = captionY - fontSize / 2 - paddingY / 2;
      const rectW = textWidth + paddingX * 2;
      const rectH = fontSize + paddingY;
      const radius = 10;

      ctx.beginPath();
      ctx.roundRect(rectX, rectY, rectW, rectH, radius);
      ctx.fill();

      // Draw Main Text
      ctx.fillStyle = captionStyle.fontColor || '#FFFFFF';
      ctx.fillText(text, width / 2, captionY);

      // Highlight Keyword if present
      if (activeCaption.keyword && text.includes(activeCaption.keyword)) {
        // Find position of keyword in text
        const parts = text.split(activeCaption.keyword);
        if (parts.length > 1) {
          const prefixWidth = ctx.measureText(parts[0]).width;
          const kwWidth = ctx.measureText(activeCaption.keyword).width;
          const startX = width / 2 - textWidth / 2 + prefixWidth + kwWidth / 2;

          ctx.fillStyle = captionStyle.highlightColor || '#FFD700';
          ctx.fillText(activeCaption.keyword, startX, captionY);
        }
      }

      ctx.restore();
    }
  }, [
    videoRef,
    canvasRef,
    videoLoaded,
    background,
    colorAdjustments,
    overlay,
    captions,
    captionStyle,
  ]);

  // Animation Frame Loop
  useEffect(() => {
    const loop = () => {
      renderCanvas();
      const video = videoRef.current;
      if (video) {
        onTimeUpdate(video.currentTime);

        // Check Trim Limit
        if (video.currentTime >= trim.endSec) {
          video.pause();
          onEnded();
        }
      }
      animationFrameId.current = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [renderCanvas, videoRef, onTimeUpdate, trim.endSec, onEnded]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-slate-950 p-2 sm:p-4 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Hidden Video element acting as video texture */}
      <video
        ref={videoRef}
        src={videoUrl}
        crossOrigin="anonymous"
        playsInline
        className="hidden"
        onLoadedMetadata={() => {
          if (videoRef.current) {
            setVideoLoaded(true);
            onDurationChange(videoRef.current.duration);
          }
        }}
      />

      {/* Main Visible Interactive Canvas */}
      <div className="relative w-full max-w-4xl aspect-video bg-black rounded-lg overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center">
        {!videoLoaded && (
          <div className="flex flex-col items-center justify-center text-slate-400 space-y-2">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs">Loading video frames...</p>
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="w-full h-full object-contain cursor-pointer"
          onClick={() => {
            const video = videoRef.current;
            if (video) {
              if (video.paused) video.play();
              else video.pause();
            }
          }}
        />
      </div>
    </div>
  );
};
