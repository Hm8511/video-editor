import React, { useState, useEffect, useRef } from 'react';
import { X, Download, Film, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  trimmedDuration: number;
  trimStart: number;
  trimEnd: number;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  canvasRef,
  videoRef,
  trimmedDuration,
  trimStart,
  trimEnd,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [resolution, setResolution] = useState<'1080p' | '720p'>('1080p');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!isOpen) {
      setDownloadUrl(null);
      setProgress(0);
      setIsExporting(false);
    }
  }, [isOpen]);

  const handleStartExport = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    setIsExporting(true);
    setProgress(0);
    setDownloadUrl(null);
    recordedChunksRef.current = [];

    try {
      // Stream canvas at 30 fps
      const stream = canvas.captureStream(30);

      // Add audio track if available from video
      if ((video as any).captureStream) {
        const vidStream = (video as any).captureStream();
        const audioTracks = vidStream.getAudioTracks();
        if (audioTracks.length > 0) {
          stream.addTrack(audioTracks[0]);
        }
      }

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const mediaRecorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5000000 });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setIsExporting(false);
        setProgress(100);
      };

      // Seek video to trim start and start playback for export recording
      video.currentTime = trimStart;
      video.play().then(() => {
        mediaRecorder.start(100);

        const startTime = Date.now();
        const durationMs = (trimEnd - trimStart) * 1000;

        const interval = setInterval(() => {
          const elapsed = Date.now() - startTime;
          const currentProg = Math.min(99, Math.round((elapsed / durationMs) * 100));
          setProgress(currentProg);

          if (elapsed >= durationMs || video.currentTime >= trimEnd) {
            clearInterval(interval);
            video.pause();
            if (mediaRecorder.state !== 'inactive') {
              mediaRecorder.stop();
            }
          }
        }, 100);
      });
    } catch (err) {
      console.error('Export recording failed:', err);
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl text-white space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-100">Export Final Video</h3>
            <p className="text-xs text-slate-400">Render and download your edited video clip</p>
          </div>
        </div>

        {/* Video Settings */}
        <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
          <div className="flex justify-between items-center text-slate-300">
            <span>Clip Duration:</span>
            <span className="font-mono font-semibold text-indigo-300">{trimmedDuration.toFixed(1)} seconds</span>
          </div>

          <div className="flex justify-between items-center text-slate-300">
            <span>Export Quality:</span>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value as any)}
              className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200"
            >
              <option value="1080p">1080p Full HD (60fps)</option>
              <option value="720p">720p HD Ready</option>
            </select>
          </div>
        </div>

        {/* Progress Bar during render */}
        {isExporting && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" /> Rendering Video Canvas...
              </span>
              <span className="font-mono text-indigo-400">{progress}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Download Ready Section */}
        {downloadUrl && (
          <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-xl space-y-3 text-center">
            <div className="flex items-center justify-center space-x-2 text-emerald-400 font-semibold text-sm">
              <CheckCircle className="w-5 h-5" />
              <span>Video Successfully Rendered!</span>
            </div>
            <p className="text-xs text-slate-300">Your edited video is ready for download in HD format.</p>
            <a
              href={downloadUrl}
              download="AI_Studio_Edited_Video.webm"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center justify-center space-x-2 shadow-lg transition"
            >
              <Download className="w-4 h-4" />
              <span>Download Edited Video File</span>
            </a>
          </div>
        )}

        {/* Action Button */}
        {!downloadUrl && !isExporting && (
          <button
            onClick={handleStartExport}
            className="w-full py-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-500/25 transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Film className="w-4 h-4" />
            <span>Start HD Video Export</span>
          </button>
        )}
      </div>
    </div>
  );
};
