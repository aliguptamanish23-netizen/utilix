/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'motion/react';
import { jsPDF } from 'jspdf';
import {
  FileText,
  Copy,
  Check,
  Trash2,
  RefreshCw,
  Upload,
  Download,
  Settings,
  BookOpen,
  HelpCircle,
  Columns,
  List,
  ChevronRight,
  Eye,
  Info,
  Sliders,
  Sparkles
} from 'lucide-react';

interface TextCompareProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

// Tokenizer for word-level differences
function tokenize(str: string) {
  return str.split(/(\s+|[.,\/#!$%\^&\*;:{}=\-_`~()])/).filter(Boolean);
}

// Word-level diff using Longest Common Subsequence (LCS)
function diffWords(left: string, right: string) {
  const leftWords = tokenize(left);
  const rightWords = tokenize(right);

  const n = leftWords.length;
  const m = rightWords.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (leftWords[i - 1] === rightWords[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const result: { type: 'equal' | 'added' | 'removed'; text: string }[] = [];
  let i = n;
  let j = m;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      if (leftWords[i - 1] === rightWords[j - 1]) {
        result.unshift({ type: 'equal', text: leftWords[i - 1] });
        i--;
        j--;
      } else if (dp[i - 1][j] >= dp[i][j - 1]) {
        result.unshift({ type: 'removed', text: leftWords[i - 1] });
        i--;
      } else {
        result.unshift({ type: 'added', text: rightWords[j - 1] });
        j--;
      }
    } else if (i > 0) {
      result.unshift({ type: 'removed', text: leftWords[i - 1] });
      i--;
    } else {
      result.unshift({ type: 'added', text: rightWords[j - 1] });
      j--;
    }
  }
  return result;
}

export const TextCompare: React.FC<TextCompareProps> = ({ tool, onSelectTool }) => {
  // Input text states
  const [leftText, setLeftText] = useState<string>('The quick brown fox jumps over the lazy dog.\nUtilix is a 100% secure offline local utility ecosystem.\nAll data resides in your local browser storage securely.');
  const [rightText, setRightText] = useState<string>('The swift brown fox leaps over a lazy dog.\nUtilix is an incredibly secure offline local utility ecosystem.\nAny private data resides in your local browser storage securely.');

  // Configuration options
  const [ignoreCase, setIgnoreCase] = useState<boolean>(false);
  const [ignoreSpaces, setIgnoreSpaces] = useState<boolean>(false);
  const [ignoreBlankLines, setIgnoreBlankLines] = useState<boolean>(false);

  // Synchronised scrolling state
  const [syncScroll, setSyncScroll] = useState<boolean>(true);

  // Active view tab: 'split' | 'unified'
  const [viewTab, setViewTab] = useState<'split' | 'unified'>('split');

  // Copy success tooltips
  const [copiedLeft, setCopiedLeft] = useState<boolean>(false);
  const [copiedRight, setCopiedRight] = useState<boolean>(false);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

  // Scroller refs for synchronised scrolling
  const leftScrollRef = useRef<HTMLDivElement>(null);
  const rightScrollRef = useRef<HTMLDivElement>(null);

  const isScrollingLeft = useRef<boolean>(false);
  const isScrollingRight = useRef<boolean>(false);

  // Handle synchronized scroll events
  const handleLeftScroll = () => {
    if (!syncScroll || isScrollingRight.current) return;
    isScrollingLeft.current = true;
    if (leftScrollRef.current && rightScrollRef.current) {
      rightScrollRef.current.scrollTop = leftScrollRef.current.scrollTop;
      rightScrollRef.current.scrollLeft = leftScrollRef.current.scrollLeft;
    }
    setTimeout(() => {
      isScrollingLeft.current = false;
    }, 50);
  };

  const handleRightScroll = () => {
    if (!syncScroll || isScrollingLeft.current) return;
    isScrollingRight.current = true;
    if (leftScrollRef.current && rightScrollRef.current) {
      leftScrollRef.current.scrollTop = rightScrollRef.current.scrollTop;
      leftScrollRef.current.scrollLeft = rightScrollRef.current.scrollLeft;
    }
    setTimeout(() => {
      isScrollingRight.current = false;
    }, 50);
  };

  // Drag and Drop files handlers
  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>, side: 'left' | 'right') => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (side === 'left') setLeftText(text);
        else setRightText(text);
      };
      reader.readAsText(file);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, side: 'left' | 'right') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (side === 'left') setLeftText(text);
        else setRightText(text);
      };
      reader.readAsText(file);
    }
  };

  // Actions
  const handleSwap = () => {
    const temp = leftText;
    setLeftText(rightText);
    setRightText(temp);
  };

  const handleClear = () => {
    setLeftText('');
    setRightText('');
  };

  const handleCopyText = (side: 'left' | 'right') => {
    const text = side === 'left' ? leftText : rightText;
    navigator.clipboard.writeText(text);
    if (side === 'left') {
      setCopiedLeft(true);
      setTimeout(() => setCopiedLeft(false), 2000);
    } else {
      setCopiedRight(true);
      setTimeout(() => setCopiedRight(false), 2000);
    }
  };

  // Detailed LCS line-by-line diff processing
  const comparison = useMemo(() => {
    const leftLines = leftText.split('\n');
    const rightLines = rightText.split('\n');

    const clean = (str: string) => {
      let s = str;
      if (ignoreCase) s = s.toLowerCase();
      if (ignoreSpaces) s = s.replace(/\s+/g, ' ').trim();
      return s;
    };

    const leftClean = leftLines.map(clean);
    const rightClean = rightLines.map(clean);

    const n = leftLines.length;
    const m = rightLines.length;

    // Standard LCS dynamic programming table
    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const isLeftBlank = leftClean[i - 1] === '';
        const isRightBlank = rightClean[j - 1] === '';
        let match = leftClean[i - 1] === rightClean[j - 1];
        if (ignoreBlankLines && isLeftBlank && isRightBlank) {
          match = true;
        }

        if (match) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    // Backtrack to build structural alignments
    const alignedLeft: { type: 'equal' | 'added' | 'removed' | 'modified'; text: string; lineNo?: number }[] = [];
    const alignedRight: { type: 'equal' | 'added' | 'removed' | 'modified'; text: string; lineNo?: number }[] = [];

    let i = n;
    let j = m;

    while (i > 0 || j > 0) {
      if (i > 0 && j > 0) {
        const isLeftBlank = leftClean[i - 1] === '';
        const isRightBlank = rightClean[j - 1] === '';
        let match = leftClean[i - 1] === rightClean[j - 1];
        if (ignoreBlankLines && isLeftBlank && isRightBlank) {
          match = true;
        }

        if (match) {
          alignedLeft.unshift({ type: 'equal', text: leftLines[i - 1], lineNo: i });
          alignedRight.unshift({ type: 'equal', text: rightLines[j - 1], lineNo: j });
          i--;
          j--;
        } else if (dp[i - 1][j] >= dp[i][j - 1]) {
          alignedLeft.unshift({ type: 'removed', text: leftLines[i - 1], lineNo: i });
          alignedRight.unshift({ type: 'removed', text: '', lineNo: undefined });
          i--;
        } else {
          alignedLeft.unshift({ type: 'added', text: '', lineNo: undefined });
          alignedRight.unshift({ type: 'added', text: rightLines[j - 1], lineNo: j });
          j--;
        }
      } else if (i > 0) {
        alignedLeft.unshift({ type: 'removed', text: leftLines[i - 1], lineNo: i });
        alignedRight.unshift({ type: 'removed', text: '', lineNo: undefined });
        i--;
      } else {
        alignedLeft.unshift({ type: 'added', text: '', lineNo: undefined });
        alignedRight.unshift({ type: 'added', text: rightLines[j - 1], lineNo: j });
        j--;
      }
    }

    // Classify sequential additions/removals as modified lines
    for (let k = 0; k < alignedLeft.length; k++) {
      if (alignedLeft[k].type === 'removed' && alignedRight[k].type === 'added') {
        alignedLeft[k].type = 'modified';
        alignedRight[k].type = 'modified';
      }
    }

    // Statistics compilation
    let additions = 0;
    let removals = 0;
    let modifications = 0;
    let equalLines = 0;

    for (let k = 0; k < alignedLeft.length; k++) {
      const leftType = alignedLeft[k].type;
      const rightType = alignedRight[k].type;

      if (leftType === 'equal') equalLines++;
      else if (leftType === 'modified') modifications++;
      else if (leftType === 'removed' && rightType === 'removed') removals++;
      else if (leftType === 'added' && rightType === 'added') additions++;
    }

    const totalAligned = alignedLeft.length;
    const similarityPercentage = totalAligned > 0 ? Math.round((equalLines / totalAligned) * 100) : 100;

    return {
      alignedLeft,
      alignedRight,
      stats: {
        additions,
        removals,
        modifications,
        equalLines,
        similarityPercentage
      }
    };
  }, [leftText, rightText, ignoreCase, ignoreSpaces, ignoreBlankLines]);

  // Export comparison text report
  const handleCopyReport = () => {
    const { stats } = comparison;
    const report = `Utilix Secure Text Compare Report
--------------------------------------
Similarity Score: ${stats.similarityPercentage}% Match
Lines Added: ${stats.additions}
Lines Removed: ${stats.removals}
Lines Modified: ${stats.modifications}
Identical Lines: ${stats.equalLines}
--------------------------------------
Calculated 100% securely offline with Utilix.`;

    navigator.clipboard.writeText(report);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  // Professional PDF report download using jsPDF (100% offline & client-side)
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const { stats, alignedLeft, alignedRight } = comparison;

    // Header Background Accent Shape
    doc.setFillColor(37, 99, 235); // Blue-600
    doc.rect(0, 0, 210, 35, 'F');

    // Title Block
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('UTILIX TEXT COMPARISON REPORT', 15, 22);

    // Document Metadata
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Timestamp: ${new Date().toLocaleString()} | Security Status: 100% Client-Side Sandbox`, 15, 29);

    // Section 1: Statistics
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Comparison Diagnostics Summary', 15, 50);

    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.setLineWidth(0.5);
    doc.line(15, 53, 195, 53);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Document Match Score (Similarity):`, 15, 62);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 99, 235);
    doc.text(`${stats.similarityPercentage}% Match`, 80, 62);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.text(`Lines Unaltered:`, 15, 70);
    doc.setFont('helvetica', 'bold');
    doc.text(`${stats.equalLines} Lines`, 80, 70);

    doc.setFont('helvetica', 'normal');
    doc.text(`Lines Appended:`, 15, 78);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 185, 129); // emerald
    doc.text(`${stats.additions} Appended`, 80, 78);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.text(`Lines Purged:`, 15, 86);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(239, 68, 68); // red
    doc.text(`${stats.removals} Purged`, 80, 86);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.text(`Lines Modified/Revised:`, 15, 94);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(245, 158, 11); // amber
    doc.text(`${stats.modifications} Revised`, 80, 94);

    // Section 2: Quick Highlights View
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Abridged Difference Log (First 15 Lines)', 15, 110);
    doc.line(15, 113, 195, 113);

    // Draw Table Header
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(15, 119, 180, 8, 'F');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Status', 18, 124);
    doc.text('Left (Original) Text', 55, 124);
    doc.text('Right (Modified) Text', 125, 124);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    let currY = 133;
    const maxLinesToShow = Math.min(alignedLeft.length, 15);

    for (let k = 0; k < maxLinesToShow; k++) {
      const leftLine = alignedLeft[k];
      const rightLine = alignedRight[k];

      let typeLabel = 'Identical';
      if (leftLine.type === 'removed') typeLabel = 'Removed';
      else if (rightLine.type === 'added') typeLabel = 'Added';
      else if (leftLine.type === 'modified') typeLabel = 'Modified';

      // Trim lines to fit neatly in PDF table columns
      const leftTextTrim = leftLine.text.length > 35 ? leftLine.text.substring(0, 32) + '...' : leftLine.text;
      const rightTextTrim = rightLine.text.length > 35 ? rightLine.text.substring(0, 32) + '...' : rightLine.text;

      doc.text(typeLabel, 18, currY);
      doc.text(leftTextTrim || '-', 55, currY);
      doc.text(rightTextTrim || '-', 125, currY);

      currY += 7;
    }

    if (alignedLeft.length > 15) {
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      doc.text(`* Log truncated. ${alignedLeft.length - 15} additional lines of alignment are processed in the app's scrollbars.`, 15, currY + 4);
    }

    // Footnotes disclaimer
    doc.setTextColor(148, 163, 184); // slate-400
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Disclaimer: Comparison matches are processed mathematically line-by-line using LCS structures. No semantic interpretation is inferred.', 15, 285);

    doc.save(`utilix-text-compare-report.pdf`);
  };

  return (
    <div className="w-full flex flex-col gap-10 animate-fade-in print:p-0 print:bg-white print:text-black" id="text-compare-workspace">
      
      {/* Configuration & Options Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 shadow-xs flex flex-wrap gap-6 items-center justify-between print:hidden">
        
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
            <Sliders size={18} />
          </div>
          <div>
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
              Comparison Engines
            </h3>
            <p className="font-sans text-[11px] text-slate-400">
              Customize character normalizations and processing guidelines.
            </p>
          </div>
        </div>

        {/* Options Toggles Row */}
        <div className="flex flex-wrap items-center gap-4">
          
          <button
            onClick={() => setIgnoreCase(!ignoreCase)}
            className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              ignoreCase
                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200/60 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Settings size={12} />
            <span>Ignore Case</span>
          </button>

          <button
            onClick={() => setIgnoreSpaces(!ignoreSpaces)}
            className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              ignoreSpaces
                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200/60 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Settings size={12} />
            <span>Ignore Extra Spaces</span>
          </button>

          <button
            onClick={() => setIgnoreBlankLines(!ignoreBlankLines)}
            className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              ignoreBlankLines
                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200/60 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Settings size={12} />
            <span>Ignore Blank Lines</span>
          </button>

          <button
            onClick={() => setSyncScroll(!syncScroll)}
            className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
              syncScroll
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200/60 dark:border-slate-800 text-slate-400 hover:text-slate-600'
            }`}
            title="Lock scrollbar offsets side-by-side"
          >
            <RefreshCw size={12} />
            <span>Sync Scroll</span>
          </button>

        </div>

      </div>

      {/* Editor Workspaces: Side-by-Side (Left vs. Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:hidden">
        
        {/* Left Editor */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleFileDrop(e, 'left')}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 flex flex-col gap-4 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-4 bg-red-500 rounded-full" />
              <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                Left Text (Original)
              </h4>
            </div>
            
            {/* Toolbar Buttons */}
            <div className="flex items-center gap-1.5">
              <label htmlFor="file-upload-left" className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-500 border border-slate-200/40 dark:border-slate-800/60 cursor-pointer flex items-center justify-center transition-all" title="Upload original TXT file">
                <Upload size={13} />
                <input
                  id="file-upload-left"
                  type="file"
                  accept=".txt"
                  onChange={(e) => handleFileUpload(e, 'left')}
                  className="hidden"
                />
              </label>
              <button
                onClick={() => handleCopyText('left')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-500 border border-slate-200/40 dark:border-slate-800/60 cursor-pointer flex items-center justify-center transition-all"
                title="Copy left text"
              >
                {copiedLeft ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              </button>
            </div>
          </div>

          <textarea
            value={leftText}
            onChange={(e) => setLeftText(e.target.value)}
            placeholder="Type, paste, or drop your original text here..."
            className="w-full h-64 px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-mono placeholder-slate-400 focus:outline-none focus:border-blue-500/80 resize-y focus:bg-white dark:focus:bg-slate-900 transition-all leading-relaxed"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>Lines: {leftText.split('\n').length}</span>
            <span>Words: {leftText.trim() === '' ? 0 : leftText.trim().split(/\s+/).length}</span>
            <span>Chars: {leftText.length}</span>
          </div>
        </div>

        {/* Right Editor */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleFileDrop(e, 'right')}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 flex flex-col gap-4 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-4 bg-emerald-500 rounded-full" />
              <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                Right Text (Modified)
              </h4>
            </div>

            {/* Toolbar Buttons */}
            <div className="flex items-center gap-1.5">
              <label htmlFor="file-upload-right" className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-500 border border-slate-200/40 dark:border-slate-800/60 cursor-pointer flex items-center justify-center transition-all" title="Upload modified TXT file">
                <Upload size={13} />
                <input
                  id="file-upload-right"
                  type="file"
                  accept=".txt"
                  onChange={(e) => handleFileUpload(e, 'right')}
                  className="hidden"
                />
              </label>
              <button
                onClick={() => handleCopyText('right')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-500 border border-slate-200/40 dark:border-slate-800/60 cursor-pointer flex items-center justify-center transition-all"
                title="Copy right text"
              >
                {copiedRight ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              </button>
            </div>
          </div>

          <textarea
            value={rightText}
            onChange={(e) => setRightText(e.target.value)}
            placeholder="Type, paste, or drop your modified text here to map differences..."
            className="w-full h-64 px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-mono placeholder-slate-400 focus:outline-none focus:border-blue-500/80 resize-y focus:bg-white dark:focus:bg-slate-900 transition-all leading-relaxed"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>Lines: {rightText.split('\n').length}</span>
            <span>Words: {rightText.trim() === '' ? 0 : rightText.trim().split(/\s+/).length}</span>
            <span>Chars: {rightText.length}</span>
          </div>
        </div>

      </div>

      {/* Control Actions Panel (Swap, Clear, etc) */}
      <div className="flex flex-wrap gap-4 items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-5 print:hidden">
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleSwap}
            className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer"
            title="Swap editors texts"
          >
            <RefreshCw size={13} />
            <span>Swap Editors</span>
          </button>
          <button
            onClick={handleClear}
            className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-red-50 hover:text-red-600 dark:bg-slate-900 dark:hover:bg-red-950/25 border border-slate-200/60 dark:border-slate-800 text-slate-500 text-xs font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer"
            title="Clear both editors"
          >
            <Trash2 size={13} />
            <span>Clear All</span>
          </button>
        </div>

        {/* View Layout Tabs Toggle (Split or Unified Diff) */}
        <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40 font-sans text-xs">
          <button
            onClick={() => setViewTab('split')}
            className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
              viewTab === 'split' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Columns size={12} />
            <span>Split Diff View</span>
          </button>
          <button
            onClick={() => setViewTab('unified')}
            className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
              viewTab === 'unified' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <List size={12} />
            <span>Unified Diff View</span>
          </button>
        </div>

      </div>

      {/* Difference Summary Statistics Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 shadow-xs flex flex-col gap-6">
        
        <div className="flex flex-wrap justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Eye size={16} className="text-blue-500" />
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
              Comparison Insights & Metrics
            </h3>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={handleCopyReport}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
            >
              {copiedReport ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
              <span>{copiedReport ? 'Copied Summary' : 'Copy Metrics Summary'}</span>
            </button>
            <button
              onClick={handleDownloadPDF}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-blue-500/10"
            >
              <Download size={12} />
              <span>Download PDF Analysis Report</span>
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          
          {/* Similarity score */}
          <div className="flex flex-col gap-1 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
            <span className="text-[9px] font-black uppercase text-slate-400 font-mono tracking-wider">
              Document Similarity
            </span>
            <span className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono">
              {comparison.stats.similarityPercentage}%
            </span>
          </div>

          <div className="flex flex-col gap-1 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
            <span className="text-[9px] font-black uppercase text-slate-400 font-mono tracking-wider">
              Lines Added
            </span>
            <span className="text-2xl font-black text-emerald-500 font-mono">
              +{comparison.stats.additions}
            </span>
          </div>

          <div className="flex flex-col gap-1 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
            <span className="text-[9px] font-black uppercase text-slate-400 font-mono tracking-wider">
              Lines Removed
            </span>
            <span className="text-2xl font-black text-red-500 font-mono">
              -{comparison.stats.removals}
            </span>
          </div>

          <div className="flex flex-col gap-1 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
            <span className="text-[9px] font-black uppercase text-slate-400 font-mono tracking-wider">
              Lines Modified
            </span>
            <span className="text-2xl font-black text-amber-500 font-mono">
              {comparison.stats.modifications}
            </span>
          </div>

          <div className="flex flex-col gap-1 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
            <span className="text-[9px] font-black uppercase text-slate-400 font-mono tracking-wider">
              Unaltered Lines
            </span>
            <span className="text-2xl font-black text-slate-700 dark:text-slate-300 font-mono">
              {comparison.stats.equalLines}
            </span>
          </div>

        </div>

      </div>

      {/* Diff Render View Screen */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 shadow-xs overflow-hidden">
        
        {viewTab === 'split' ? (
          /* SPLIT DIFF VIEW PANEL with synced scrollbars */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Left Aligned Text Container */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-black uppercase text-slate-400 font-mono tracking-wider border-b border-slate-100 dark:border-slate-850 pb-2">
                Original Timeline (Before)
              </span>
              
              <div
                ref={leftScrollRef}
                onScroll={handleLeftScroll}
                className="max-h-96 overflow-auto bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 flex flex-col font-mono text-xs select-text leading-relaxed border border-slate-100 dark:border-slate-850"
              >
                {comparison.alignedLeft.map((line, idx) => {
                  let lineClass = 'text-slate-700 dark:text-slate-300';
                  let prefix = ' ';
                  
                  if (line.type === 'removed') {
                    lineClass = 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 border-l-2 border-red-500 pl-1 font-semibold';
                    prefix = '-';
                  } else if (line.type === 'modified') {
                    lineClass = 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-l-2 border-amber-500 pl-1 font-semibold';
                    prefix = '≠';
                  } else if (line.type === 'added') {
                    // Empty placeholder line on left for split alignment
                    return (
                      <div key={`left-empty-${idx}`} className="h-6 bg-slate-100/50 dark:bg-slate-900/40 border-b border-dashed border-slate-200/40 dark:border-slate-800/30" />
                    );
                  }

                  return (
                    <div key={`left-line-${idx}`} className={`h-6 flex items-center gap-3 px-1.5 rounded-sm hover:bg-slate-100/40 dark:hover:bg-slate-900/20 ${lineClass}`}>
                      <span className="w-6 text-[9px] text-slate-400 text-right select-none">{line.lineNo || ''}</span>
                      <span className="text-[10px] text-slate-400 select-none font-bold">{prefix}</span>
                      <span className="truncate">
                        {line.type === 'modified' ? (
                          /* Inline detailed character highlights */
                          diffWords(line.text, comparison.alignedRight[idx].text).map((chunk, cidx) => {
                            if (chunk.type === 'removed') {
                              return <span key={`chunk-rem-${cidx}`} className="bg-red-200/60 dark:bg-red-900/60 text-red-950 dark:text-red-100 px-0.5 rounded font-bold underline decoration-red-600">{chunk.text}</span>;
                            } else if (chunk.type === 'equal') {
                              return <span key={`chunk-eq-${cidx}`}>{chunk.text}</span>;
                            }
                            return null;
                          })
                        ) : (
                          line.text
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Aligned Text Container */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-black uppercase text-slate-400 font-mono tracking-wider border-b border-slate-100 dark:border-slate-850 pb-2">
                Revised Timeline (After)
              </span>

              <div
                ref={rightScrollRef}
                onScroll={handleRightScroll}
                className="max-h-96 overflow-auto bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 flex flex-col font-mono text-xs select-text leading-relaxed border border-slate-100 dark:border-slate-850"
              >
                {comparison.alignedRight.map((line, idx) => {
                  let lineClass = 'text-slate-700 dark:text-slate-300';
                  let prefix = ' ';

                  if (line.type === 'added') {
                    lineClass = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-l-2 border-emerald-500 pl-1 font-semibold';
                    prefix = '+';
                  } else if (line.type === 'modified') {
                    lineClass = 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-l-2 border-amber-500 pl-1 font-semibold';
                    prefix = '≠';
                  } else if (line.type === 'removed') {
                    // Empty placeholder line on right for split alignment
                    return (
                      <div key={`right-empty-${idx}`} className="h-6 bg-slate-100/50 dark:bg-slate-900/40 border-b border-dashed border-slate-200/40 dark:border-slate-800/30" />
                    );
                  }

                  return (
                    <div key={`right-line-${idx}`} className={`h-6 flex items-center gap-3 px-1.5 rounded-sm hover:bg-slate-100/40 dark:hover:bg-slate-900/20 ${lineClass}`}>
                      <span className="w-6 text-[9px] text-slate-400 text-right select-none">{line.lineNo || ''}</span>
                      <span className="text-[10px] text-slate-400 select-none font-bold">{prefix}</span>
                      <span className="truncate">
                        {line.type === 'modified' ? (
                          /* Inline detailed character highlights */
                          diffWords(comparison.alignedLeft[idx].text, line.text).map((chunk, cidx) => {
                            if (chunk.type === 'added') {
                              return <span key={`chunk-add-${cidx}`} className="bg-emerald-200/60 dark:bg-emerald-900/60 text-emerald-950 dark:text-emerald-100 px-0.5 rounded font-bold underline decoration-emerald-600">{chunk.text}</span>;
                            } else if (chunk.type === 'equal') {
                              return <span key={`chunk-eq-${cidx}`}>{chunk.text}</span>;
                            }
                            return null;
                          })
                        ) : (
                          line.text
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        ) : (
          /* UNIFIED GIT-STYLE DIFF VIEW PANEL */
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase text-slate-400 font-mono tracking-wider border-b border-slate-100 dark:border-slate-850 pb-2">
              Consolidated Line Log
            </span>

            <div className="max-h-96 overflow-auto bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 flex flex-col font-mono text-xs select-text leading-relaxed border border-slate-100 dark:border-slate-850">
              {comparison.alignedLeft.map((leftLine, idx) => {
                const rightLine = comparison.alignedRight[idx];

                if (leftLine.type === 'removed') {
                  return (
                    <div key={`uni-rem-${idx}`} className="py-0.5 px-3 bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 flex items-center gap-4">
                      <span className="w-8 text-[9px] text-red-400 text-right select-none">-{leftLine.lineNo}</span>
                      <span className="font-bold select-none">-</span>
                      <span>{leftLine.text}</span>
                    </div>
                  );
                } else if (rightLine.type === 'added') {
                  return (
                    <div key={`uni-add-${idx}`} className="py-0.5 px-3 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 flex items-center gap-4">
                      <span className="w-8 text-[9px] text-emerald-400 text-right select-none">+{rightLine.lineNo}</span>
                      <span className="font-bold select-none">+</span>
                      <span>{rightLine.text}</span>
                    </div>
                  );
                } else if (leftLine.type === 'modified') {
                  return (
                    <React.Fragment key={`uni-mod-${idx}`}>
                      <div className="py-0.5 px-3 bg-red-50/70 text-red-700 dark:bg-red-950/15 dark:text-red-400/90 flex items-center gap-4 border-l-2 border-red-400">
                        <span className="w-8 text-[9px] text-red-400 text-right select-none">-{leftLine.lineNo}</span>
                        <span className="font-bold select-none">-</span>
                        <span>{leftLine.text}</span>
                      </div>
                      <div className="py-0.5 px-3 bg-emerald-50/70 text-emerald-700 dark:bg-emerald-950/15 dark:text-emerald-400/90 flex items-center gap-4 border-l-2 border-emerald-400">
                        <span className="w-8 text-[9px] text-emerald-400 text-right select-none">+{rightLine.lineNo}</span>
                        <span className="font-bold select-none">+</span>
                        <span>{rightLine.text}</span>
                      </div>
                    </React.Fragment>
                  );
                } else {
                  return (
                    <div key={`uni-eq-${idx}`} className="py-0.5 px-3 text-slate-700 dark:text-slate-300 flex items-center gap-4">
                      <span className="w-8 text-[9px] text-slate-400 text-right select-none">{leftLine.lineNo}</span>
                      <span className="font-bold select-none"> </span>
                      <span>{leftLine.text}</span>
                    </div>
                  );
                }
              })}
            </div>
          </div>
        )}

      </div>

      {/* Structured Educational Article / Practical Guide */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8" aria-labelledby="diff-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
          <h2 id="diff-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <BookOpen className="text-blue-500" />
            The Comprehensive Guide to Text Comparison & Document Review
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            In modern content review and software workflows, identifying minute variances between document copies is vital. Using automated line-by-line diff utilities ensures that edits are isolated instantly without tedious manual proofreading.
          </p>
        </div>

        {/* 3-column analysis grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 px-2 py-0.5 rounded self-start">
              Programming/Coding
            </span>
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
              Code Versioning Analysis
            </h4>
            <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
              Software engineers rely on text comparison algorithms to inspect changes across configuration scripts or code modules before committing. This identifies bug leaks and verifies syntax structure consistency.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 px-2 py-0.5 rounded self-start">
              Copywriting & Review
            </span>
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
              Professional Proofreading
            </h4>
            <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
              Writers, editors, and legal teams use diff tools to match contract versions or article drafts. Highlighting revised modifiers, omissions, or punctuation edits ensures compliance with legal regulations.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 px-2 py-0.5 rounded self-start">
              Quality Assurance
            </span>
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
              Data Configuration Logs
            </h4>
            <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
              System administrators compare backup JSON databases or server logs to pinpoint failing parameters. Spotting missing nodes or structural value adjustments saves hours of system debugging.
            </p>
          </div>

        </div>

        {/* Practical tips panel */}
        <div className="bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-850 rounded-[1.75rem] p-6 md:p-8 flex flex-col gap-5">
          <h4 className="font-sans font-black text-slate-900 dark:text-white text-sm uppercase tracking-wider">
            Practical Comparison Best Practices
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div className="flex flex-col gap-2">
              <h5 className="font-sans font-bold text-slate-800 dark:text-white text-xs">
                Case-Insensitivity & Whitespace Rules
              </h5>
              <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
                When comparing text files across systems (e.g. Windows vs. Unix), hidden line-ending bytes (\r\n vs. \n) or casing adjustments can trigger false differences. Enabling Case-Insensitivity or Ignore Extra Spaces prevents secondary noise from polluting reports.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h5 className="font-sans font-bold text-slate-800 dark:text-white text-xs">
                Security-First Client-Side Workflows
              </h5>
              <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
                Many online utility directories require uploading raw text drafts to their central servers, exposing private emails, password blocks, or trade secrets to leaks. Utilix prevents this by processing all comparisons within your browser’s local sandbox.
              </p>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
};

export default TextCompare;
