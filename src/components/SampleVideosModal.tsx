import React from 'react';
import { X, Play, Upload, Film } from 'lucide-react';
import { SAMPLE_VIDEOS } from '../data/samples';
import { VideoSource } from '../types';

interface SampleVideosModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectVideo: (video: VideoSource) => void;
  onUploadCustomVideo: (file: File) => void;
}

export const SampleVideosModal: React.FC<SampleVideosModalProps> = ({
  isOpen,
  onClose,
  onSelectVideo,
  onUploadCustomVideo,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl text-white space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <h3 className="font-bold text-lg text-slate-100 flex items-center gap-2">
            <Film className="w-5 h-5 text-indigo-400" />
            Select a Video to Edit
          </h3>
          <p className="text-xs text-slate-400">Choose from sample video clips or upload your own video file</p>
        </div>

        {/* Custom Upload Area */}
        <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-xl p-4 bg-slate-950/50 text-center space-y-2 transition cursor-pointer">
          <input
            type="file"
            accept="video/*"
            id="custom-video-input"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                onUploadCustomVideo(e.target.files[0]);
                onClose();
              }
            }}
          />
          <label htmlFor="custom-video-input" className="cursor-pointer block">
            <Upload className="w-6 h-6 text-indigo-400 mx-auto mb-1" />
            <p className="text-xs font-semibold text-slate-200">Upload Video File (.mp4, .mov, .webm)</p>
            <p className="text-[11px] text-slate-400">Drag & drop or click to browse local files</p>
          </label>
        </div>

        {/* Pre-loaded Sample Videos */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-300">Or pick a pre-loaded sample video:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SAMPLE_VIDEOS.map((vid) => (
              <button
                key={vid.id}
                onClick={() => {
                  onSelectVideo(vid);
                  onClose();
                }}
                className="p-3 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-left transition flex items-center space-x-3 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
                <div>
                  <p className="font-semibold text-xs text-slate-200">{vid.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{vid.duration} seconds • {vid.width}x{vid.height}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
