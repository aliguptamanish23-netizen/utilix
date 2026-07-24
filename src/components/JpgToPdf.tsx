/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  RefreshCw,
  Sliders,
  Sparkles,
  Info,
  CheckCircle,
  FileDown,
  ChevronRight,
  HelpCircle,
  Image as ImageIcon,
  Check,
  Eye,
  Loader2,
  RotateCw,
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Minimize2,
  Grid,
  FileUp
} from 'lucide-react';
import { jsPDF } from 'jspdf';

interface JpgToPdfProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

interface ImageItem {
  id: string;
  file: File;
  name: string;
  size: string;
  dataUrl: string;
  rotation: number; // 0, 90, 180, 270
  width: number;
  height: number;
}

interface PagePreviewData {
  pageNum: number;
  canvasWidth: number;
  canvasHeight: number;
  imgDataUrl: string;
  imgX: number;
  imgY: number;
  imgW: number;
  imgH: number;
  marginSize: number;
}

export const JpgToPdf: React.FC<JpgToPdfProps> = ({ tool, onSelectTool }) => {
  // Image Upload and Manipulation States
  const [images, setImages] = useState<ImageItem[]>([]);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Configuration States
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'legal' | 'auto'>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [margin, setMargin] = useState<'none' | 'small' | 'medium' | 'large'>('none');
  const [imageFit, setImageFit] = useState<'fit' | 'fill' | 'original'>('fit');

  // Generation / Preview States
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [previews, setPreviews] = useState<PagePreviewData[]>([]);
  const [activePreviewPage, setActivePreviewPage] = useState<number>(1);
  const [previewZoom, setPreviewZoom] = useState<'fit' | 'full'>('fit');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Read images and load them as binary Data URLs
  const handleFiles = (fileList: FileList) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const newImages: Promise<ImageItem>[] = [];

    Array.from(fileList).forEach((file) => {
      const isImage = validTypes.includes(file.type) || 
                      /\.(jpe?g|png|webp)$/i.test(file.name);
      if (!isImage) return;

      const promise = new Promise<ImageItem>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const dataUrl = e.target?.result as string;
          const img = new Image();
          img.onload = () => {
            const sizeInKB = file.size / 1024;
            const sizeStr = sizeInKB > 1024 
              ? `${(sizeInKB / 1024).toFixed(1)} MB` 
              : `${sizeInKB.toFixed(0)} KB`;

            resolve({
              id: Math.random().toString(36).substr(2, 9),
              file,
              name: file.name,
              size: sizeStr,
              dataUrl,
              rotation: 0,
              width: img.width,
              height: img.height
            });
          };
          img.src = dataUrl;
        };
        reader.readAsDataURL(file);
      });

      newImages.push(promise);
    });

    if (newImages.length > 0) {
      Promise.all(newImages).then((loadedImages) => {
        setImages((prev) => [...prev, ...loadedImages]);
      });
    }
  };

  // Drag & drop event triggers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  // Rotate individual images clockwise (+90 degrees)
  const handleRotate = (index: number) => {
    setImages((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        rotation: (updated[index].rotation + 90) % 360
      };
      return updated;
    });
  };

  // Delete individual images
  const handleDelete = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (activePreviewPage > Math.max(1, images.length - 1)) {
      setActivePreviewPage(Math.max(1, images.length - 1));
    }
  };

  // Simple and intuitive click-to-move-up / click-to-move-down reordering
  const moveImage = (index: number, direction: 'left' | 'right') => {
    if (direction === 'left' && index === 0) return;
    if (direction === 'right' && index === images.length - 1) return;

    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    setImages((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[targetIndex];
      updated[targetIndex] = temp;
      return updated;
    });
  };

  // Drag and Drop ordering event handlers (HTML5 Native Drag & Drop API)
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOverItem = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    setImages((prev) => {
      const updated = [...prev];
      const item = updated[draggedIndex];
      updated.splice(draggedIndex, 1);
      updated.splice(index, 0, item);
      return updated;
    });
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Page Dimension Calculations (Output in standard millimeters)
  const getPageDimensions = (imgWidth: number, imgHeight: number, imgRotation: number) => {
    let width = 210; // A4 default
    let height = 297;

    const isLand = orientation === 'landscape';

    if (pageSize === 'letter') {
      width = isLand ? 279.4 : 215.9;
      height = isLand ? 215.9 : 279.4;
    } else if (pageSize === 'legal') {
      width = isLand ? 355.6 : 215.9;
      height = isLand ? 215.9 : 355.6;
    } else if (pageSize === 'a4') {
      width = isLand ? 297 : 210;
      height = isLand ? 210 : 297;
    } else if (pageSize === 'auto') {
      // Auto matches original image dimensions, converted to mm (assuming standard 72 DPI default for jsPDF)
      // 1 inch = 25.4 mm, 72 points per inch -> 1 point = 25.4/72 mm
      const pointToMm = 25.4 / 72;
      const isRotated90 = imgRotation === 90 || imgRotation === 270;
      const finalW = isRotated90 ? imgHeight : imgWidth;
      const finalH = isRotated90 ? imgWidth : imgHeight;

      width = finalW * pointToMm;
      height = finalH * pointToMm;
    }

    return { width, height };
  };

  // Margin sizes in millimeters
  const getMarginSize = () => {
    switch (margin) {
      case 'small': return 10;
      case 'medium': return 20;
      case 'large': return 30;
      case 'none':
      default:
        return 0;
    }
  };

  // Helper: Rotate image completely in HTML Canvas
  const getRotatedImage = (imgItem: ImageItem): Promise<string> => {
    return new Promise((resolve) => {
      if (imgItem.rotation === 0) {
        resolve(imgItem.dataUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(imgItem.dataUrl);
          return;
        }

        const isRotated90 = imgItem.rotation === 90 || imgItem.rotation === 270;
        if (isRotated90) {
          canvas.width = img.height;
          canvas.height = img.width;
        } else {
          canvas.width = img.width;
          canvas.height = img.height;
        }

        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((imgItem.rotation * Math.PI) / 180);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        resolve(canvas.toDataURL('image/jpeg', 0.95));
      };
      img.src = imgItem.dataUrl;
    });
  };

  // Pre-calculate positions and scaling dimensions for layout previews
  useEffect(() => {
    if (images.length === 0) {
      setPreviews([]);
      return;
    }

    const calculatedPreviews: PagePreviewData[] = [];

    images.forEach((imgItem, idx) => {
      const isRotated90 = imgItem.rotation === 90 || imgItem.rotation === 270;
      const rotW = isRotated90 ? imgItem.height : imgItem.width;
      const rotH = isRotated90 ? imgItem.width : imgItem.height;

      const pageDims = getPageDimensions(imgItem.width, imgItem.height, imgItem.rotation);
      const marginSize = getMarginSize();

      const printableW = pageDims.width - (marginSize * 2);
      const printableH = pageDims.height - (marginSize * 2);

      let imgX = marginSize;
      let imgY = marginSize;
      let imgW = printableW;
      let imgH = printableH;

      const imgAspect = rotW / rotH;
      const printableAspect = printableW / printableH;

      if (imageFit === 'fit') {
        if (imgAspect > printableAspect) {
          imgW = printableW;
          imgH = printableW / imgAspect;
          imgY = marginSize + (printableH - imgH) / 2;
        } else {
          imgH = printableH;
          imgW = printableH * imgAspect;
          imgX = marginSize + (printableW - imgW) / 2;
        }
      } else if (imageFit === 'fill') {
        // Stretch to fill printable area
        imgW = printableW;
        imgH = printableH;
      } else if (imageFit === 'original') {
        // Keeps original size in points, centered. Scale down only if it exceeds boundary.
        const ptToMm = 25.4 / 72;
        const origW = rotW * ptToMm;
        const origH = rotH * ptToMm;

        if (origW <= printableW && origH <= printableH) {
          imgW = origW;
          imgH = origH;
          imgX = marginSize + (printableW - origW) / 2;
          imgY = marginSize + (printableH - origH) / 2;
        } else {
          // Scale to fit if original is larger than printable page limit
          if (imgAspect > printableAspect) {
            imgW = printableW;
            imgH = printableW / imgAspect;
            imgY = marginSize + (printableH - imgH) / 2;
          } else {
            imgH = printableH;
            imgW = printableH * imgAspect;
            imgX = marginSize + (printableW - imgW) / 2;
          }
        }
      }

      calculatedPreviews.push({
        pageNum: idx + 1,
        canvasWidth: pageDims.width,
        canvasHeight: pageDims.height,
        imgDataUrl: imgItem.dataUrl,
        imgX,
        imgY,
        imgW,
        imgH,
        marginSize
      });
    });

    setPreviews(calculatedPreviews);
    if (activePreviewPage > calculatedPreviews.length) {
      setActivePreviewPage(calculatedPreviews.length);
    }
  }, [images, pageSize, orientation, margin, imageFit]);

  // Generate and download final high-quality combined PDF Document
  const handleGeneratePdf = async () => {
    if (images.length === 0) return;

    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      // Create first page of PDF using dimensions of first image page
      const firstImg = images[0];
      const pageDims = getPageDimensions(firstImg.width, firstImg.height, firstImg.rotation);
      
      const doc = new jsPDF({
        orientation: pageDims.width > pageDims.height ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [pageDims.width, pageDims.height]
      });

      for (let idx = 0; idx < images.length; idx++) {
        setGenerationProgress(Math.round((idx / images.length) * 100));

        const imgItem = images[idx];
        const pageDims = getPageDimensions(imgItem.width, imgItem.height, imgItem.rotation);

        // Add additional pages
        if (idx > 0) {
          doc.addPage([pageDims.width, pageDims.height], pageDims.width > pageDims.height ? 'l' : 'p');
        }

        // Apply correct visual rotation in the final PDF file
        const rotatedDataUrl = await getRotatedImage(imgItem);

        // Fetch pre-calculated dimensions of current page item
        const previewData = previews[idx];

        // Draw image directly onto PDF page coordinates
        doc.addImage(
          rotatedDataUrl,
          'JPEG',
          previewData.imgX,
          previewData.imgY,
          previewData.imgW,
          previewData.imgH,
          undefined,
          'FAST'
        );
      }

      setGenerationProgress(100);

      // Trigger standard browser download stream
      const rawPdfName = images[0].name.replace(/\.[^/.]+$/, '');
      doc.save(`${rawPdfName}_merged.pdf`);
    } catch (err) {
      console.error(err);
      alert('Failed to generate high-resolution PDF document in-browser.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Reset converter back to zero
  const resetStates = () => {
    setImages([]);
    setPreviews([]);
    setGenerationProgress(0);
    setPageSize('a4');
    setOrientation('portrait');
    setMargin('none');
    setImageFit('fit');
    setActivePreviewPage(1);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Rendering dynamic HTML Canvas representations of page previews
  const renderPreviewPage = (p: PagePreviewData, imgItem: ImageItem) => {
    const isPortrait = p.canvasHeight >= p.canvasWidth;
    const aspect = p.canvasWidth / p.canvasHeight;

    const containerStyle: React.CSSProperties = {
      aspectRatio: `${p.canvasWidth} / ${p.canvasHeight}`,
      maxHeight: previewZoom === 'fit' ? '400px' : 'none',
      width: '100%',
    };

    // Calculate percent coordinates to scale visually in React div markup
    const scaleX = (val: number) => (val / p.canvasWidth) * 100;
    const scaleY = (val: number) => (val / p.canvasHeight) * 100;

    return (
      <div 
        className="relative bg-white shadow-xl border border-slate-200 dark:border-slate-800 transition-all rounded-md overflow-hidden flex items-center justify-center select-none"
        style={containerStyle}
      >
        {/* Transparent page margins indicator */}
        {p.marginSize > 0 && (
          <div 
            className="absolute border border-dashed border-indigo-400/40 pointer-events-none"
            style={{
              left: `${scaleX(p.marginSize)}%`,
              right: `${scaleX(p.marginSize)}%`,
              top: `${scaleY(p.marginSize)}%`,
              bottom: `${scaleY(p.marginSize)}%`,
            }}
          />
        )}

        {/* Rotated, scaled active image content inside layout */}
        <div 
          className="absolute overflow-hidden"
          style={{
            left: `${scaleX(p.imgX)}%`,
            top: `${scaleY(p.imgY)}%`,
            width: `${scaleX(p.imgW)}%`,
            height: `${scaleY(p.imgH)}%`,
          }}
        >
          <img
            src={p.imgDataUrl}
            alt="Page segment render"
            referrerPolicy="no-referrer"
            style={{
              transform: `rotate(${imgItem.rotation}deg)`,
              width: '100%',
              height: '100%',
              objectFit: imageFit === 'fill' ? 'stretch' : 'contain'
            }}
            className="transition-transform duration-200"
          />
        </div>

        {/* Dynamic page number footer watermark inside preview */}
        <div className="absolute bottom-3 right-4 font-mono text-[10px] font-extrabold text-slate-400 bg-slate-50/85 dark:bg-slate-900/80 px-2 py-0.5 rounded border border-slate-100 dark:border-slate-800">
          PAGE {p.pageNum}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col gap-10" id="jpg-to-pdf-workspace">
      
      {/* Workspace Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: Parameters & Image uploads (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs relative">
            
            {/* Header branding */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 rounded-xl">
                  <ImageIcon size={18} />
                </div>
                <div>
                  <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                    Image Source Selector
                  </h3>
                  <p className="font-sans text-[11px] text-slate-400 mt-0.5">
                    Drag, rearrange, and format multiple pictures into a single document.
                  </p>
                </div>
              </div>
              {images.length > 0 && (
                <button
                  onClick={resetStates}
                  className="p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-all"
                  title="Remove uploaded document"
                >
                  <Trash2 size={13} />
                  <span>Reset Tool</span>
                </button>
              )}
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={triggerFileSelect}
              className={`border-2 border-dashed rounded-2xl p-8 md:p-12 text-center flex flex-col items-center gap-4 cursor-pointer transition-all ${
                dragActive
                  ? 'border-indigo-500 bg-indigo-50/10'
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-950/10'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 dark:text-indigo-400 rounded-2xl shadow-inner">
                <FileUp size={32} />
              </div>
              <div className="flex flex-col gap-1.5 max-w-sm">
                <span className="font-sans font-extrabold text-slate-800 dark:text-slate-200 text-sm md:text-base">
                  Drag & Drop images here
                </span>
                <span className="font-sans text-xs text-slate-400 leading-normal">
                  Supports JPG, JPEG, PNG, and WEBP formats. Select multiple files.
                </span>
              </div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono mt-2 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg">
                100% In-Browser Private Generation
              </div>
            </div>

            {/* Custom Layout Settings Panel */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono block mb-4">
                PDF Compilation Configs
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Page Size & Orientation */}
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Standard Page Size
                    </label>
                    <select
                      value={pageSize}
                      onChange={(e: any) => setPageSize(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer focus:outline-none focus:border-indigo-500"
                    >
                      <option value="a4">A4 (210mm x 297mm)</option>
                      <option value="letter">US Letter (8.5" x 11")</option>
                      <option value="legal">US Legal (8.5" x 14")</option>
                      <option value="auto">Auto (Match original image aspect)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Page Orientation
                    </label>
                    <div className="grid grid-cols-2 gap-2" id="orientation-config-toggles">
                      <button
                        disabled={pageSize === 'auto'}
                        onClick={() => setOrientation('portrait')}
                        className={`py-2 px-3 border rounded-xl font-bold text-xs cursor-pointer transition-all ${
                          pageSize === 'auto'
                            ? 'bg-slate-100 dark:bg-slate-950 text-slate-300 dark:text-slate-700 border-slate-200 dark:border-slate-900 cursor-not-allowed'
                            : orientation === 'portrait'
                              ? 'bg-indigo-600 border-transparent text-white shadow-xs'
                              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Portrait
                      </button>
                      <button
                        disabled={pageSize === 'auto'}
                        onClick={() => setOrientation('landscape')}
                        className={`py-2 px-3 border rounded-xl font-bold text-xs cursor-pointer transition-all ${
                          pageSize === 'auto'
                            ? 'bg-slate-100 dark:bg-slate-950 text-slate-300 dark:text-slate-700 border-slate-200 dark:border-slate-900 cursor-not-allowed'
                            : orientation === 'landscape'
                              ? 'bg-indigo-600 border-transparent text-white shadow-xs'
                              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Landscape
                      </button>
                    </div>
                  </div>
                </div>

                {/* Margin & Alignment Fit */}
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Page Margins
                    </label>
                    <select
                      value={margin}
                      onChange={(e: any) => setMargin(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer focus:outline-none focus:border-indigo-500"
                    >
                      <option value="none">None (Border-free / Full bleed)</option>
                      <option value="small">Small (10 mm margins)</option>
                      <option value="medium">Medium (20 mm margins)</option>
                      <option value="large">Large (30 mm margins)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Image Resize Fit Option
                    </label>
                    <select
                      value={imageFit}
                      onChange={(e: any) => setImageFit(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer focus:outline-none focus:border-indigo-500"
                    >
                      <option value="fit">Fit Page (Maintain original proportions)</option>
                      <option value="fill">Fill Entire Page (Stretch / Distort to fill)</option>
                      <option value="original">Keep Original Size (Centered placement)</option>
                    </select>
                  </div>
                </div>

              </div>
            </div>

            {/* Merge and Download Actions */}
            {images.length > 0 && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5 flex flex-col gap-4">
                {isGenerating ? (
                  <div className="w-full flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span className="flex items-center gap-1.5 animate-pulse">
                        <Loader2 className="animate-spin text-indigo-500" size={14} />
                        Synthesizing PDF vectors and compressing frames...
                      </span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">{generationProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-300"
                        style={{ width: `${generationProgress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleGeneratePdf}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-indigo-500/10 cursor-pointer transition-all"
                  >
                    <FileDown size={16} />
                    Merge Images & Generate Combined PDF
                  </button>
                )}
              </div>
            )}

          </div>

          {/* Draggable Active Image Queue List */}
          {images.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-5 shadow-xs">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex justify-between items-center">
                <div>
                  <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                    Active Image Compilation Queue
                  </h3>
                  <p className="font-sans text-xs text-slate-400 mt-1">
                    Drag files or use arrows to rearrange the PDF page sequence. Click rotation to orient images.
                  </p>
                </div>
                <span className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-lg">
                  {images.length} Images
                </span>
              </div>

              {/* Grid of upload queue */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="jpg-to-pdf-queue">
                {images.map((img, idx) => (
                  <div
                    key={img.id}
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    onDragOver={(e) => handleDragOverItem(e, idx)}
                    onDragEnd={handleDragEnd}
                    className={`bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-2xl p-4 flex gap-4 items-center relative group select-none transition-all ${
                      draggedIndex === idx ? 'opacity-40 border-indigo-500 scale-95 shadow-inner' : 'hover:shadow-md'
                    }`}
                  >
                    {/* Order Label Badge */}
                    <div className="absolute top-3 left-3 z-10 font-mono text-[9px] font-black px-1.5 py-0.5 rounded-md bg-indigo-600 text-white border border-indigo-500">
                      PAGE {idx + 1}
                    </div>

                    {/* Left side thumbnail */}
                    <div className="w-20 h-24 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg overflow-hidden shrink-0 flex items-center justify-center relative">
                      <img
                        src={img.dataUrl}
                        alt={img.name}
                        referrerPolicy="no-referrer"
                        style={{ transform: `rotate(${img.rotation}deg)` }}
                        className="w-full h-full object-contain p-1 transition-transform duration-200"
                      />
                    </div>

                    {/* Content details and action sets */}
                    <div className="flex-1 flex flex-col gap-1.5 truncate">
                      <span className="font-sans font-extrabold text-slate-800 dark:text-slate-100 text-xs truncate" title={img.name}>
                        {img.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {img.width}x{img.height} px • {img.size}
                      </span>
                      {img.rotation > 0 && (
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">
                          Rotated {img.rotation}° CW
                        </span>
                      )}

                      {/* Tool Actions panel */}
                      <div className="flex items-center gap-1.5 mt-1">
                        <button
                          onClick={() => handleRotate(idx)}
                          className="p-1.5 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg cursor-pointer hover:bg-white dark:hover:bg-slate-900 transition-colors"
                          title="Rotate 90 degrees clockwise"
                        >
                          <RotateCw size={11} />
                        </button>
                        
                        <button
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, 'left')}
                          className={`p-1.5 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 rounded-lg cursor-pointer hover:bg-white dark:hover:bg-slate-900 transition-colors ${
                            idx === 0 ? 'opacity-30 cursor-not-allowed' : ''
                          }`}
                          title="Move page up in hierarchy"
                        >
                          <ArrowLeft size={11} />
                        </button>

                        <button
                          disabled={idx === images.length - 1}
                          onClick={() => moveImage(idx, 'right')}
                          className={`p-1.5 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 rounded-lg cursor-pointer hover:bg-white dark:hover:bg-slate-900 transition-colors ${
                            idx === images.length - 1 ? 'opacity-30 cursor-not-allowed' : ''
                          }`}
                          title="Move page down in hierarchy"
                        >
                          <ArrowRight size={11} />
                        </button>

                        <button
                          onClick={() => handleDelete(idx)}
                          className="p-1.5 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 rounded-lg cursor-pointer hover:bg-white dark:hover:bg-slate-900 transition-colors ml-auto"
                          title="Delete image from document"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Visual Layout PDF Preview (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-5 shadow-xs h-full min-h-[450px]">
            
            <div className="border-b border-slate-100 dark:border-slate-800 pb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="text-indigo-500" size={18} />
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base">
                  Interactive Page Preview
                </h3>
              </div>
              {previews.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPreviewZoom((prev) => prev === 'fit' ? 'full' : 'fit')}
                    className="p-1.5 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 rounded-lg cursor-pointer"
                    title={previewZoom === 'fit' ? 'Expand Preview View' : 'Collapse Preview View'}
                  >
                    {previewZoom === 'fit' ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
                  </button>
                </div>
              )}
            </div>

            {previews.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50/40 dark:bg-slate-950/10 border border-dashed border-slate-200/80 dark:border-slate-800 rounded-2xl gap-3">
                <div className="p-3 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 rounded-2xl">
                  <Sliders size={24} />
                </div>
                <div className="flex flex-col gap-1 max-w-xs">
                  <span className="font-sans font-bold text-slate-700 dark:text-slate-300 text-xs md:text-sm">
                    No Document Preview Available
                  </span>
                  <span className="font-sans text-xs text-slate-400 leading-normal">
                    Import pictures into the image source queue to display an interactive vector canvas mockup of your PDF page layouts.
                  </span>
                </div>
              </div>
            ) : (
              /* Live Preview Render Area */
              <div className="flex flex-col gap-5">
                
                {/* Active page preview card layout */}
                {previews[activePreviewPage - 1] && renderPreviewPage(
                  previews[activePreviewPage - 1],
                  images[activePreviewPage - 1]
                )}

                {/* Pagination controller */}
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                  <button
                    disabled={activePreviewPage === 1}
                    onClick={() => setActivePreviewPage((prev) => Math.max(1, prev - 1))}
                    className={`px-3 py-1.5 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer hover:bg-slate-50 ${
                      activePreviewPage === 1 ? 'opacity-30 cursor-not-allowed' : ''
                    }`}
                  >
                    <ArrowLeft size={12} />
                    <span>Previous</span>
                  </button>

                  <span className="font-mono text-xs font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 px-3 py-1 rounded-xl">
                    Page <strong className="text-indigo-600 dark:text-indigo-400">{activePreviewPage}</strong> of {previews.length}
                  </span>

                  <button
                    disabled={activePreviewPage === previews.length}
                    onClick={() => setActivePreviewPage((prev) => Math.min(previews.length, prev + 1))}
                    className={`px-3 py-1.5 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer hover:bg-slate-50 ${
                      activePreviewPage === previews.length ? 'opacity-30 cursor-not-allowed' : ''
                    }`}
                  >
                    <span>Next</span>
                    <ArrowRight size={12} />
                  </button>
                </div>

                {/* Miniature Grid Strip */}
                <div className="flex gap-2 overflow-x-auto pb-1 mt-1 border-t border-slate-50 dark:border-slate-850 pt-3">
                  {previews.map((prevData, index) => (
                    <button
                      key={index}
                      onClick={() => setActivePreviewPage(index + 1)}
                      className={`relative w-12 h-16 rounded-lg border-2 overflow-hidden shrink-0 transition-all ${
                        activePreviewPage === index + 1
                          ? 'border-indigo-600 bg-indigo-50/5'
                          : 'border-slate-200/50 dark:border-slate-800 hover:border-slate-300 bg-slate-50'
                      }`}
                    >
                      <img
                        src={prevData.imgDataUrl}
                        alt="Mini item"
                        className="w-full h-full object-contain p-0.5"
                      />
                    </button>
                  ))}
                </div>

              </div>
            )}

          </div>
        </div>

      </div>

      {/* Deep Educational Article */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="educational-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <h2 id="educational-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <Sparkles className="text-indigo-500" />
            The Comprehensive Technical Guide to Image-to-PDF Vector Encapsulation
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Understand how raster files (JPG, PNG, WEBP) are mapped, oriented, and encapsulated into the vector-based Portable Document Format standard entirely on the client-side.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-red-500" />
              What is Vector Encapsulation?
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              When converting an image to a PDF, we are not converting pixels into vectors. Instead, we are creating a PDF **container structure** written in standard PostScript-based format descriptors. Within this container, we insert an object dictionary that encapsulates the binary stream of the raster image. This allows the document to render flawlessly across any display size or hardware printer.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-indigo-500" />
              Dimensions & Aspect Ratio Physics
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Standard paper dimensions like **A4** (210 x 297mm) or **US Letter** (8.5 x 11 inches) possess rigid, predefined aspect ratios. If your camera photos or digital screenshots do not exactly match these constraints, standard stretching will distort the faces and text. Choosing **"Fit Page"** calculates the exact geometric scale to maximize image size without altering its original aspect ratio.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-emerald-500" />
              Uncompromising Browser Privacy
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Traditional online utility converters force users to upload high-privacy images (passport scans, signed tax declarations, housing contracts) to external web servers, creating major security and metadata leaks. Utilix operates entirely in **browser RAM sandboxing**. All coordinate projections, canvas transformations, JPEG encapsulations, and PDF generation are done on your local computer. Your information never leaves your browser.
            </p>
          </div>
        </div>

        {/* Browser compatibility and use cases info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-100 dark:border-slate-800 pt-8">
          <div className="flex flex-col gap-3">
            <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base flex items-center gap-1.5">
              Optimized File Loading & Formats
            </h4>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              By utilizing the standard HTML5 FileReader API, our application can read binary blocks of **JPG, JPEG, PNG, and modern high-efficiency WEBP** files. If an image is rotated via our interface, canvas math is executed to rotate the actual raster bitmap buffer by 90-degree increments in browser memory before inserting it into the PDF layout wrapper.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base flex items-center gap-1.5">
              Common Use Cases
            </h4>
            <ul className="list-disc list-inside font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed flex flex-col gap-1.5">
              <li>Converting multiple physical document snapshots taken with a mobile phone into a single combined PDF portfolio.</li>
              <li>Merging digital artwork, sketch renders, or infographic designs into a printable file for submission.</li>
              <li>Organizing identity certificates, scanned driver licenses, and passport photos for safe official submissions.</li>
              <li>Compiling educational lecture slides, notes, or whiteboard sketches into a coherent reading booklet.</li>
            </ul>
          </div>
        </div>

        {/* FAQs */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 flex flex-col gap-6">
          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg tracking-tight flex items-center gap-2">
            <HelpCircle className="text-red-500" />
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="jpg-to-pdf-faq-grid">
            {tool.faq.map((faqItem: any, index: number) => (
              <div
                key={index}
                className="p-5 rounded-2xl bg-slate-50/60 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-2.5 hover:shadow-md transition-shadow"
              >
                <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
                  {faqItem.question}
                </h4>
                <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {faqItem.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default JpgToPdf;
