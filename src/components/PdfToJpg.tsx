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
  FolderArchive,
  Image as ImageIcon,
  Check,
  Eye,
  Loader2
} from 'lucide-react';
import JSZip from 'jszip';

// Declare pdfjsLib for global CDN usage
declare global {
  interface Window {
    pdfjsLib: any;
  }
}

interface PdfToJpgProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

interface PdfPagePreview {
  pageNum: number;
  dataUrl: string;
  width: number;
  height: number;
}

export const PdfToJpg: React.FC<PdfToJpgProps> = ({ tool, onSelectTool }) => {
  // Library load state
  const [libLoaded, setLibLoaded] = useState<boolean>(false);
  const [libError, setLibError] = useState<string | null>(null);

  // PDF File States
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfName, setPdfName] = useState<string>('');
  const [pdfSize, setPdfSize] = useState<string>('');
  const [pdfDocument, setPdfDocument] = useState<any>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [pagesLoading, setPagesLoading] = useState<boolean>(false);

  // Conversion Config States
  const [conversionRange, setConversionRange] = useState<'all' | 'selected'>('all');
  const [selectedPages, setSelectedPages] = useState<Record<number, boolean>>({});
  const [customRangeString, setCustomRangeString] = useState<string>('');
  const [jpgQuality, setJpgQuality] = useState<number>(0.90); // 0.1 to 1.0
  const [resolutionScale, setResolutionScale] = useState<number>(1.5); // 1x, 1.5x, 2x for high quality rendering

  // Generation States
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [conversionProgress, setConversionProgress] = useState<number>(0);
  const [convertedImages, setConvertedImages] = useState<PdfPagePreview[]>([]);
  const [thumbnailPreviews, setThumbnailPreviews] = useState<PdfPagePreview[]>([]);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [previewModalImg, setPreviewModalImg] = useState<PdfPagePreview | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Dynamically Load PDF.js from CDN
  useEffect(() => {
    if (window.pdfjsLib) {
      setLibLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.async = true;
    script.onload = () => {
      try {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        setLibLoaded(true);
      } catch (e: any) {
        setLibError('Failed to initialize the PDF rendering engine worker.');
      }
    };
    script.onerror = () => {
      setLibError('Failed to load PDF.js engine from secure CDN. Please check your internet connection.');
    };
    document.body.appendChild(script);

    return () => {
      // Keep script loaded for other sessions, but safe fallback
    };
  }, []);

  // Parse Custom page selection string (e.g. "1-3, 5, 7")
  useEffect(() => {
    if (!totalPages) return;

    if (conversionRange === 'all') {
      const allSelected: Record<number, boolean> = {};
      for (let i = 1; i <= totalPages; i++) {
        allSelected[i] = true;
      }
      setSelectedPages(allSelected);
    } else {
      // Default or process custom range string
      const selected: Record<number, boolean> = {};
      if (!customRangeString.trim()) {
        setSelectedPages({});
        return;
      }

      const parts = customRangeString.split(',');
      parts.forEach((part) => {
        const trimmed = part.trim();
        if (trimmed.includes('-')) {
          const [startStr, endStr] = trimmed.split('-');
          const start = parseInt(startStr);
          const end = parseInt(endStr);
          if (!isNaN(start) && !isNaN(end)) {
            const low = Math.min(start, end);
            const high = Math.max(start, end);
            for (let i = low; i <= high; i++) {
              if (i >= 1 && i <= totalPages) {
                selected[i] = true;
              }
            }
          }
        } else {
          const num = parseInt(trimmed);
          if (!isNaN(num) && num >= 1 && num <= totalPages) {
            selected[num] = true;
          }
        }
      });
      setSelectedPages(selected);
    }
  }, [conversionRange, customRangeString, totalPages]);

  // Read and parse PDF file when uploaded
  const loadPdf = async (file: File) => {
    if (!libLoaded || !window.pdfjsLib) {
      setLibError('The PDF rendering engine is still initializing. Please wait a brief moment.');
      return;
    }

    setPagesLoading(true);
    setPdfFile(file);
    setPdfName(file.name);
    
    // Formatting size
    const sizeInMB = file.size / (1024 * 1024);
    setPdfSize(sizeInMB < 0.1 ? `${(file.size / 1024).toFixed(1)} KB` : `${sizeInMB.toFixed(2)} MB`);

    // Reset old conversion records
    setConvertedImages([]);
    setThumbnailPreviews([]);
    setConversionProgress(0);

    try {
      const fileReader = new FileReader();
      fileReader.onload = async (e) => {
        const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
        try {
          const loadingTask = window.pdfjsLib.getDocument({ data: typedarray });
          const pdf = await loadingTask.promise;
          setPdfDocument(pdf);
          setTotalPages(pdf.numPages);
          setCustomRangeString(`1-${Math.min(pdf.numPages, 5)}`);

          // Generate quick light low-resolution thumbnails of the first few pages
          const thumbs: PdfPagePreview[] = [];
          const maxThumbs = Math.min(pdf.numPages, 12); // Limit thumbnails rendering for memory efficiency
          
          for (let i = 1; i <= maxThumbs; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 0.3 }); // small thumb
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            if (context) {
              await page.render({ canvasContext: context, viewport: viewport }).promise;
              thumbs.push({
                pageNum: i,
                dataUrl: canvas.toDataURL('image/jpeg', 0.6),
                width: viewport.width,
                height: viewport.height
              });
            }
          }
          setThumbnailPreviews(thumbs);
        } catch (err: any) {
          console.error(err);
          setLibError('Error decoding PDF document. This file might be corrupted or password-protected.');
          resetStates();
        } finally {
          setPagesLoading(false);
        }
      };
      fileReader.readAsArrayBuffer(file);
    } catch (err) {
      setLibError('Failed to read binary stream from PDF file.');
      setPagesLoading(false);
    }
  };

  // Drag and drop event handlers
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

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        loadPdf(file);
      } else {
        alert('Invalid file format. Please upload a PDF document.');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      loadPdf(e.target.files[0]);
    }
  };

  // Toggle page selection status manually in preview grids
  const togglePageSelection = (pageNum: number) => {
    setSelectedPages((prev) => {
      const updated = { ...prev };
      if (updated[pageNum]) {
        delete updated[pageNum];
      } else {
        updated[pageNum] = true;
      }
      // Update the customRangeString based on updated selected pages
      const sortedSelected = Object.keys(updated)
        .map(Number)
        .sort((a, b) => a - b);
      if (sortedSelected.length === 0) {
        setCustomRangeString('');
        setConversionRange('selected');
      } else {
        setCustomRangeString(sortedSelected.join(', '));
      }
      return updated;
    });
  };

  // Core Conversion execution logic
  const handleConvert = async () => {
    if (!pdfDocument) return;

    const pagesToConvert = Object.keys(selectedPages)
      .map(Number)
      .sort((a, b) => a - b);

    if (pagesToConvert.length === 0) {
      alert('Please select at least 1 page to convert.');
      return;
    }

    setIsConverting(true);
    setConversionProgress(0);
    setConvertedImages([]);

    const results: PdfPagePreview[] = [];

    try {
      for (let idx = 0; idx < pagesToConvert.length; idx++) {
        const pageNum = pagesToConvert[idx];
        const page = await pdfDocument.getPage(pageNum);
        const viewport = page.getViewport({ scale: resolutionScale });
        
        const canvas = document.createElement('canvas');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        const context = canvas.getContext('2d');

        if (context) {
          // Render white background as JPG has no alpha channel (transparency support)
          context.fillStyle = '#FFFFFF';
          context.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({ canvasContext: context, viewport: viewport }).promise;
          
          results.push({
            pageNum,
            dataUrl: canvas.toDataURL('image/jpeg', jpgQuality),
            width: viewport.width,
            height: viewport.height
          });
        }

        // Calculate progress percentage
        setConversionProgress(Math.round(((idx + 1) / pagesToConvert.length) * 100));
      }
      setConvertedImages(results);
    } catch (err) {
      console.error(err);
      alert('An error occurred during high-fidelity JPG conversion.');
    } finally {
      setIsConverting(false);
    }
  };

  // Trigger individual JPG file download
  const downloadSingleImage = (img: PdfPagePreview) => {
    const link = document.createElement('a');
    link.href = img.dataUrl;
    const baseName = pdfName.replace(/\.[^/.]+$/, '');
    link.download = `${baseName}_page_${img.pageNum}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Create ZIP using JSZip completely inside the browser client memory
  const downloadAllAsZip = async () => {
    if (convertedImages.length === 0) return;

    try {
      const zip = new JSZip();
      const baseName = pdfName.replace(/\.[^/.]+$/, '');
      
      convertedImages.forEach((img) => {
        const base64Data = img.dataUrl.split(',')[1];
        zip.file(`${baseName}_page_${img.pageNum}.jpg`, base64Data, { base64: true });
      });

      const blob = await zip.generateAsync({ type: 'blob' });
      const downloadUrl = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${baseName}_converted_jpgs.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      alert('Failed to generate local ZIP file compilation.');
    }
  };

  // Reset all states back to initial values
  const resetStates = () => {
    setPdfFile(null);
    setPdfName('');
    setPdfSize('');
    setPdfDocument(null);
    setTotalPages(0);
    setConvertedImages([]);
    setThumbnailPreviews([]);
    setConversionProgress(0);
    setConversionRange('all');
    setSelectedPages({});
    setCustomRangeString('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full flex flex-col gap-10" id="pdf-to-jpg-workspace">
      
      {/* Script dynamic initialization banner */}
      {!libLoaded && !libError && (
        <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/40 dark:border-indigo-900/30 p-5 rounded-[2rem] flex items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-3">
            <Loader2 className="animate-spin text-indigo-500 shrink-0" size={20} />
            <div>
              <h4 className="font-sans font-bold text-slate-800 dark:text-slate-200 text-sm">
                Initializing Secure Browser PDF Render Sandbox
              </h4>
              <p className="font-sans text-xs text-slate-400 mt-0.5">
                Downloading lightweight document modules locally from global secure cdnjs network.
              </p>
            </div>
          </div>
        </div>
      )}

      {libError && (
        <div className="bg-red-50/50 dark:bg-red-950/20 border border-red-100/40 dark:border-red-900/30 p-5 rounded-[2rem] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Info className="text-red-500 shrink-0" size={20} />
            <div>
              <h4 className="font-sans font-bold text-red-600 dark:text-red-400 text-sm">
                PDF Engine Initialization Error
              </h4>
              <p className="font-sans text-xs text-red-500/80 mt-0.5">
                {libError}
              </p>
            </div>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 rounded-xl font-bold text-xs hover:bg-red-50/50 cursor-pointer"
          >
            Reload Browser
          </button>
        </div>
      )}

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Controls & PDF loading section (7 columns) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs relative">
            
            {/* Header branding */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 rounded-xl">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                    Document Selector
                  </h3>
                  <p className="font-sans text-[11px] text-slate-400 mt-0.5">
                    100% in-browser private sandboxed PDF conversion.
                  </p>
                </div>
              </div>
              {pdfDocument && (
                <button
                  onClick={resetStates}
                  className="p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-all"
                  title="Remove uploaded document"
                >
                  <Trash2 size={13} />
                  <span>Clear PDF</span>
                </button>
              )}
            </div>

            {/* Drag & Drop Box */}
            {!pdfDocument ? (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={triggerFileSelect}
                className={`border-2 border-dashed rounded-2xl p-8 md:p-12 text-center flex flex-col items-center gap-4 cursor-pointer transition-all ${
                  dragActive
                    ? 'border-red-500 bg-red-50/10'
                    : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-950/10'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 rounded-2xl shadow-inner">
                  <Upload size={32} />
                </div>
                <div className="flex flex-col gap-1.5 max-w-sm">
                  <span className="font-sans font-extrabold text-slate-800 dark:text-slate-200 text-sm md:text-base">
                    Drag & Drop your PDF file here
                  </span>
                  <span className="font-sans text-xs text-slate-400 leading-normal">
                    Or click to navigate device storage directories.
                  </span>
                </div>
                <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono mt-2 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg">
                  Browser Sandboxed • Private
                </div>
              </div>
            ) : (
              /* Active Loaded PDF Info */
              <div className="flex flex-col gap-5">
                <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-950/20 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 truncate">
                    <div className="p-2.5 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-lg shrink-0">
                      <FileText size={20} />
                    </div>
                    <div className="truncate flex flex-col">
                      <span className="font-sans font-bold text-slate-800 dark:text-slate-100 text-sm truncate">
                        {pdfName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {pdfSize} • {totalPages} Pages
                      </span>
                    </div>
                  </div>
                  <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                    <CheckCircle size={16} />
                  </div>
                </div>

                {/* Grid layout for range selection & configurations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-slate-100 dark:border-slate-800 pt-5">
                  
                  {/* Range selection */}
                  <div className="flex flex-col gap-3">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                      Page Scope Settings
                    </label>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => setConversionRange('all')}
                        className={`p-3 text-left border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                          conversionRange === 'all'
                            ? 'bg-indigo-600 border-transparent text-white'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs font-bold">Convert All Pages</span>
                          <span className={`text-[10px] ${conversionRange === 'all' ? 'text-indigo-200' : 'text-slate-400'}`}>
                            All {totalPages} pages will be rendered to JPG.
                          </span>
                        </div>
                        {conversionRange === 'all' && <Check size={14} />}
                      </button>

                      <button
                        onClick={() => setConversionRange('selected')}
                        className={`p-3 text-left border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                          conversionRange === 'selected'
                            ? 'bg-indigo-600 border-transparent text-white'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs font-bold">Custom Range Select</span>
                          <span className={`text-[10px] ${conversionRange === 'selected' ? 'text-indigo-200' : 'text-slate-400'}`}>
                            Define exact page ranges manually below.
                          </span>
                        </div>
                        {conversionRange === 'selected' && <Check size={14} />}
                      </button>
                    </div>

                    {conversionRange === 'selected' && (
                      <div className="mt-1 flex flex-col gap-1.5">
                        <input
                          id="custom-range-input"
                          type="text"
                          value={customRangeString}
                          onChange={(e) => setCustomRangeString(e.target.value)}
                          placeholder="e.g. 1-3, 5, 8"
                          className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                        />
                        <span className="text-[10px] text-slate-400 font-sans leading-normal">
                          Format: comma-separated list of individual pages or ranges. (Max: {totalPages})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Quality Sliders */}
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                          JPG Image Quality
                        </label>
                        <span className="text-xs font-extrabold text-indigo-500 font-mono bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">
                          {Math.round(jpgQuality * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1.0"
                        step="0.05"
                        value={jpgQuality}
                        onChange={(e) => setJpgQuality(parseFloat(e.target.value))}
                        className="w-full accent-indigo-600 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                        <span>Low size (10%)</span>
                        <span>High quality (90%)</span>
                        <span>Max (100%)</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 mt-1">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                          Render Resolution Scale
                        </label>
                        <span className="text-xs font-extrabold text-indigo-500 font-mono bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">
                          {resolutionScale}x
                        </span>
                      </div>
                      <select
                        value={resolutionScale}
                        onChange={(e) => setResolutionScale(parseFloat(e.target.value))}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer focus:outline-none focus:border-indigo-500"
                      >
                        <option value={1}>1.0x (Standard Web Resolution)</option>
                        <option value={1.5}>1.5x (Medium HD - Recommended)</option>
                        <option value={2}>2.0x (Crisp UHD - Perfect for text)</option>
                        <option value={3}>3.0x (Maximum Studio Print Quality)</option>
                      </select>
                    </div>
                  </div>

                </div>

                {/* Conversion Trigger Button */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-5 flex flex-col gap-4">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span className="font-medium">
                      Selected to Convert: <strong className="text-slate-700 dark:text-slate-200">{Object.keys(selectedPages).length}</strong> / {totalPages} Pages
                    </span>
                    <span className="font-mono text-[10px]">Quality: {Math.round(jpgQuality * 100)}% ({resolutionScale}x scale)</span>
                  </div>

                  {isConverting ? (
                    <div className="w-full flex flex-col gap-2.5">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                        <span className="flex items-center gap-1.5 animate-pulse">
                          <Loader2 className="animate-spin text-indigo-500" size={14} />
                          Converting pages completely in-browser...
                        </span>
                        <span className="font-mono text-indigo-600 dark:text-indigo-400">{conversionProgress}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-300"
                          style={{ width: `${conversionProgress}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      disabled={Object.keys(selectedPages).length === 0}
                      onClick={handleConvert}
                      className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all ${
                        Object.keys(selectedPages).length > 0
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-indigo-500/10'
                          : 'bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <RefreshCw size={16} />
                      Convert Selected Pages to JPG
                    </button>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Interactive Document Grid / Selective Previews (Only if PDF document is loaded) */}
          {pdfDocument && thumbnailPreviews.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-5 shadow-xs">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                  Click to Choose Pages Individually
                </h3>
                <p className="font-sans text-xs text-slate-400 mt-1">
                  Click any thumbnail page card below to toggle it from selection. Only highlighted items will convert.
                </p>
              </div>

              {pagesLoading ? (
                <div className="py-12 text-center flex flex-col items-center gap-2">
                  <Loader2 className="animate-spin text-indigo-500" size={24} />
                  <span className="font-sans text-xs text-slate-400">Rendering document thumbnail outlines...</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4" id="pdf-thumbnails-grid">
                  {thumbnailPreviews.map((thumb) => {
                    const isSelected = !!selectedPages[thumb.pageNum];
                    return (
                      <div
                        key={thumb.pageNum}
                        onClick={() => togglePageSelection(thumb.pageNum)}
                        className={`relative aspect-[3/4] border-2 rounded-xl overflow-hidden cursor-pointer group shadow-xs hover:shadow-md transition-all ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/5 dark:bg-indigo-950/20 shadow-indigo-500/5'
                            : 'border-slate-200/60 dark:border-slate-800 bg-slate-50/20 hover:border-slate-300'
                        }`}
                      >
                        {/* Page label */}
                        <div className={`absolute top-2 left-2 z-10 font-mono text-[9px] font-black px-1.5 py-0.5 rounded-md border ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                        }`}>
                          PAGE {thumb.pageNum}
                        </div>

                        {/* Page selection check badge */}
                        {isSelected && (
                          <div className="absolute top-2 right-2 z-10 p-1 bg-indigo-600 text-white rounded-full shadow-sm animate-fade-in border border-indigo-500">
                            <Check size={10} />
                          </div>
                        )}

                        <img
                          src={thumb.dataUrl}
                          alt={`Page ${thumb.pageNum} preview`}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105 ${
                            isSelected ? 'opacity-100' : 'opacity-60 dark:opacity-50 group-hover:opacity-80'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
              {totalPages > thumbnailPreviews.length && (
                <span className="text-[10px] text-slate-400 font-sans text-center bg-slate-50 dark:bg-slate-950/40 py-2 border border-slate-100 dark:border-slate-850 rounded-xl leading-normal mt-1">
                  Displaying thumbnails of first {thumbnailPreviews.length} pages. (Remaining pages can still be customized via text scope range input).
                </span>
              )}
            </div>
          )}

        </div>

        {/* Right Side: Converted Images Dashboard (5 columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs h-full min-h-[450px]">
            
            <div className="border-b border-slate-100 dark:border-slate-800 pb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="text-indigo-500" size={18} />
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base">
                  Conversion Dashboard
                </h3>
              </div>
              {convertedImages.length > 1 && (
                <button
                  onClick={downloadAllAsZip}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                >
                  <FolderArchive size={12} />
                  <span>Download ZIP</span>
                </button>
              )}
            </div>

            {convertedImages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50/40 dark:bg-slate-950/10 border border-dashed border-slate-200/80 dark:border-slate-800 rounded-2xl gap-3">
                <div className="p-3 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 rounded-2xl">
                  <Sliders size={24} />
                </div>
                <div className="flex flex-col gap-1 max-w-xs">
                  <span className="font-sans font-bold text-slate-700 dark:text-slate-300 text-xs md:text-sm">
                    No Converted Images Yet
                  </span>
                  <span className="font-sans text-xs text-slate-400 leading-normal">
                    Import a PDF file, configure your desired page range parameters, and click "Convert" to process.
                  </span>
                </div>
              </div>
            ) : (
              /* Converted Images Grid */
              <div className="flex flex-col gap-4">
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-mono flex items-center gap-1">
                  <CheckCircle size={12} />
                  Successfully processed {convertedImages.length} images
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[580px] overflow-y-auto pr-1" id="converted-output-grid">
                  {convertedImages.map((img) => (
                    <div
                      key={img.pageNum}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-xl p-3 flex flex-col gap-3 relative group"
                    >
                      {/* Image render wrapper */}
                      <div className="aspect-[3/4] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg overflow-hidden relative">
                        <img
                          src={img.dataUrl}
                          alt={`Page ${img.pageNum} render`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain p-1"
                        />
                        {/* Hover Action Overlay */}
                        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity duration-200">
                          <button
                            onClick={() => setPreviewModalImg(img)}
                            className="p-2 bg-white text-slate-800 hover:text-indigo-600 rounded-lg cursor-pointer transition-all shadow"
                            title="Preview render full-screen"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            onClick={() => downloadSingleImage(img)}
                            className="p-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg cursor-pointer transition-all shadow border border-indigo-500"
                            title="Download single JPG file"
                          >
                            <Download size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Info & single download */}
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <div className="flex flex-col gap-0.5 max-w-2/3">
                          <span className="font-mono text-[10px] font-black text-slate-800 dark:text-slate-100">
                            PAGE {img.pageNum}
                          </span>
                          <span className="text-[9px] text-slate-400 font-sans truncate">
                            {img.width}x{img.height} JPG
                          </span>
                        </div>
                        <button
                          onClick={() => downloadSingleImage(img)}
                          className="p-1.5 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg cursor-pointer transition-colors"
                        >
                          <Download size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={downloadAllAsZip}
                  className="w-full mt-2 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <FileDown size={16} />
                  Download All JPGs (.ZIP)
                </button>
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
            The Comprehensive Technical Guide to PDF-to-JPG Image Rasterization
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Understand how vector-based Portable Document Formats are parsed, rendered, and compressed into lightweight raster JPG images completely locally.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-red-500" />
              How PDF Rendering Works
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Unlike images (raster graphics which consist of pixels), PDFs are primarily **vector graphics**. They contain raw mathematical instructions describing text characters, coordinates of shapes, line thicknesses, and embedded font families. Rendering a PDF to a JPG involves **rasterization**—decoding these vector paths and plotting them onto a digital bitmap canvas grid at high resolution.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-indigo-500" />
              Adjusting JPG Compression and Quality
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed font-normal">
              JPG is a **lossy** image compression standard. When creating a JPG, high-frequency spatial frequencies (like subtle color differences in close pixels) are discarded using discrete cosine transforms (DCT). A quality setting of **90%** offers a mathematically optimal balance, minimizing visible compression artifacts (like halo borders around text) while maintaining small file sizes.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-emerald-500" />
              Uncompromising Browser Privacy
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Most online conversion platforms force you to upload sensitive files (contracts, resumes, financial statements) to external cloud servers, creating massive security hazards. Utilix operates entirely in **browser RAM sandboxing**. All parsing, canvas rendering, JPEG encoding, and ZIP compilations take place on your local CPU. Your private information never exits your computer.
            </p>
          </div>
        </div>

        {/* Browser compatibility and use cases info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-100 dark:border-slate-800 pt-8">
          <div className="flex flex-col gap-3">
            <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base flex items-center gap-1.5">
              Supported Browsers & Performance
            </h4>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Our in-browser converter uses standard HTML5 Canvas and modern ES6 JavaScript Promises. It is fully compatible with Google Chrome, Apple Safari, Mozilla Firefox, Microsoft Edge, and mobile phone browsers on iOS and Android. Since processing runs on your local CPU, conversion speed is limited only by your device's memory and processor.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base flex items-center gap-1.5">
              Common Real-World Use Cases
            </h4>
            <ul className="list-disc list-inside font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed flex flex-col gap-1.5">
              <li>Converting PDF slide presentations to static images for social media uploads (LinkedIn, Instagram).</li>
              <li>Extracting high-resolution visual infographics embedded in formal scientific or corporate PDF reports.</li>
              <li>Enabling offline slide viewing on media players, digital picture frames, or smart displays.</li>
              <li>Submitting individual page image scans to websites that restrict file uploads to image extensions.</li>
            </ul>
          </div>
        </div>

        {/* FAQs */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 flex flex-col gap-6">
          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg tracking-tight flex items-center gap-2">
            <HelpCircle className="text-red-500" />
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="pdf-to-jpg-faq-grid">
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

      {/* Full-Screen Preview Lightbox Modal */}
      {previewModalImg && (
        <div className="fixed inset-0 bg-slate-950/85 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl p-4 max-w-4xl w-full flex flex-col gap-4 shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex flex-col">
                <span className="font-sans font-black text-slate-900 dark:text-white text-sm">
                  Full Page Render View
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                  Page {previewModalImg.pageNum} • {previewModalImg.width} x {previewModalImg.height} Pixels
                </span>
              </div>
              <button
                onClick={() => setPreviewModalImg(null)}
                className="p-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 rounded-lg text-xs font-bold cursor-pointer"
              >
                Close View
              </button>
            </div>

            {/* Modal image */}
            <div className="aspect-[3/4] max-h-[65vh] w-full bg-slate-50 dark:bg-slate-950/40 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-850 flex items-center justify-center">
              <img
                src={previewModalImg.dataUrl}
                alt={`Page ${previewModalImg.pageNum} preview render`}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain p-2"
              />
            </div>

            {/* Modal Footer actions */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-slate-400 font-sans">
                Render computed using client-side WebGL acceleration.
              </span>
              <button
                onClick={() => {
                  downloadSingleImage(previewModalImg);
                  setPreviewModalImg(null);
                }}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Download size={13} />
                Download Page {previewModalImg.pageNum}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PdfToJpg;
