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
  Sparkle
} from 'lucide-react';

interface ImageCompressorProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

interface CompressedImageItem {
  id: string;
  file: File;
  name: string;
  format: string; // original image mime type
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  originalDataUrl: string;
  compressedSize: number | null;
  compressedWidth: number | null;
  compressedHeight: number | null;
  compressedDataUrl: string | null;
  compressedBlob: Blob | null;
  status: 'idle' | 'compressing' | 'success' | 'error';
  errorMessage?: string;
}

export const ImageCompressor: React.FC<ImageCompressorProps> = ({ tool, onSelectTool }) => {
  // Batch Queue State
  const [images, setImages] = useState<CompressedImageItem[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);

  // Compression Configuration States
  const [quality, setQuality] = useState<number>(75); // 10 to 100
  const [scale, setScale] = useState<number>(100); // 10 to 100 (resizing)
  const [targetFormat, setTargetFormat] = useState<'original' | 'jpeg' | 'png' | 'webp'>('original');

  // Interactive Live Comparison Slider Position (0 to 100)
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const comparisonContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingSlider = useRef<boolean>(false);

  // Drag over states
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Status for batch operations
  const [isProcessingAll, setIsProcessingAll] = useState<boolean>(false);

  // Get active image for comparison & preview
  const activeImage = images.find((img) => img.id === selectedImageId) || images[0] || null;

  // Track active page tab for visual presentation
  const hasUploaded = images.length > 0;

  // 1. Drag & Drop mouse/touch handlers for comparison slider
  const handleSliderMove = (clientX: number) => {
    if (!comparisonContainerRef.current) return;
    const rect = comparisonContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(position);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingSlider.current = true;
    handleSliderMove(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    isDraggingSlider.current = true;
    if (e.touches[0]) {
      handleSliderMove(e.touches[0].clientX);
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingSlider.current) return;
      handleSliderMove(e.clientX);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDraggingSlider.current) return;
      if (e.touches[0]) {
        handleSliderMove(e.touches[0].clientX);
      }
    };

    const handleMouseUp = () => {
      isDraggingSlider.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, []);

  // 2. Utility for file compression via browser canvas
  const performCompression = (
    item: CompressedImageItem,
    cfgQuality: number,
    cfgFormat: 'original' | 'jpeg' | 'png' | 'webp',
    cfgScale: number
  ): Promise<Partial<CompressedImageItem>> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({
              status: 'error',
              errorMessage: 'Canvas 2D context unavailable.'
            });
            return;
          }

          // Calculate scaled sizes
          const scaleRatio = cfgScale / 100;
          const targetWidth = Math.max(1, Math.round(img.naturalWidth * scaleRatio));
          const targetHeight = Math.max(1, Math.round(img.naturalHeight * scaleRatio));

          canvas.width = targetWidth;
          canvas.height = targetHeight;

          // Clear and draw image
          ctx.clearRect(0, 0, targetWidth, targetHeight);
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

          // Resolve Mime Type
          let outputMime = item.file.type;
          if (cfgFormat === 'jpeg') {
            outputMime = 'image/jpeg';
          } else if (cfgFormat === 'png') {
            outputMime = 'image/png';
          } else if (cfgFormat === 'webp') {
            outputMime = 'image/webp';
          }

          const q = cfgQuality / 100;

          // PNG bypasses quality, but we can transcode
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve({
                  status: 'error',
                  errorMessage: 'Failed to transcode to image blob.'
                });
                return;
              }

              const reader = new FileReader();
              reader.onloadend = () => {
                resolve({
                  compressedSize: blob.size,
                  compressedWidth: targetWidth,
                  compressedHeight: targetHeight,
                  compressedDataUrl: reader.result as string,
                  compressedBlob: blob,
                  status: 'success'
                });
              };
              reader.onerror = () => {
                resolve({
                  status: 'error',
                  errorMessage: 'Error converting blob to data url.'
                });
              };
              reader.readAsDataURL(blob);
            },
            outputMime,
            outputMime === 'image/png' ? undefined : q
          );
        } catch (err: any) {
          resolve({
            status: 'error',
            errorMessage: err.message || 'Error occurred during rasterization.'
          });
        }
      };
      img.onerror = () => {
        resolve({
          status: 'error',
          errorMessage: 'Image loader failed to decode source data.'
        });
      };
      img.src = item.originalDataUrl;
    });
  };

  // 3. Batch Process Loop: Run compression whenever setting changes, debounced
  useEffect(() => {
    if (images.length === 0) return;

    const timer = setTimeout(async () => {
      setIsProcessingAll(true);

      // We map and execute compression for all images in the queue
      const updatedPromises = images.map(async (img) => {
        // Compress
        const compressedData = await performCompression(img, quality, targetFormat, scale);
        return {
          ...img,
          ...compressedData
        };
      });

      const results = await Promise.all(updatedPromises);
      setImages(results as CompressedImageItem[]);
      setIsProcessingAll(false);
    }, 400); // 400ms debounce to feel responsive but prevent CPU locking

    return () => clearTimeout(timer);
  }, [quality, scale, targetFormat, images.length]);

  // Handle single selected image setting updates to force instant recalculations if required
  // Handled elegantly by the above effect watching `images.length` and config states

  // 4. File Ingestion & Drag Drop
  const handleFilesIngested = (fileList: FileList | File[]) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const addedItems: Promise<CompressedImageItem | null>[] = Array.from(fileList).map((file) => {
      if (!validTypes.includes(file.type)) {
        return Promise.resolve(null);
      }

      return new Promise<CompressedImageItem | null>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const originalDataUrl = e.target?.result as string;
          const tempImg = new Image();
          tempImg.onload = () => {
            resolve({
              id: Math.random().toString(36).substring(2, 9),
              file: file,
              name: file.name,
              format: file.type,
              originalSize: file.size,
              originalWidth: tempImg.naturalWidth,
              originalHeight: tempImg.naturalHeight,
              originalDataUrl: originalDataUrl,
              compressedSize: null,
              compressedWidth: null,
              compressedHeight: null,
              compressedDataUrl: null,
              compressedBlob: null,
              status: 'idle'
            });
          };
          tempImg.onerror = () => resolve(null);
          tempImg.src = originalDataUrl;
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(addedItems).then((results) => {
      const cleanResults = results.filter((item): item is CompressedImageItem => item !== null);
      if (cleanResults.length > 0) {
        setImages((prev) => {
          const combined = [...prev, ...cleanResults];
          // Set selection to the first newly added image
          setSelectedImageId(cleanResults[0].id);
          return combined;
        });
      }
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFilesIngested(e.target.files);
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
    if (e.dataTransfer.files) {
      handleFilesIngested(e.dataTransfer.files);
    }
  };

  // 5. Actions
  const handleRemoveImage = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      if (selectedImageId === id) {
        setSelectedImageId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  const handleReset = () => {
    setImages([]);
    setSelectedImageId(null);
    setQuality(75);
    setScale(100);
    setTargetFormat('original');
    setSliderPosition(50);
  };

  const handleDownloadSingle = (item: CompressedImageItem) => {
    if (!item.compressedDataUrl || !item.compressedBlob) return;
    
    // Resolve proper file extension
    let extension = item.name.split('.').pop() || 'jpg';
    if (targetFormat === 'jpeg') extension = 'jpg';
    else if (targetFormat === 'png') extension = 'png';
    else if (targetFormat === 'webp') extension = 'webp';

    const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;
    const dlLink = document.createElement('a');
    dlLink.href = item.compressedDataUrl;
    dlLink.download = `${baseName}-optimized.${extension}`;
    document.body.appendChild(dlLink);
    dlLink.click();
    document.body.removeChild(dlLink);
  };

  const handleDownloadAll = () => {
    images.forEach((img) => {
      if (img.status === 'success') {
        handleDownloadSingle(img);
      }
    });
  };

  // Helper size formatter
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Calculate global summary stats
  const totalOriginalBytes = images.reduce((acc, curr) => acc + curr.originalSize, 0);
  const totalCompressedBytes = images.reduce((acc, curr) => acc + (curr.compressedSize || curr.originalSize), 0);
  const averageSavingPct = totalOriginalBytes > 0 
    ? ((totalOriginalBytes - totalCompressedBytes) / totalOriginalBytes) * 100 
    : 0;

  return (
    <div className="w-full flex flex-col gap-10" id="image-compressor-workspace">
      
      {/* 1. Drag & Drop File Loader (Hidden when files are active to optimize space, or shown as a mini dropzone) */}
      {!hasUploaded ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-3xl p-10 md:p-16 flex flex-col items-center justify-center text-center transition-all min-h-[360px] cursor-pointer group ${
            isDragOver
              ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
          onClick={() => document.getElementById('image-upload-input')?.click()}
          id="image-drop-zone"
        >
          <input
            type="file"
            id="image-upload-input"
            multiple
            accept="image/jpeg, image/png, image/webp, image/jpg"
            className="hidden"
            onChange={handleFileChange}
          />
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 mb-6 group-hover:scale-110 transition-transform">
            <Upload size={32} />
          </div>
          <h2 className="font-sans font-extrabold text-slate-800 dark:text-white text-lg md:text-xl tracking-tight leading-snug">
            Drag & Drop Images Here
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-2 max-w-md leading-relaxed">
            Support JPG, JPEG, PNG, and WEBP formats. Compression is 100% fast, private, and executes entirely inside your browser.
          </p>
          <button
            type="button"
            className="mt-6 px-5 py-2.5 rounded-xl bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-500/10 cursor-pointer transition-all"
          >
            Select from Device
          </button>
        </div>
      ) : (
        /* Workspace layout when uploaded files exist */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Configuration and Batch List (Span 7) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Quick Upload More & Reset Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  id="image-upload-more"
                  multiple
                  accept="image/jpeg, image/png, image/webp, image/jpg"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  onClick={() => document.getElementById('image-upload-more')?.click()}
                  className="px-4 py-2 bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Upload size={13} />
                  <span>Upload More</span>
                </button>
                <span className="text-xs text-slate-400 font-bold font-mono">
                  {images.length} {images.length === 1 ? 'image' : 'images'} loaded
                </span>
              </div>
              <button
                onClick={handleReset}
                className="self-end sm:self-auto px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-500 rounded-xl text-xs font-bold text-slate-500 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Reset Tool</span>
              </button>
            </div>

            {/* Design & Optimization Configuration Panel */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xs flex flex-col gap-6">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-4">
                <Sliders size={16} className="text-blue-600 dark:text-blue-500" />
                Compression Controls
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Format selection */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    Output Format
                    <Info size={12} className="text-slate-300 dark:text-slate-600" title="Convert to format or keep original" />
                  </label>
                  <select
                    value={targetFormat}
                    onChange={(e) => setTargetFormat(e.target.value as any)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="original">Keep Original Format</option>
                    <option value="jpeg">Convert to JPEG (Ideal for Photos)</option>
                    <option value="png">Convert to PNG (Lossless/Transparent)</option>
                    <option value="webp">Convert to WEBP (Max Compression)</option>
                  </select>
                </div>

                {/* Dimension downscaling */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Resize Scale
                    </label>
                    <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">{scale}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    step={5}
                    value={scale}
                    onChange={(e) => setScale(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>20% (Compact)</span>
                    <span>50%</span>
                    <span>100% (Original Width)</span>
                  </div>
                </div>

              </div>

              {/* Quality Slider (Visible for everything except PNG unless it converts, but WebP and JPEG use it heavily) */}
              {targetFormat !== 'png' && (
                <div className="flex flex-col gap-2.5 border-t border-slate-100 dark:border-slate-800/80 pt-5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      Compression Quality
                      <span className="text-[10px] font-normal tracking-normal text-slate-400">(Lossy slider)</span>
                    </label>
                    <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={1}
                    value={quality}
                    onChange={(e) => setQuality(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span className="text-red-500">10% (Maximum Compression / Lower Quality)</span>
                    <span className="text-blue-500 font-bold">75% - 85% (Optimal Balance)</span>
                    <span className="text-emerald-500">100% (High Quality / Larger Size)</span>
                  </div>
                </div>
              )}

              {/* Explanatory badge when compressing PNG without formatting */}
              {targetFormat === 'png' && (
                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/60">
                  <Info size={15} className="text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-slate-500 leading-normal">
                    PNG format uses lossless compression. While the quality slider doesn't apply directly to native PNG files, we optimize metadata and you can use the <strong>Resize Scale</strong> slider above or convert to <strong>WEBP/JPEG</strong> for up to 90% size savings.
                  </p>
                </div>
              )}

            </div>

            {/* Batch Uploads List */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                  Batch Queue List
                </h3>
                {images.length > 1 && (
                  <button
                    onClick={handleDownloadAll}
                    disabled={isProcessingAll}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    <Download size={13} />
                    <span>Download All ({images.filter(i => i.status === 'success').length})</span>
                  </button>
                )}
              </div>

              {/* Table / Grid for items */}
              <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto pr-1 scrollbar-thin">
                {images.map((img) => {
                  const isSelected = img.id === selectedImageId;
                  const ratio = img.compressedSize && img.originalSize 
                    ? ((img.originalSize - img.compressedSize) / img.originalSize) * 100 
                    : 0;
                  const isLossySmaller = ratio > 0;

                  return (
                    <div
                      key={img.id}
                      onClick={() => setSelectedImageId(img.id)}
                      className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/60 shadow-3xs'
                          : 'bg-slate-50/40 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      {/* Left Thumbnail + Info */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <img
                          src={img.originalDataUrl}
                          alt="Thumbnail"
                          className="w-10 h-10 object-cover rounded-lg border border-slate-200/40"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200 truncate font-sans">
                            {img.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400 font-semibold font-mono mt-0.5">
                            <span>{formatBytes(img.originalSize)}</span>
                            {img.status === 'compressing' ? (
                              <span className="text-blue-500 flex items-center gap-0.5">
                                <RefreshCw size={8} className="animate-spin" /> Compressing...
                              </span>
                            ) : img.status === 'success' && img.compressedSize ? (
                              <>
                                <ArrowRight size={10} className="text-slate-300" />
                                <span className="text-slate-700 dark:text-slate-300">{formatBytes(img.compressedSize)}</span>
                                {ratio > 0 && (
                                  <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded-md font-bold font-sans">
                                    -{ratio.toFixed(0)}%
                                  </span>
                                )}
                              </>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {/* Right action triggers */}
                      <div className="flex items-center gap-2 shrink-0 pl-2">
                        {img.status === 'success' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownloadSingle(img);
                            }}
                            className="p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800 text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
                            title="Download compressed image"
                          >
                            <Download size={14} />
                          </button>
                        )}
                        <button
                          onClick={(e) => handleRemoveImage(img.id, e)}
                          className="p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                          title="Remove from queue"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* Queue Summary Bar */}
              {images.length > 1 && (
                <div className="mt-2 p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/60 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-3 text-xs font-sans">
                  <div className="flex flex-col gap-0.5 text-center sm:text-left">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">TOTAL BATCH SAVINGS</span>
                    <span className="font-extrabold text-slate-800 dark:text-slate-200">
                      Reduced from {formatBytes(totalOriginalBytes)} to {formatBytes(totalCompressedBytes)}
                    </span>
                  </div>
                  {averageSavingPct > 0 && (
                    <span className="bg-emerald-500 text-white font-sans font-black text-xs px-3.5 py-1.5 rounded-xl uppercase tracking-wider flex items-center gap-1">
                      <Sparkles size={12} />
                      <span>Saved {averageSavingPct.toFixed(1)}%</span>
                    </span>
                  )}
                </div>
              )}

            </div>

          </div>

          {/* Right Live Comparison (Span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Live Interactive Split Screen Canvas */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xs flex flex-col gap-6 items-center">
              <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest self-start flex items-center gap-1">
                <Sparkle size={13} className="text-blue-500 animate-pulse" /> Live Interactive Comparison
              </span>

              {activeImage ? (
                <div className="flex flex-col gap-4 w-full">
                  
                  {/* Slider comparison wrap */}
                  <div
                    ref={comparisonContainerRef}
                    onMouseDown={handleMouseDown}
                    onTouchStart={handleTouchStart}
                    className="relative w-full aspect-square border border-slate-100 dark:border-slate-800/60 rounded-2xl bg-slate-100 dark:bg-slate-950/60 overflow-hidden cursor-ew-resize select-none"
                    id="comparison-container"
                  >
                    {/* 1. Base Layer (Original Image) */}
                    <img
                      src={activeImage.originalDataUrl}
                      alt="Original image view"
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                    />

                    {/* 2. Absolute Clip Layer (Compressed Image) */}
                    <div
                      className="absolute inset-0 overflow-hidden pointer-events-none"
                      style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
                    >
                      <img
                        src={activeImage.compressedDataUrl || activeImage.originalDataUrl}
                        alt="Compressed image view"
                        className="absolute inset-0 w-full h-full object-contain pointer-events-none bg-slate-100 dark:bg-slate-950/60"
                      />
                    </div>

                    {/* 3. Slider Drag Handle Separator */}
                    <div
                      className="absolute inset-y-0 w-0.5 bg-blue-600 pointer-events-none shadow-md"
                      style={{ left: `${sliderPosition}%` }}
                    >
                      {/* Interactive Drag Button icon */}
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg border-2 border-white pointer-events-none">
                        <Maximize2 size={12} className="rotate-45" />
                      </div>
                    </div>

                    {/* 4. Formatting Overlay Badges */}
                    <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[10px] font-bold text-white uppercase tracking-wider select-none pointer-events-none border border-white/5">
                      Before
                    </div>
                    <div className="absolute bottom-3 right-3 bg-blue-600/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[10px] font-bold text-white uppercase tracking-wider select-none pointer-events-none">
                      After
                    </div>
                  </div>

                  {/* Informational overlay detailing width/height changes */}
                  <div className="grid grid-cols-2 gap-3 mt-1.5 text-xs font-sans">
                    <div className="p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/40 rounded-2xl flex flex-col">
                      <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">ORIGINAL COMPOSITION</span>
                      <span className="font-extrabold text-slate-800 dark:text-slate-200 mt-1">{formatBytes(activeImage.originalSize)}</span>
                      <span className="text-[10px] text-slate-400 mt-0.5 font-mono">{activeImage.originalWidth} &times; {activeImage.originalHeight} px</span>
                    </div>

                    <div className="p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/40 rounded-2xl flex flex-col">
                      <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">COMPRESSED OUTPUT</span>
                      {activeImage.status === 'compressing' ? (
                        <span className="text-blue-500 font-extrabold mt-1 flex items-center gap-1">
                          <RefreshCw size={11} className="animate-spin" /> Calculating...
                        </span>
                      ) : activeImage.compressedSize ? (
                        <>
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                            {formatBytes(activeImage.compressedSize)}
                          </span>
                          <span className="text-[10px] text-slate-400 mt-0.5 font-mono">
                            {activeImage.compressedWidth} &times; {activeImage.compressedHeight} px
                          </span>
                        </>
                      ) : (
                        <span className="text-slate-400 font-bold mt-1">Ready</span>
                      )}
                    </div>
                  </div>

                  {/* Savings summary badge */}
                  {activeImage.compressedSize && activeImage.compressedSize < activeImage.originalSize && (
                    <div className="w-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 py-2.5 px-4 rounded-2xl text-center text-xs font-bold leading-normal">
                      🎉 Reduced image file size by{' '}
                      <strong>
                        {((1 - activeImage.compressedSize / activeImage.originalSize) * 100).toFixed(0)}%
                      </strong>{' '}
                      without noticeable visual distortion.
                    </div>
                  )}

                  {/* Primary Download trigger */}
                  <button
                    onClick={() => handleDownloadSingle(activeImage)}
                    disabled={activeImage.status === 'compressing' || !activeImage.compressedDataUrl}
                    className="w-full py-3.5 px-6 rounded-2xl bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/10 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                  >
                    <Download size={15} />
                    <span>Download Compressed Image</span>
                  </button>

                </div>
              ) : null}

            </div>
            
          </div>

        </div>
      )}

      {/* 2. Educational & Copywriting Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="educational-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <h2 id="educational-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug">
            Professional Image Compression Guide
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Understand how browser-based client-side optimization shrinks files to improve loading times, conserve bandwidth, and protect user data privacy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
              Why Compress Images?
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Uncompressed high-resolution images are a primary bottleneck for website load speeds. Optimizing images speeds up page loads, decreases bounce rates, and lowers mobile data consumption. Web applications, blog portfolios, and newsletters benefit dramatically from light file sizes.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
              Supported Formats Explained
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed font-normal">
              <strong>JPEG:</strong> Best for photos and complex visuals. Uses lossy compression. 
              <br /><strong>PNG:</strong> Great for logos, text screenshots, and graphics requiring alpha transparency. Lossless. 
              <br /><strong>WEBP:</strong> A modern high-performance format designed by Google that outputs up to 35% smaller file sizes than JPEG/PNG while maintaining visual parity.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
              100% Secure Client-Side Privacy
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Unlike cloud compression websites, Utilix processes your assets locally inside your browser's sandboxed memory using advanced canvas rendering. Your original raw photos never leave your device, meaning there is zero risk of data leaks or server sniffing.
            </p>
          </div>
        </div>

        {/* 3. At Least 8 Original FAQs */}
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

export default ImageCompressor;
