/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Download,
  Trash2,
  RefreshCw,
  Sliders,
  Sparkles,
  Info,
  Check,
  AlertCircle,
  Maximize2,
  Minimize2,
  HelpCircle,
  FileImage,
  ArrowRight,
  Sparkle,
  Link as LinkIcon,
  Link2Off,
  Settings,
  Scaling,
  Grid
} from 'lucide-react';

interface ImageResizerProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

interface LoadedImage {
  file: File;
  name: string;
  format: string; // MIME type
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  originalDataUrl: string;
  aspectRatio: number;
}

interface PresetSize {
  name: string;
  width: number;
  height: number;
  platform: string;
  icon: string;
}

const PRESET_SIZES: PresetSize[] = [
  { name: 'Instagram Post', width: 1080, height: 1080, platform: 'Instagram', icon: 'Instagram' },
  { name: 'Instagram Story', width: 1080, height: 1920, platform: 'Instagram', icon: 'Instagram' },
  { name: 'Facebook Post', width: 1200, height: 630, platform: 'Facebook', icon: 'Facebook' },
  { name: 'YouTube Thumbnail', width: 1280, height: 720, platform: 'YouTube', icon: 'YouTube' },
  { name: 'X (Twitter) Post', width: 1200, height: 675, platform: 'X', icon: 'Twitter' },
  { name: 'LinkedIn Post', width: 1200, height: 627, platform: 'LinkedIn', icon: 'LinkedIn' },
];

export const ImageResizer: React.FC<ImageResizerProps> = ({ tool, onSelectTool }) => {
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  
  // Resize Mode: 'dimensions' | 'percentage' | 'presets'
  const [resizeMode, setResizeMode] = useState<'dimensions' | 'percentage' | 'presets'>('dimensions');

  // Custom dimensions states
  const [targetWidth, setTargetWidth] = useState<number>(0);
  const [targetHeight, setTargetHeight] = useState<number>(0);
  const [maintainAspect, setMaintainAspect] = useState<boolean>(true);

  // Percentage state
  const [percentage, setPercentage] = useState<number>(50);

  // Preset state
  const [activePreset, setActivePreset] = useState<PresetSize | null>(null);

  // Output format state
  const [outputFormat, setOutputFormat] = useState<'original' | 'jpeg' | 'png' | 'webp'>('original');

  // Transcoded output preview state
  const [resizedDataUrl, setResizedDataUrl] = useState<string | null>(null);
  const [resizedBlob, setResizedBlob] = useState<Blob | null>(null);
  const [resizedSize, setResizedSize] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Drag over state
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Prevent infinite loops and handle synchronization on change
  const isSyncing = useRef<boolean>(false);

  // Ingest files
  const handleFileIngested = (file: File) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Unsupported file format. Please upload JPG, PNG or WEBP images.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const originalDataUrl = e.target?.result as string;
      const tempImg = new Image();
      tempImg.onload = () => {
        const width = tempImg.naturalWidth;
        const height = tempImg.naturalHeight;
        const ratio = width / height;

        setLoadedImage({
          file: file,
          name: file.name,
          format: file.type,
          originalSize: file.size,
          originalWidth: width,
          originalHeight: height,
          originalDataUrl: originalDataUrl,
          aspectRatio: ratio,
        });

        // Initialize default target dimensions
        setTargetWidth(width);
        setTargetHeight(height);
        setPercentage(100);
        setActivePreset(null);
        setResizeMode('dimensions');
      };
      tempImg.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileIngested(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileIngested(e.dataTransfer.files[0]);
    }
  };

  // Synchronize target dimensions
  const handleWidthChange = (val: number) => {
    if (isSyncing.current || !loadedImage) return;
    setTargetWidth(val);
    setActivePreset(null);
    if (maintainAspect) {
      isSyncing.current = true;
      setTargetHeight(Math.max(1, Math.round(val / loadedImage.aspectRatio)));
      isSyncing.current = false;
    }
  };

  const handleHeightChange = (val: number) => {
    if (isSyncing.current || !loadedImage) return;
    setTargetHeight(val);
    setActivePreset(null);
    if (maintainAspect) {
      isSyncing.current = true;
      setTargetWidth(Math.max(1, Math.round(val * loadedImage.aspectRatio)));
      isSyncing.current = false;
    }
  };

  // Toggle Aspect Ratio Maintenance
  const toggleMaintainAspect = () => {
    const nextState = !maintainAspect;
    setMaintainAspect(nextState);
    if (nextState && loadedImage) {
      // Re-align height to width based on original aspect ratio
      setTargetHeight(Math.max(1, Math.round(targetWidth / loadedImage.aspectRatio)));
    }
  };

  // Resize by Percentage updates
  useEffect(() => {
    if (resizeMode === 'percentage' && loadedImage) {
      const scale = percentage / 100;
      isSyncing.current = true;
      setTargetWidth(Math.max(1, Math.round(loadedImage.originalWidth * scale)));
      setTargetHeight(Math.max(1, Math.round(loadedImage.originalHeight * scale)));
      isSyncing.current = false;
    }
  }, [percentage, resizeMode, loadedImage]);

  // Apply social media preset
  const applyPreset = (preset: PresetSize) => {
    setActivePreset(preset);
    setTargetWidth(preset.width);
    setTargetHeight(preset.height);
    // Presets often break original aspect ratios, so we disable maintainAspect to respect the specific preset dimensions
    setMaintainAspect(false);
  };

  // Process live resizing to output blob & preview URL
  useEffect(() => {
    if (!loadedImage || targetWidth <= 0 || targetHeight <= 0) {
      setResizedDataUrl(null);
      setResizedBlob(null);
      setResizedSize(null);
      return;
    }

    const timer = setTimeout(() => {
      setIsProcessing(true);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setIsProcessing(false);
            return;
          }

          canvas.width = targetWidth;
          canvas.height = targetHeight;

          ctx.clearRect(0, 0, targetWidth, targetHeight);
          
          // Render image onto the canvas (standard stretch/resize to fill the box)
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

          // Format resolving
          let mime = loadedImage.file.type;
          if (outputFormat === 'jpeg') mime = 'image/jpeg';
          else if (outputFormat === 'png') mime = 'image/png';
          else if (outputFormat === 'webp') mime = 'image/webp';

          canvas.toBlob((blob) => {
            if (blob) {
              setResizedBlob(blob);
              setResizedSize(blob.size);
              const previewUrl = URL.createObjectURL(blob);
              setResizedDataUrl(previewUrl);
            }
            setIsProcessing(false);
          }, mime, mime === 'image/png' ? undefined : 0.85); // High quality default

        } catch (error) {
          console.error('Error during client-side canvas resizing:', error);
          setIsProcessing(false);
        }
      };
      img.src = loadedImage.originalDataUrl;
    }, 300); // Debounce to prevent layout thrashing and preserve CPU cycles

    return () => clearTimeout(timer);
  }, [loadedImage, targetWidth, targetHeight, outputFormat]);

  // Clean up Object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (resizedDataUrl) {
        URL.revokeObjectURL(resizedDataUrl);
      }
    };
  }, [resizedDataUrl]);

  // Actions
  const handleDownload = () => {
    if (!resizedDataUrl || !loadedImage) return;

    let extension = loadedImage.name.split('.').pop() || 'jpg';
    if (outputFormat === 'jpeg') extension = 'jpg';
    else if (outputFormat === 'png') extension = 'png';
    else if (outputFormat === 'webp') extension = 'webp';

    const baseName = loadedImage.name.substring(0, loadedImage.name.lastIndexOf('.')) || loadedImage.name;
    const downloadLink = document.createElement('a');
    downloadLink.href = resizedDataUrl;
    downloadLink.download = `${baseName}-${targetWidth}x${targetHeight}.${extension}`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const handleReset = () => {
    setLoadedImage(null);
    setResizedDataUrl(null);
    setResizedBlob(null);
    setResizedSize(null);
    setResizeMode('dimensions');
    setTargetWidth(0);
    setTargetHeight(0);
    setPercentage(50);
    setMaintainAspect(true);
    setActivePreset(null);
    setOutputFormat('original');
  };

  // Formatting helpers
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full flex flex-col gap-10" id="image-resizer-workspace">
      
      {/* Upload Screen */}
      {!loadedImage ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-3xl p-10 md:p-16 flex flex-col items-center justify-center text-center transition-all min-h-[360px] cursor-pointer group ${
            isDragOver
              ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
          onClick={() => document.getElementById('image-resizer-file-input')?.click()}
          id="image-resizer-drop-zone"
        >
          <input
            type="file"
            id="image-resizer-file-input"
            accept="image/jpeg, image/png, image/webp, image/jpg"
            className="hidden"
            onChange={handleFileChange}
          />
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 mb-6 group-hover:scale-110 transition-transform">
            <Upload size={32} />
          </div>
          <h2 className="font-sans font-extrabold text-slate-800 dark:text-white text-lg md:text-xl tracking-tight leading-snug">
            Drag & Drop Your Image Here
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-2 max-w-md leading-relaxed">
            Upload JPG, PNG or WEBP formats. Resizing and dimensions processing are done 100% locally inside your browser secure client memory.
          </p>
          <button
            type="button"
            className="mt-6 px-5 py-2.5 rounded-xl bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-500/10 cursor-pointer transition-all"
          >
            Select File
          </button>
        </div>
      ) : (
        /* Workspace Screen */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Panel: Configuration Controls (Span 7) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Navigation and Actions */}
            <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => document.getElementById('image-resizer-reupload-input')?.click()}
                  className="px-4 py-2 bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Upload size={13} />
                  <span>Choose Another Image</span>
                </button>
                <input
                  type="file"
                  id="image-resizer-reupload-input"
                  accept="image/jpeg, image/png, image/webp, image/jpg"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
              <button
                onClick={handleReset}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-500 rounded-xl text-xs font-bold text-slate-500 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Reset Tool</span>
              </button>
            </div>

            {/* Resize Option Modes Tab Bar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 flex flex-col gap-6">
              
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  <Settings size={16} className="text-blue-600 dark:text-blue-500" />
                  Resize Controls
                </h3>
                <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/60">
                  <button
                    onClick={() => setResizeMode('dimensions')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      resizeMode === 'dimensions'
                        ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                    }`}
                  >
                    Custom Dimensions
                  </button>
                  <button
                    onClick={() => setResizeMode('percentage')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      resizeMode === 'percentage'
                        ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                    }`}
                  >
                    Percentage
                  </button>
                  <button
                    onClick={() => setResizeMode('presets')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      resizeMode === 'presets'
                        ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                    }`}
                  >
                    Social Presets
                  </button>
                </div>
              </div>

              {/* Mode 1: Custom Dimensions */}
              {resizeMode === 'dimensions' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                  
                  {/* Width Input */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Width (px)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={targetWidth || ''}
                      onChange={(e) => handleWidthChange(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-bold font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Height Input */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Height (px)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={targetHeight || ''}
                      onChange={(e) => handleHeightChange(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-bold font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Aspect Ratio Constraint Control (Toggles) */}
                  <div className="md:col-span-2 pt-2">
                    <button
                      onClick={toggleMaintainAspect}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        maintainAspect
                          ? 'border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {maintainAspect ? <LinkIcon size={14} /> : <Link2Off size={14} />}
                      <span>{maintainAspect ? 'Maintain Aspect Ratio (Active)' : 'Unlock Aspect Ratio'}</span>
                    </button>
                    <p className="text-[11px] text-slate-400 mt-2">
                      {maintainAspect
                        ? `Locks width-to-height scaling ratio at ${loadedImage.aspectRatio.toFixed(3)}. Modifying one dimension automatically adjusts the other.`
                        : 'Width and height are decoupled. Image elements may stretch or squish.'}
                    </p>
                  </div>

                </div>
              )}

              {/* Mode 2: Percentage Scaling */}
              {resizeMode === 'percentage' && (
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Scaling size={14} className="text-blue-500" />
                      Resize scale percentage
                    </label>
                    <span className="text-sm font-mono font-bold text-blue-600 dark:text-blue-400">
                      {percentage}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={200}
                    step={1}
                    value={percentage}
                    onChange={(e) => setPercentage(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                    <span>1% (Tiny thumbnail)</span>
                    <span>50% (Half scale)</span>
                    <span>100% (Original)</span>
                    <span>200% (Double scale)</span>
                  </div>

                  <div className="mt-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-500 font-semibold flex items-center gap-2">
                    <Info size={14} className="text-blue-500 shrink-0" />
                    <span>
                      Scales width and height proportionally. New dimension target: {targetWidth} &times; {targetHeight} px.
                    </span>
                  </div>
                </div>
              )}

              {/* Mode 3: Presets Grid */}
              {resizeMode === 'presets' && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    <Grid size={14} className="text-blue-500" />
                    <span>Select Social Media Preset Size</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {PRESET_SIZES.map((preset) => {
                      const isSelected = activePreset?.name === preset.name;
                      return (
                        <button
                          key={preset.name}
                          onClick={() => applyPreset(preset)}
                          className={`p-4 rounded-2xl border text-left flex flex-col gap-2 transition-all cursor-pointer hover:-translate-y-0.5 ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="text-[10px] font-bold tracking-wider uppercase opacity-60">
                            {preset.platform}
                          </span>
                          <span className="font-extrabold text-sm truncate">
                            {preset.name}
                          </span>
                          <span className="text-xs font-mono font-bold opacity-80">
                            {preset.width} &times; {preset.height} px
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal mt-2">
                    * Applying presets will override previous dimension parameters. Since presets have exact aspect-ratio targets, aspect locks are disabled during application. We will scale the loaded image to fit the container canvas.
                  </p>
                </div>
              )}

              {/* Transcode Format Override Control */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-5 flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  Format Conversion
                  <Info size={12} className="text-slate-300 dark:text-slate-600" title="Choose file export format" />
                </label>
                <select
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as any)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="original">Keep Original Format</option>
                  <option value="jpeg">Export to JPEG (Optimized Size)</option>
                  <option value="png">Export to PNG (Perfect Transparency)</option>
                  <option value="webp">Export to WEBP (Advanced Web Format)</option>
                </select>
              </div>

            </div>

          </div>

          {/* Right Panel: Live Resized Preview Box (Span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xs flex flex-col gap-6 items-center">
              <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest self-start flex items-center gap-1">
                <Sparkle size={13} className="text-blue-500 animate-pulse" /> Live Dimension Preview
              </span>

              {/* Box Preview container */}
              <div className="relative w-full aspect-square border border-slate-100 dark:border-slate-800/60 rounded-2xl bg-slate-100 dark:bg-slate-950/60 overflow-hidden flex items-center justify-center">
                {isProcessing ? (
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCw size={24} className="text-blue-600 animate-spin" />
                    <span className="text-xs text-slate-500 font-bold">Resizing asset client-side...</span>
                  </div>
                ) : resizedDataUrl ? (
                  <img
                    src={resizedDataUrl}
                    alt="Resized rendering"
                    className="max-w-full max-h-full object-contain pointer-events-none"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle size={24} className="text-red-500" />
                    <span className="text-xs text-slate-500 font-bold">Failed to load preview</span>
                  </div>
                )}
              </div>

              {/* Dimension Metrics */}
              <div className="grid grid-cols-2 gap-3 w-full text-xs font-sans">
                
                {/* Original Details */}
                <div className="p-3.5 bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/40 rounded-2xl flex flex-col">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">ORIGINAL FILE</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 mt-1 font-mono">
                    {loadedImage.originalWidth} &times; {loadedImage.originalHeight} px
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">{formatBytes(loadedImage.originalSize)}</span>
                </div>

                {/* Target Output Details */}
                <div className="p-3.5 bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/40 rounded-2xl flex flex-col">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">NEW FILE TARGET</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                    {targetWidth} &times; {targetHeight} px
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    {resizedSize ? formatBytes(resizedSize) : 'Estimating...'}
                  </span>
                </div>

              </div>

              {/* Action trigger button */}
              <button
                onClick={handleDownload}
                disabled={isProcessing || !resizedDataUrl}
                className="w-full py-4 px-6 rounded-2xl bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/10 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Download size={15} />
                <span>Download Resized Image</span>
              </button>

            </div>

          </div>

        </div>
      )}

      {/* Educational Informational Guide */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="educational-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <h2 id="educational-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug">
            Professional Image Resizer Guide
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Discover how the Utilix local canvas-based resizing engine helps you adapt images to any platform format, compress metadata, and preserve pixel fidelity—privately and instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
              Aspect Ratio Explained
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              The aspect ratio of an image represents the proportional relationship between its width and its height. For instance, a square profile pic has an aspect ratio of 1:1, whereas widescreen formats are 16:9. Maintaining your aspect ratio prevents images from stretching or squishing during scaling operations.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
              Social Media Sizes
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed font-normal">
              Each social network has strict display dimensions for posts, stories, and cover visuals. Uploading mismatched sizes triggers automatic compression and random cropping. Resizing images to match targeted preset sizes like Instagram's 1080&times;1080 ensures your visual aesthetics stay perfect.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
              Sandboxed Browser Tech
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Unlike other online image resizing websites, Utilix processes your heavy raw files strictly inside your browser's sandboxed tab memory. By writing local script calculations to an offline HTML5 Canvas, we never transmit your media data over the internet, keeping your personal photos 100% private.
            </p>
          </div>
        </div>

        {/* 3. Original FAQ List with 8 complete answers */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 flex flex-col gap-6">
          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg tracking-tight">
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tool.faq.map((faq: any, index: number) => (
              <div
                key={index}
                className="p-5 rounded-2xl bg-slate-50/60 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-2.5"
              >
                <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
                  {faq.question}
                </h4>
                <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default ImageResizer;
