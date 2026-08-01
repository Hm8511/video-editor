import React from 'react';
import { Video, Sparkles, Download, RefreshCw, Upload, PlayCircle, HelpCircle } from 'lucide-react';

interface NavbarProps {
  appName: string;
  onOpenSamples: () => void;
  onUploadClick: () => void;
  onExportClick: () => void;
  onOpenAIScript: () => void;
  isProcessing: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  appName,
  onOpenSamples,
  onUploadClick,
  onExportClick,
  onOpenAIScript,
  isProcessing,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white px-4 py-3 sticky top-0 z-40 flex items-center justify-between shadow-md">
      {/* Brand Logo */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
            <Video className="w-5 h-5 text-indigo-400" />
          </div>
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-200 bg-clip-text text-transparent flex items-center gap-2">
            {appName}
            <span className="text-[10px] font-semibold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
              AI Powered
            </span>
          </h1>
          <p className="text-xs text-slate-400">Trimmer • Color Grade • AI Captions • Pitch Shift • AI Backgrounds</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        <button
          onClick={onOpenSamples}
          className="px-3 py-1.5 text-xs sm:text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
          title="Choose a pre-loaded sample video"
        >
          <PlayCircle className="w-4 h-4 text-indigo-400" />
          <span className="hidden sm:inline">Sample Videos</span>
        </button>

        <button
          onClick={onUploadClick}
          className="px-3 py-1.5 text-xs sm:text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
        >
          <Upload className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">Upload Video</span>
        </button>

        <button
          onClick={onOpenAIScript}
          className="px-3 py-1.5 text-xs sm:text-sm font-medium bg-gradient-to-r from-purple-900/60 to-indigo-900/60 hover:from-purple-800/80 hover:to-indigo-800/80 text-purple-200 border border-purple-500/30 rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span className="hidden sm:inline">AI Director</span>
        </button>

        <button
          onClick={onExportClick}
          disabled={isProcessing}
          className="px-4 py-1.5 text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white rounded-lg shadow-md shadow-indigo-500/25 flex items-center space-x-2 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>Export HD</span>
        </button>
      </div>
    </header>
  );
};
