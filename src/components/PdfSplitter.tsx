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
  Sliders,
  Sparkles,
  Info,
  CheckCircle,
  FileDown,
  ChevronRight,
  HelpCircle,
  Loader2,
  RefreshCw,
  FileUp,
  ShieldCheck,
  Check,
  Eye,
  Settings,
  Scissors,
  FolderArchive,
  ArrowRight
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

// Declare pdfjsLib for global CDN usage
declare global {
  interface Window {
    pdfjsLib: any;
  }
}

interface PdfSplitterProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

interface PageThumbnail {
  pageNum: number;
  dataUrl: string;
  width: number;
  height: number;
}

interface SplitResultFile {
  name: string;
  blob: Blob;
  url: string;
  pages: number[];
  sizeStr: string;
}

export const PdfSplitter: React.FC<PdfSplitterProps> = ({ tool, onSelectTool }) => {
  // Library load state
  const [libLoaded, setLibLoaded] = useState<boolean>(false);
  const [libError, setLibError] = useState<string | null>(null);

  // File states
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfName, setPdfName] = useState<string>('');
  const [pdfSize, setPdfSize] = useState<string>('');
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [pagesLoading, setPagesLoading] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);

  // Thumbnail states
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([]);

  // Split Configuration states
  const [splitMode, setSplitMode] = useState<'all' | 'range' | 'extract' | 'every-n'>('all');
  const [customRanges, setCustomRanges] = useState<string>('1-2, 3-5');
  const [everyNPages, setEveryNPages] = useState<number>(2);
  const [selectedPages, setSelectedPages] = useState<Record<number, boolean>>({});

  // Split Output states
  const [isSplitting, setIsSplitting] = useState<boolean>(false);
  const [splitProgress, setSplitProgress] = useState<number>(0);
  const [splitResults, setSplitResults] = useState<SplitResultFile[]>([]);
  const [isZipping, setIsZipping] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load PDF.js from secure CDN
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
        setLibError('Failed to initialize the PDF page preview worker.');
      }
    };
    script.onerror = () => {
      setLibError('Failed to load PDF previewer from secure CDN. Previews will use fallback cards.');
    };
    document.body.appendChild(script);
  }, []);

  // Handle incoming file
  const handleFile = async (file: File) => {
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf) {
      alert('Please upload a valid PDF document.');
      return;
    }

    setPagesLoading(true);
    setPdfFile(file);
    setPdfName(file.name);

    // Format size
    const sizeInKB = file.size / 1024;
    const sizeStr = sizeInKB > 1024
      ? `${(sizeInKB / 1024).toFixed(2)} MB`
      : `${sizeInKB.toFixed(0)} KB`;
    setPdfSize(sizeStr);

    // Reset processing states
    setSplitResults([]);
    setThumbnails([]);
    setSelectedPages({});

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const buffer = e.target?.result as ArrayBuffer;
        setPdfBytes(buffer);

        try {
          // Load using pdf-lib first to get properties
          const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
          const count = pdfDoc.getPageCount();
          setTotalPages(count);

          // Update default split configurations based on actual page count
          if (count > 1) {
            setCustomRanges(`1-1, 2-${count}`);
          } else {
            setCustomRanges('1');
          }

          // Trigger rendering of previews using pdfjsLib if loaded
          if (window.pdfjsLib) {
            const loadingTask = window.pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
            const pdf = await loadingTask.promise;
            
            const thumbs: PageThumbnail[] = [];
            // Render maximum of 24 preview thumbs to prevent memory overflow
            const limit = Math.min(count, 24);
            
            for (let i = 1; i <= limit; i++) {
              const page = await pdf.getPage(i);
              const viewport = page.getViewport({ scale: 0.25 });
              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');
              canvas.height = viewport.height;
              canvas.width = viewport.width;

              if (context) {
                await page.render({ canvasContext: context, viewport }).promise;
                thumbs.push({
                  pageNum: i,
                  dataUrl: canvas.toDataURL('image/jpeg', 0.6),
                  width: viewport.width,
                  height: viewport.height
                });
              }
            }
            setThumbnails(thumbs);
          }
        } catch (err) {
          console.error('Error loading PDF with pdfjs-dist:', err);
        } finally {
          setPagesLoading(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      console.error(err);
      alert('Error reading PDF file.');
      setPagesLoading(false);
    }
  };

  // Drag and drop handlers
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
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const resetStates = () => {
    setPdfFile(null);
    setPdfName('');
    setPdfSize('');
    setPdfBytes(null);
    setTotalPages(0);
    setThumbnails([]);
    setSplitResults([]);
    setSelectedPages({});
    setSplitProgress(0);
    setIsSplitting(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Toggle selection for "Extract selected pages" mode
  const togglePageSelection = (pageNum: number) => {
    setSelectedPages((prev) => {
      const updated = { ...prev };
      if (updated[pageNum]) {
        delete updated[pageNum];
      } else {
        updated[pageNum] = true;
      }
      return updated;
    });
  };

  const handleSelectAllPages = (selectAll: boolean) => {
    if (selectAll) {
      const all: Record<number, boolean> = {};
      for (let i = 1; i <= totalPages; i++) {
        all[i] = true;
      }
      setSelectedPages(all);
    } else {
      setSelectedPages({});
    }
  };

  // Parse page range inputs (e.g. "1-2, 5, 8-10")
  const parseRanges = (rangeStr: string): number[][] => {
    const results: number[][] = [];
    const segments = rangeStr.split(',');

    for (let segment of segments) {
      segment = segment.trim();
      if (!segment) continue;

      if (segment.includes('-')) {
        const [startStr, endStr] = segment.split('-');
        const start = parseInt(startStr.trim(), 10);
        const end = parseInt(endStr.trim(), 10);

        if (!isNaN(start) && !isNaN(end)) {
          const list: number[] = [];
          const min = Math.max(1, Math.min(start, end));
          const max = Math.min(totalPages, Math.max(start, end));
          for (let i = min; i <= max; i++) {
            list.push(i);
          }
          if (list.length > 0) {
            results.push(list);
          }
        }
      } else {
        const page = parseInt(segment, 10);
        if (!isNaN(page) && page >= 1 && page <= totalPages) {
          results.push([page]);
        }
      }
    }
    return results;
  };

  // Core PDF Splitting engine running inside RAM using pdf-lib
  const executeSplit = async () => {
    if (!pdfBytes || totalPages === 0) return;

    setIsSplitting(true);
    setSplitProgress(10);
    setSplitResults([]);

    try {
      const srcDoc = await PDFDocument.load(pdfBytes);
      const outputFiles: SplitResultFile[] = [];

      // Determine the split ranges based on selected mode
      let splitRanges: number[][] = [];

      if (splitMode === 'all') {
        // Mode 1: Split every page into individual file
        for (let i = 1; i <= totalPages; i++) {
          splitRanges.push([i]);
        }
      } else if (splitMode === 'range') {
        // Mode 2: Split by custom page ranges
        splitRanges = parseRanges(customRanges);
        if (splitRanges.length === 0) {
          alert('Invalid page ranges. Please verify your range inputs (e.g., "1-2, 3-5").');
          setIsSplitting(false);
          return;
        }
      } else if (splitMode === 'extract') {
        // Mode 3: Extract selected pages
        const selectedList = Object.keys(selectedPages)
          .map(Number)
          .sort((a, b) => a - b);

        if (selectedList.length === 0) {
          alert('Please select at least 1 page to extract from the grid below.');
          setIsSplitting(false);
          return;
        }
        splitRanges = [selectedList];
      } else if (splitMode === 'every-n') {
        // Mode 4: Split after every N pages
        if (everyNPages < 1) {
          alert('Page step count must be 1 or greater.');
          setIsSplitting(false);
          return;
        }

        for (let i = 1; i <= totalPages; i += everyNPages) {
          const chunk: number[] = [];
          for (let j = i; j < i + everyNPages && j <= totalPages; j++) {
            chunk.push(j);
          }
          splitRanges.push(chunk);
        }
      }

      const totalSplits = splitRanges.length;

      // Extract and build split documents
      for (let index = 0; index < totalSplits; index++) {
        const pageList = splitRanges[index];
        
        // Progress steps
        const progressVal = Math.min(95, 10 + Math.round((index / totalSplits) * 85));
        setSplitProgress(progressVal);

        const newDoc = await PDFDocument.create();
        
        // CopyPages takes 0-indexed values
        const zeroIndexedPages = pageList.map((p) => p - 1);
        const copiedPages = await newDoc.copyPages(srcDoc, zeroIndexedPages);
        copiedPages.forEach((page) => newDoc.addPage(page));

        const savedBytes = await newDoc.save();
        const blob = new Blob([savedBytes], { type: 'application/pdf' });
        const localUrl = URL.createObjectURL(blob);

        // Deduce filename
        const cleanBaseName = pdfName.replace(/\.[^/.]+$/, '');
        let newName = '';
        if (splitMode === 'all') {
          newName = `${cleanBaseName}_page_${pageList[0]}.pdf`;
        } else if (splitMode === 'range') {
          newName = `${cleanBaseName}_range_${pageList[0]}-${pageList[pageList.length - 1]}.pdf`;
        } else if (splitMode === 'extract') {
          newName = `${cleanBaseName}_extracted_pages.pdf`;
        } else if (splitMode === 'every-n') {
          newName = `${cleanBaseName}_part_${index + 1}_pages_${pageList[0]}-${pageList[pageList.length - 1]}.pdf`;
        }

        // Format size
        const splitKB = blob.size / 1024;
        const splitSizeStr = splitKB > 1024
          ? `${(splitKB / 1024).toFixed(1)} MB`
          : `${splitKB.toFixed(0)} KB`;

        outputFiles.push({
          name: newName,
          blob,
          url: localUrl,
          pages: pageList,
          sizeStr: splitSizeStr
        });
      }

      setSplitResults(outputFiles);
      setSplitProgress(100);
    } catch (err) {
      console.error(err);
      alert('Local compilation split failed. Ensure the PDF is not encrypted or heavily corrupted.');
    } finally {
      setIsSplitting(false);
    }
  };

  // Compile and package all generated files into a ZIP using JSZip
  const handleDownloadAllAsZip = async () => {
    if (splitResults.length === 0) return;

    setIsZipping(true);
    try {
      const zip = new JSZip();
      
      splitResults.forEach((file) => {
        zip.file(file.name, file.blob);
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(zipBlob);

      const downloadLink = document.createElement('a');
      downloadLink.href = zipUrl;
      const cleanBaseName = pdfName.replace(/\.[^/.]+$/, '');
      downloadLink.download = `${cleanBaseName}_split_package.zip`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      
      URL.revokeObjectURL(zipUrl);
    } catch (err) {
      console.error(err);
      alert('Failed to package split files into a zip format.');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-10 animate-fade-in" id="pdf-splitter-workspace">
      
      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Upload & Split Controls (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs relative">
            
            {/* Header Block */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 rounded-xl">
                  <Scissors size={18} />
                </div>
                <div>
                  <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                    Split Configuration
                  </h3>
                  <p className="font-sans text-[11px] text-slate-400 mt-0.5">
                    Select upload inputs, choose split modes, and compile.
                  </p>
                </div>
              </div>
              {pdfFile && (
                <button
                  onClick={resetStates}
                  className="p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-all"
                  title="Reset application to upload fresh document"
                >
                  <RefreshCw size={13} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Document Source Select & Drag and Drop Zone */}
            {!pdfFile ? (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={triggerFileSelect}
                className={`border-2 border-dashed rounded-2xl p-8 md:p-10 text-center flex flex-col items-center gap-4 cursor-pointer transition-all ${
                  dragActive
                    ? 'border-red-500 bg-red-50/10'
                    : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-950/10'
                }`}
                id="pdf-dropzone"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 rounded-2xl shadow-inner">
                  <FileUp size={32} />
                </div>
                <div className="flex flex-col gap-1.5 max-w-xs">
                  <span className="font-sans font-extrabold text-slate-800 dark:text-slate-200 text-sm">
                    Drag & Drop PDF file here
                  </span>
                  <span className="font-sans text-xs text-slate-400 leading-normal">
                    Or click to browse your local device.
                  </span>
                </div>
                <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono mt-2 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg flex items-center gap-1">
                  <ShieldCheck size={11} className="text-emerald-500" />
                  <span>100% Secure Sandbox</span>
                </div>
              </div>
            ) : (
              /* Loaded document card info */
              <div className="flex flex-col gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-center gap-3">
                  <div className="w-10 h-12 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg shrink-0 flex items-center justify-center text-red-500 dark:text-red-400 shadow-2xs">
                    <FileText size={20} />
                  </div>
                  <div className="flex-1 min-w-0 truncate">
                    <h4 className="font-sans font-extrabold text-slate-800 dark:text-slate-100 text-xs truncate" title={pdfName}>
                      {pdfName}
                    </h4>
                    <p className="font-mono text-[10px] text-slate-400 mt-0.5">
                      {pdfSize} • <strong className="text-red-500">{totalPages} {totalPages === 1 ? 'Page' : 'Pages'}</strong>
                    </p>
                  </div>
                </div>

                {/* Mode Selector Options */}
                <div className="flex flex-col gap-3">
                  <label className="font-sans font-bold text-slate-700 dark:text-slate-300 text-xs">
                    Choose Splitting Technique:
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    
                    {/* Mode 1 */}
                    <button
                      onClick={() => setSplitMode('all')}
                      className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                        splitMode === 'all'
                          ? 'border-red-500 bg-red-50/10 dark:bg-red-950/10 text-slate-900 dark:text-white'
                          : 'border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={splitMode === 'all'}
                        onChange={() => setSplitMode('all')}
                        className="mt-1 accent-red-600 cursor-pointer"
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className="font-extrabold text-xs">Split Every Page</span>
                        <span className="text-[10px] text-slate-400">Extracts every single page into separate standalone files.</span>
                      </div>
                    </button>

                    {/* Mode 2 */}
                    <button
                      onClick={() => setSplitMode('range')}
                      className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                        splitMode === 'range'
                          ? 'border-red-500 bg-red-50/10 dark:bg-red-950/10 text-slate-900 dark:text-white'
                          : 'border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={splitMode === 'range'}
                        onChange={() => setSplitMode('range')}
                        className="mt-1 accent-red-600 cursor-pointer"
                      />
                      <div className="flex flex-col gap-0.5 w-full">
                        <span className="font-extrabold text-xs">Split by Page Ranges</span>
                        <span className="text-[10px] text-slate-400">Combine specific page bundles (e.g., 1-2, 3-5).</span>
                        {splitMode === 'range' && (
                          <div className="mt-2.5 flex flex-col gap-1" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={customRanges}
                              onChange={(e) => setCustomRanges(e.target.value)}
                              placeholder="e.g., 1-2, 3-5, 7"
                              className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:border-red-500"
                            />
                            <span className="text-[9px] text-slate-400">Separate ranges with commas. Supports individual pages too.</span>
                          </div>
                        )}
                      </div>
                    </button>

                    {/* Mode 3 */}
                    <button
                      onClick={() => setSplitMode('extract')}
                      className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                        splitMode === 'extract'
                          ? 'border-red-500 bg-red-50/10 dark:bg-red-950/10 text-slate-900 dark:text-white'
                          : 'border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={splitMode === 'extract'}
                        onChange={() => setSplitMode('extract')}
                        className="mt-1 accent-red-600 cursor-pointer"
                      />
                      <div className="flex flex-col gap-0.5 w-full">
                        <span className="font-extrabold text-xs">Extract Selected Pages</span>
                        <span className="text-[10px] text-slate-400">Click individual page cards on the right workspace grid to extract.</span>
                        {splitMode === 'extract' && (
                          <div className="mt-2 flex items-center justify-between text-[10px]">
                            <span className="text-slate-400 font-mono">
                              {Object.keys(selectedPages).length} pages selected
                            </span>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleSelectAllPages(true)}
                                className="text-red-500 hover:underline font-bold"
                              >
                                Select All
                              </button>
                              <span>•</span>
                              <button
                                type="button"
                                onClick={() => handleSelectAllPages(false)}
                                className="text-slate-400 hover:underline"
                              >
                                Clear All
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </button>

                    {/* Mode 4 */}
                    <button
                      onClick={() => setSplitMode('every-n')}
                      className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                        splitMode === 'every-n'
                          ? 'border-red-500 bg-red-50/10 dark:bg-red-950/10 text-slate-900 dark:text-white'
                          : 'border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={splitMode === 'every-n'}
                        onChange={() => setSplitMode('every-n')}
                        className="mt-1 accent-red-600 cursor-pointer"
                      />
                      <div className="flex flex-col gap-0.5 w-full">
                        <span className="font-extrabold text-xs">Split After Every N Pages</span>
                        <span className="text-[10px] text-slate-400">Divide document dynamically into groups of fixed sizes.</span>
                        {splitMode === 'every-n' && (
                          <div className="mt-2.5 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <span className="text-[11px] text-slate-400 shrink-0">Split after every:</span>
                            <input
                              type="number"
                              min="1"
                              max={totalPages}
                              value={everyNPages}
                              onChange={(e) => setEveryNPages(Math.max(1, parseInt(e.target.value) || 1))}
                              className="w-20 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:border-red-500 text-center"
                            />
                            <span className="text-[11px] text-slate-400">pages</span>
                          </div>
                        )}
                      </div>
                    </button>

                  </div>
                </div>

                {/* Splitting Actions trigger */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-5 mt-2">
                  {isSplitting ? (
                    <div className="w-full flex flex-col gap-2.5">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                        <span className="flex items-center gap-1.5 animate-pulse">
                          <Loader2 className="animate-spin text-red-500" size={14} />
                          Extracting dictionaries and compiling new streams...
                        </span>
                        <span className="font-mono text-red-600 dark:text-red-400">{splitProgress}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-red-500 to-red-600 rounded-full transition-all duration-300"
                          style={{ width: `${splitProgress}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={executeSplit}
                      className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-red-500/10 cursor-pointer transition-all"
                    >
                      <Scissors size={15} />
                      Process & Split PDF File
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* In-Browser Compliance Footer Statement */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-5 text-center px-2">
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 font-sans block max-w-md mx-auto leading-normal">
                Utilix guarantees 100% security: Your documents are parsed entirely in local RAM. No cookies, tracking, or network pipelines are used during splitting.
              </span>
            </div>

          </div>
        </div>

        {/* Right Column: Previews & Generated Output Splits (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Active Outputs Split Section */}
          {splitResults.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-5 shadow-xs animate-fade-in" id="split-results-panel">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="text-emerald-500 animate-pulse" size={18} />
                  <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                    Split Output Packages ({splitResults.length})
                  </h3>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleDownloadAllAsZip}
                    disabled={isZipping}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs transition-all"
                  >
                    {isZipping ? (
                      <Loader2 className="animate-spin w-3 h-3" />
                    ) : (
                      <FolderArchive size={13} />
                    )}
                    <span>Download All as ZIP</span>
                  </button>
                </div>
              </div>

              {/* Grid or list of resulting files */}
              <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
                {splitResults.map((result, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-xl flex items-center justify-between gap-4 hover:shadow-xs transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0 truncate">
                      <div className="w-9 h-11 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg shrink-0 flex items-center justify-center text-red-500 dark:text-red-400">
                        <FileText size={16} />
                      </div>
                      <div className="min-w-0 truncate flex flex-col gap-0.5">
                        <span className="font-sans font-extrabold text-slate-800 dark:text-slate-100 text-xs truncate" title={result.name}>
                          {result.name}
                        </span>
                        <div className="flex items-center gap-2 font-mono text-[9px] text-slate-400">
                          <span>{result.sizeStr}</span>
                          <span>•</span>
                          <span className="bg-red-50 dark:bg-red-950/20 px-1.5 py-0.5 rounded text-red-600 dark:text-red-400 font-bold">
                            {result.pages.length === 1
                              ? `Page ${result.pages[0]}`
                              : `Pages ${result.pages[0]} - ${result.pages[result.pages.length - 1]}`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <a
                      href={result.url}
                      download={result.name}
                      className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 rounded-xl hover:shadow-2xs transition-all cursor-pointer"
                      title="Download individual split document"
                    >
                      <Download size={13} />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Workspace Previews */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-5 shadow-xs h-full min-h-[480px]">
            
            {/* Header / Config panel */}
            <div className="border-b border-slate-100 dark:border-slate-800 pb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="text-red-500" size={18} />
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                  Page Previews & Workspace
                </h3>
              </div>
              {totalPages > 0 && (
                <span className="text-xs font-bold font-mono text-slate-500 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-lg">
                  {totalPages} Total Pages {thumbnails.length > 0 && `(Generated Previews)`}
                </span>
              )}
            </div>

            {!pdfFile ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50/40 dark:bg-slate-950/10 border border-dashed border-slate-200/80 dark:border-slate-800 rounded-2xl gap-3">
                <div className="p-3 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 rounded-2xl">
                  <FileText size={24} />
                </div>
                <div className="flex flex-col gap-1 max-w-xs">
                  <span className="font-sans font-bold text-slate-700 dark:text-slate-300 text-xs md:text-sm">
                    Workspace Empty
                  </span>
                  <span className="font-sans text-xs text-slate-400 leading-normal">
                    Drag, select, or drop a PDF file here to display the dynamic workspace previews, toggle extract targets, or compile outputs.
                  </span>
                </div>
              </div>
            ) : pagesLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3">
                <Loader2 className="animate-spin text-red-500" size={32} />
                <p className="font-sans text-xs text-slate-400 font-semibold animate-pulse">
                  Decoding page catalogs and preparing workspace cards...
                </p>
              </div>
            ) : (
              /* Previews Grid */
              <div className="flex-1 flex flex-col justify-between gap-5">
                
                {/* Visual grid listing */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[460px] overflow-y-auto pr-1" id="pdf-page-grid">
                  {Array.from({ length: totalPages }).map((_, index) => {
                    const pageNum = index + 1;
                    const isSelected = selectedPages[pageNum] || false;
                    const thumb = thumbnails.find((t) => t.pageNum === pageNum);

                    return (
                      <div
                        key={pageNum}
                        onClick={() => splitMode === 'extract' && togglePageSelection(pageNum)}
                        className={`relative rounded-xl border p-2 transition-all select-none overflow-hidden ${
                          splitMode === 'extract' ? 'cursor-pointer' : 'cursor-default'
                        } ${
                          splitMode === 'extract' && isSelected
                            ? 'border-red-500 ring-2 ring-red-500/10 bg-red-50/10 dark:bg-red-950/5'
                            : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-950/5'
                        }`}
                      >
                        {/* Selected overlay indicator */}
                        {splitMode === 'extract' && (
                          <div className={`absolute top-2.5 right-2.5 z-10 w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                            isSelected
                              ? 'bg-red-600 border-red-500 text-white'
                              : 'bg-white/80 dark:bg-slate-900/80 border-slate-200 dark:border-slate-750 text-transparent'
                          }`}>
                            <Check size={11} className="stroke-[3]" />
                          </div>
                        )}

                        {/* Preview layout wrapper */}
                        <div className="aspect-[3/4] rounded-lg bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-850 flex items-center justify-center relative overflow-hidden shadow-xs">
                          {thumb ? (
                            <img
                              src={thumb.dataUrl}
                              alt={`Page ${pageNum} Preview`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            /* Fallback symbolic card representation */
                            <div className="w-full h-full p-3 flex flex-col justify-between text-slate-400 dark:text-slate-600">
                              <div className="flex flex-col gap-1 w-full">
                                <div className="h-1 bg-slate-100 dark:bg-slate-900 rounded w-2/3" />
                                <div className="h-1 bg-slate-100 dark:bg-slate-900 rounded w-1/2" />
                                <div className="h-1.5 bg-slate-50 dark:bg-slate-950 rounded w-3/4 mt-2" />
                                <div className="h-1 bg-slate-100 dark:bg-slate-900 rounded w-5/6 mt-0.5" />
                              </div>
                              <div className="flex items-center justify-center py-6">
                                <FileText size={18} className="opacity-40 text-red-500" />
                              </div>
                              <div className="flex justify-end">
                                <div className="h-1 bg-slate-100 dark:bg-slate-900 rounded w-1/3" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Page label identifier footer */}
                        <div className="mt-2 text-center">
                          <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                            Page {pageNum}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Grid guidelines depending on mode */}
                <div className="p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-850 rounded-xl flex items-start gap-2 text-xs">
                  <Info size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <span className="text-slate-500 dark:text-slate-400 leading-normal">
                    {splitMode === 'extract'
                      ? 'You are in "Extract Pages" mode. Click on the workspace cards above to check pages for extraction. Checkboxes indicate selection.'
                      : splitMode === 'range'
                      ? `Page ranges specified: "${customRanges}". We will compile independent files for each of your listed bundles.`
                      : splitMode === 'every-n'
                      ? `We will bundle pages in groups of ${everyNPages} (e.g., 1-${Math.min(totalPages, everyNPages)}, ${everyNPages + 1}-${Math.min(totalPages, everyNPages * 2)}, ...).`
                      : 'We will generate individual, independent single-page PDF documents for every single page in this catalog.'}
                  </span>
                </div>

              </div>
            )}

          </div>
        </div>

      </div>

      {/* High-Fidelity Educational & Guide Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="pdf-splitter-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <h2 id="pdf-splitter-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <Sparkles className="text-red-500" />
            The Under-the-Hood Technology of client-side PDF Extraction
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Understand how browser runtime sandboxes unpack, slice, and assemble compiled Portable Document Format (PDF) buffers without external dependencies or cloud risk.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-red-500" />
              Binary Mapping & Page Catalog Slicing
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Splitting a PDF does not involve visual rasterization or cropping. Instead, the file is parsed into a structured **dictionary mapping tree**. When splitting a page range, the compiler identifies the precise references in the source catalog, extracts the target elements (such as embedded fonts, path vector grids, and raw layout metadata), and formats them into a pristine new root catalog.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-indigo-500" />
              RAM-Isolated Dictionary Cloner
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              By utilizing the secure `pdf-lib` library, the source file's byte stream is mapped inside an isolated browser RAM array. During split extraction, targeted nodes of the PDF's inner pages catalog are cloned. Since references to shared parent catalogs are cleaned and re-linked, namespace collisions are prevented. This ensures standard-compliant PDF files that build correctly inside any reader or browser environment.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-emerald-500" />
              100% Privacy & Local Storage Sandbox
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Standard commercial splitting websites demand that users upload highly sensitive files (such as bank records, personal legal contracts, or identity scans) to remote server storage. This creates data leak risks and tracking concerns. Utilix processes your assets exclusively inside local browser sandboxed memory. Your files are never sent over the network, ensuring complete security.
            </p>
          </div>
        </div>

        {/* Binary manipulation details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-100 dark:border-slate-800 pt-8">
          <div className="flex flex-col gap-3">
            <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base flex items-center gap-1.5">
              Robust In-Memory Processing
            </h4>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              When documents are uploaded, the HTML5 FileReader API converts files to high-performance `ArrayBuffer` blocks. This layout is converted into sequential `Uint8Array` byte vectors, which are parsed to resolve cross-reference tables (XREFs). Once split bounds are processed, a newly minted trailer dictionary is appended, finalizing a secure, independent PDF file in milliseconds.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base flex items-center gap-1.5">
              Common Practical Use Cases
            </h4>
            <ul className="list-disc list-inside font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed flex flex-col gap-1.5">
              <li>Separating monthly statements from a single consolidated annual banking report.</li>
              <li>Extracting high-resolution presentation slides or charts for visual slide portfolios.</li>
              <li>Slicing extensive academic handouts or documentation books into readable chapter-length bundles.</li>
              <li>Extracting signed validation sheets, credential forms, or individual legal agreements for audits.</li>
            </ul>
          </div>
        </div>

        {/* FAQs */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 flex flex-col gap-6">
          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg tracking-tight flex items-center gap-2">
            <HelpCircle className="text-red-500" />
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="pdf-splitter-faq-grid">
            {tool.faq.map((faqItem: any, index: number) => (
              <div
                key={index}
                className="p-5 rounded-2xl bg-slate-50/60 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-2.5 hover:shadow-md transition-all"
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

export default PdfSplitter;
