/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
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
  ArrowUp,
  ArrowDown,
  Loader2,
  RefreshCw,
  FileUp,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

interface PdfMergerProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

interface PdfFileItem {
  id: string;
  file: File;
  name: string;
  size: string;
  pageCount: number;
  arrayBuffer: ArrayBuffer;
}

export const PdfMerger: React.FC<PdfMergerProps> = ({ tool, onSelectTool }) => {
  const [pdfFiles, setPdfFiles] = useState<PdfFileItem[]>([]);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Merge & Processing States
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [mergeProgress, setMergeProgress] = useState<number>(0);
  const [mergedBlobUrl, setMergedBlobUrl] = useState<string | null>(null);
  const [mergedFileName, setMergedFileName] = useState<string>('merged_document.pdf');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Process and load incoming PDF files
  const handleFiles = (fileList: FileList) => {
    const validTypes = ['application/pdf'];
    const newPdfs: Promise<PdfFileItem | null>[] = [];

    Array.from(fileList).forEach((file) => {
      const isPdf = validTypes.includes(file.type) || /\.pdf$/i.test(file.name);
      if (!isPdf) return;

      const promise = new Promise<PdfFileItem | null>((resolve) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const buffer = e.target?.result as ArrayBuffer;
            // Load PDF to verify and extract the total page count
            const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
            const pageCount = pdfDoc.getPageCount();

            const sizeInKB = file.size / 1024;
            const sizeStr = sizeInKB > 1024 
              ? `${(sizeInKB / 1024).toFixed(1)} MB` 
              : `${sizeInKB.toFixed(0)} KB`;

            resolve({
              id: Math.random().toString(36).substr(2, 9),
              file,
              name: file.name,
              size: sizeStr,
              pageCount,
              arrayBuffer: buffer
            });
          } catch (err) {
            console.error('Error verifying PDF file:', err);
            // Even if metadata parsing fails, we resolve with a descriptive entry so the user can see it failed
            const sizeInKB = file.size / 1024;
            const sizeStr = sizeInKB > 1024 
              ? `${(sizeInKB / 1024).toFixed(1)} MB` 
              : `${sizeInKB.toFixed(0)} KB`;

            resolve({
              id: Math.random().toString(36).substr(2, 9),
              file,
              name: file.name,
              size: sizeStr,
              pageCount: -1, // Indicates error / unknown pages
              arrayBuffer: new ArrayBuffer(0)
            });
          }
        };
        reader.onerror = () => resolve(null);
        reader.readAsArrayBuffer(file);
      });

      newPdfs.push(promise);
    });

    if (newPdfs.length > 0) {
      Promise.all(newPdfs).then((loadedPdfs) => {
        const validLoaded = loadedPdfs.filter((p): p is PdfFileItem => p !== null && p.pageCount !== -1);
        if (validLoaded.length > 0) {
          setPdfFiles((prev) => [...prev, ...validLoaded]);
          // Reset any stale merged results
          if (mergedBlobUrl) {
            URL.revokeObjectURL(mergedBlobUrl);
            setMergedBlobUrl(null);
          }
        }
      });
    }
  };

  // Drag and drop event triggers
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

  // Drag and Drop sequence reordering
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOverItem = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    setPdfFiles((prev) => {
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

  // Manual sorting arrows for accessibility
  const moveItem = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === pdfFiles.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    setPdfFiles((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[targetIndex];
      updated[targetIndex] = temp;
      return updated;
    });
  };

  // Remove individual PDF from the compiling queue
  const handleDelete = (index: number) => {
    setPdfFiles((prev) => prev.filter((_, i) => i !== index));
    if (mergedBlobUrl) {
      URL.revokeObjectURL(mergedBlobUrl);
      setMergedBlobUrl(null);
    }
  };

  // Client-Side compilation of documents
  const handleMergePdfs = async () => {
    if (pdfFiles.length < 2) return;

    setIsMerging(true);
    setMergeProgress(10);

    try {
      // Create a brand new empty PDF document
      const mergedDoc = await PDFDocument.create();
      
      for (let idx = 0; idx < pdfFiles.length; idx++) {
        const item = pdfFiles[idx];
        
        // Progress steps
        const progressVal = Math.min(90, 10 + Math.round((idx / pdfFiles.length) * 80));
        setMergeProgress(progressVal);

        // Load the PDF bytes
        const subDoc = await PDFDocument.load(item.arrayBuffer);
        const pagesToCopy = subDoc.getPageIndices();
        
        // Copy pages from the source PDF to the new merged document
        const copiedPages = await mergedDoc.copyPages(subDoc, pagesToCopy);
        copiedPages.forEach((page) => {
          mergedDoc.addPage(page);
        });
      }

      setMergeProgress(95);

      // Save document as combined binary ArrayBuffer
      const mergedPdfBytes = await mergedDoc.save();
      
      // Create an offline local Object URL for download stream
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const localUrl = URL.createObjectURL(blob);
      
      setMergedBlobUrl(localUrl);

      // Deduce file name based on the first document name
      const cleanFirstDocName = pdfFiles[0].name.replace(/\.[^/.]+$/, '');
      setMergedFileName(`${cleanFirstDocName}_merged.pdf`);
      
      setMergeProgress(100);
    } catch (err) {
      console.error(err);
      alert('Local compilation failed. Verify that none of your documents are password-secured or heavily corrupted.');
    } finally {
      setIsMerging(false);
    }
  };

  // Reset tool states back to zero
  const resetStates = () => {
    setPdfFiles([]);
    setMergeProgress(0);
    if (mergedBlobUrl) {
      URL.revokeObjectURL(mergedBlobUrl);
      setMergedBlobUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Calculate cumulative stats
  const totalUploadedPages = pdfFiles.reduce((acc, curr) => acc + curr.pageCount, 0);
  const totalUploadedSizeKB = pdfFiles.reduce((acc, curr) => {
    const sizeInKB = curr.file.size / 1024;
    return acc + sizeInKB;
  }, 0);
  const sizeSummaryStr = totalUploadedSizeKB > 1024 
    ? `${(totalUploadedSizeKB / 1024).toFixed(1)} MB` 
    : `${totalUploadedSizeKB.toFixed(0)} KB`;

  return (
    <div className="w-full flex flex-col gap-10" id="pdf-merger-workspace">
      
      {/* Workspace Split Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Drag/Drop & File List (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs relative">
            
            {/* Tool Header Block */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 rounded-xl">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                    Document Source Selector
                  </h3>
                  <p className="font-sans text-[11px] text-slate-400 mt-0.5">
                    Drag, order, and compile separate PDF files into a single master document.
                  </p>
                </div>
              </div>
              {pdfFiles.length > 0 && (
                <button
                  onClick={resetStates}
                  className="p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-all"
                  title="Remove all documents from compilation queue"
                >
                  <RefreshCw size={13} />
                  <span>Reset Tool</span>
                </button>
              )}
            </div>

            {/* Drag and Drop Zone */}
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
                multiple
                accept="application/pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 rounded-2xl shadow-inner">
                <FileUp size={32} />
              </div>
              <div className="flex flex-col gap-1.5 max-w-sm">
                <span className="font-sans font-extrabold text-slate-800 dark:text-slate-200 text-sm md:text-base">
                  Drag & Drop PDF files here
                </span>
                <span className="font-sans text-xs text-slate-400 leading-normal">
                  Or click to browse your local storage. Select multiple documents.
                </span>
              </div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono mt-2 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg flex items-center gap-1">
                <ShieldCheck size={11} className="text-emerald-500" />
                <span>100% Client-Side Compiler</span>
              </div>
            </div>

            {/* Selection Guidelines if queue is empty */}
            {pdfFiles.length === 0 && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5 text-center p-4">
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500 font-sans block max-w-md mx-auto leading-normal">
                  Utilix merges documents completely within your device's memory sandbox. Your secure contracts, banks statements, and personal scans are never uploaded to any remote web server.
                </span>
              </div>
            )}

            {/* Compilation Actions Panel */}
            {pdfFiles.length >= 2 && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5 flex flex-col gap-4">
                {isMerging ? (
                  <div className="w-full flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span className="flex items-center gap-1.5 animate-pulse">
                        <Loader2 className="animate-spin text-red-500" size={14} />
                        Synthesizing PDF dictionary objects and page catalogs...
                      </span>
                      <span className="font-mono text-red-600 dark:text-red-400">{mergeProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-500 to-red-600 rounded-full transition-all duration-300"
                        style={{ width: `${mergeProgress}%` }}
                      />
                    </div>
                  </div>
                ) : mergedBlobUrl ? (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={resetStates}
                      className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
                    >
                      <RefreshCw size={14} />
                      Start New Merge
                    </button>
                    <a
                      href={mergedBlobUrl}
                      download={mergedFileName}
                      className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-emerald-500/10 cursor-pointer text-center transition-all"
                    >
                      <Download size={14} />
                      Download Merged PDF
                    </a>
                  </div>
                ) : (
                  <button
                    onClick={handleMergePdfs}
                    className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-red-500/10 cursor-pointer transition-all"
                  >
                    <FileDown size={16} />
                    Merge {pdfFiles.length} PDFs into One Document
                  </button>
                )}
              </div>
            )}

            {pdfFiles.length === 1 && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5 p-3 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100/40 dark:border-amber-900/20 rounded-2xl flex items-start gap-2.5">
                <Info size={15} className="text-amber-500 mt-0.5 shrink-0" />
                <span className="text-xs text-amber-700 dark:text-amber-400 font-sans leading-relaxed">
                  Please upload at least <strong>two PDF files</strong> to activate the compilation compiler. You can click "Source Selector" above or drag additional files into the dashed region.
                </span>
              </div>
            )}

          </div>
        </div>

        {/* Right Column: Active Queue & Stats (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-5 shadow-xs h-full min-h-[450px]">
            
            {/* Queue Header Block */}
            <div className="border-b border-slate-100 dark:border-slate-800 pb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="text-red-500" size={18} />
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base">
                  Interactive Queue
                </h3>
              </div>
              {pdfFiles.length > 0 && (
                <span className="text-xs font-bold font-mono text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-2.5 py-1 rounded-lg">
                  {pdfFiles.length} {pdfFiles.length === 1 ? 'Doc' : 'Docs'}
                </span>
              )}
            </div>

            {pdfFiles.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50/40 dark:bg-slate-950/10 border border-dashed border-slate-200/80 dark:border-slate-800 rounded-2xl gap-3">
                <div className="p-3 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 rounded-2xl">
                  <FileText size={24} />
                </div>
                <div className="flex flex-col gap-1 max-w-xs">
                  <span className="font-sans font-bold text-slate-700 dark:text-slate-300 text-xs md:text-sm">
                    Sequence Queue Empty
                  </span>
                  <span className="font-sans text-xs text-slate-400 leading-normal">
                    Import files using the source selector to view page scopes, reorder sequence, and manage compile lists.
                  </span>
                </div>
              </div>
            ) : (
              /* Active PDF Document Stack */
              <div className="flex-1 flex flex-col justify-between gap-6">
                
                <div className="flex flex-col gap-3.5 max-h-[380px] overflow-y-auto pr-1" id="pdf-merge-queue-container">
                  {pdfFiles.map((pdf, idx) => (
                    <div
                      key={pdf.id}
                      draggable
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={(e) => handleDragOverItem(e, idx)}
                      onDragEnd={handleDragEnd}
                      className={`bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-2xl p-4 flex gap-3 items-center relative group select-none transition-all ${
                        draggedIndex === idx ? 'opacity-40 border-red-500 scale-95 shadow-inner' : 'hover:shadow-md'
                      }`}
                    >
                      {/* Sequence Badge */}
                      <div className="absolute -top-1.5 -left-1.5 z-10 font-mono text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center bg-red-600 text-white border border-red-500">
                        {idx + 1}
                      </div>

                      {/* Icon */}
                      <div className="w-10 h-12 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg shrink-0 flex items-center justify-center text-red-500 dark:text-red-400 shadow-2xs">
                        <FileText size={18} />
                      </div>

                      {/* Info description details */}
                      <div className="flex-1 flex flex-col gap-0.5 min-w-0 truncate">
                        <span className="font-sans font-extrabold text-slate-800 dark:text-slate-100 text-xs truncate" title={pdf.name}>
                          {pdf.name}
                        </span>
                        <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                          <span>{pdf.size}</span>
                          <span>•</span>
                          <span className="text-red-500 font-bold">{pdf.pageCount} {pdf.pageCount === 1 ? 'Page' : 'Pages'}</span>
                        </div>
                      </div>

                      {/* Accessibility buttons + removal */}
                      <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          disabled={idx === 0}
                          onClick={() => moveItem(idx, 'up')}
                          className={`p-1 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 rounded-lg cursor-pointer hover:bg-white dark:hover:bg-slate-900 transition-all ${
                            idx === 0 ? 'opacity-30 cursor-not-allowed' : ''
                          }`}
                          title="Move file up in sequence"
                        >
                          <ArrowUp size={11} />
                        </button>
                        <button
                          disabled={idx === pdfFiles.length - 1}
                          onClick={() => moveItem(idx, 'down')}
                          className={`p-1 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 rounded-lg cursor-pointer hover:bg-white dark:hover:bg-slate-900 transition-all ${
                            idx === pdfFiles.length - 1 ? 'opacity-30 cursor-not-allowed' : ''
                          }`}
                          title="Move file down in sequence"
                        >
                          <ArrowDown size={11} />
                        </button>
                        <button
                          onClick={() => handleDelete(idx)}
                          className="p-1 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg cursor-pointer hover:bg-white dark:hover:bg-slate-900 transition-all ml-1.5"
                          title="Remove file from list"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>

                {/* Cumulative Stats block */}
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-4 rounded-2xl flex flex-col gap-2 text-xs">
                  <span className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Compilation Queue Scope
                  </span>
                  <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                    <span className="font-sans">Total PDF Files:</span>
                    <strong className="text-slate-800 dark:text-slate-200 font-mono">{pdfFiles.length}</strong>
                  </div>
                  <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                    <span className="font-sans">Total Pages output:</span>
                    <strong className="text-red-600 dark:text-red-400 font-mono">{totalUploadedPages} Pages</strong>
                  </div>
                  <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                    <span className="font-sans">Combined Size in RAM:</span>
                    <strong className="text-slate-800 dark:text-slate-200 font-mono">{sizeSummaryStr}</strong>
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>

      </div>

      {/* Comprehensive Deep Educational Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="pdf-merger-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <h2 id="pdf-merger-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <Sparkles className="text-red-500" />
            The Technical Architecture of In-Browser PDF Object Merging
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Discover the mathematics, memory structures, and security specifications that power local Portable Document Format (PDF) assembly without standard server dependencies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-red-500" />
              Understand Document Object Catalogues
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Every PDF file is not a simple image, but a complex nested hierarchy composed of a **Document Catalog** object dictionary, a pages tree, and stream-based content blocks (such as text objects, custom font vectors, color channels, and raster image layers). Merging files does not simply concatenate binary data; it parses, aligns, and reconstructs this dictionary structure into a cohesive new catalog safely.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-indigo-500" />
              RAM-Isolated Dictionary Copier
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Using the high-performance client library `pdf-lib`, we load distinct PDF streams into separate, secure browser memory contexts. We systematically clone page objects (`copyPages`) from their source environments and insert them directly into the target master catalog. This maintains layout metadata, font configurations, vector shapes, and document scaling layers flawlessly.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <ChevronRight size={14} className="text-emerald-500" />
              Security and Local Sandbox Isolation
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Commercial document utility sites demand that users upload personal information (bank certificates, signed rental contracts, credentials, medical audits) to a remote web host, exposing data to scraping, hacking, and automated storage. Utilix runs 100% locally inside your browser's private memory sandbox. Your original files never travel through network channels, keeping your information isolated.
            </p>
          </div>
        </div>

        {/* Binary manipulation and use cases */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-100 dark:border-slate-800 pt-8">
          <div className="flex flex-col gap-3">
            <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base flex items-center gap-1.5">
              Robust Browser Binary Processing
            </h4>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              When documents are uploaded, the browser's HTML5 FileReader API extracts raw chunks into high-capacity `ArrayBuffer` blocks. By converting buffers into standard Uint8Array vectors, the PDF builder extracts existing object descriptors and generates a unified Cross-Reference Table (XREF) alongside a master trailer dictionary. This results in a fully compliant, standardized PDF 1.7 document.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm md:text-base flex items-center gap-1.5">
              Common Practical Use Cases
            </h4>
            <ul className="list-disc list-inside font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed flex flex-col gap-1.5">
              <li>Compiling fragmented academic lecture handouts, scanned receipts, and research papers into a single indexable ebook.</li>
              <li>Merging digital invoices, tax reports, and salary sheets before submitting them directly to bookkeeping audits.</li>
              <li>Combining multiple signed contract addenda, visual references, and legal forms into a complete legal document package.</li>
              <li>Compiling visual presentation layouts, project portfolios, and reference charts into a clean, printable booklet.</li>
            </ul>
          </div>
        </div>

        {/* FAQs */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 flex flex-col gap-6">
          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg tracking-tight flex items-center gap-2">
            <HelpCircle className="text-red-500" />
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="pdf-merger-faq-grid">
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

export default PdfMerger;
