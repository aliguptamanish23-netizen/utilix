/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  Download, 
  Copy, 
  Trash2, 
  Clipboard, 
  AlertTriangle, 
  Check, 
  CheckCircle, 
  FileText, 
  Code,
  Info,
  Play,
  RotateCcw
} from 'lucide-react';

interface JSONFormatterProps {
  tool: any;
}

export const JSONFormatter: React.FC<JSONFormatterProps> = ({ tool }) => {
  const [inputText, setInputText] = useState<string>(() => {
    // Elegant default JSON template
    return JSON.stringify({
      appName: "Utilix",
      version: "1.0.0",
      description: "Secure, local, browser-based utilities",
      features: [
        "Beautifier",
        "Validator",
        "Minifier",
        "Offline-First"
      ],
      stats: {
        totalTools: 12,
        active: true,
        serversNeeded: 0
      }
    }, null, 2);
  });

  const [outputText, setOutputText] = useState<string>('');
  const [indentSize, setIndentSize] = useState<string>('2');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [errorDetails, setErrorDetails] = useState<{
    message: string;
    line?: number;
    column?: number;
    position?: number;
  } | null>(null);

  const [copiedInput, setCopiedInput] = useState<boolean>(false);
  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);

  // Sync scroll refs
  const inputTextAreaRef = useRef<HTMLTextAreaElement>(null);
  const inputGutterRef = useRef<HTMLDivElement>(null);
  const outputTextAreaRef = useRef<HTMLTextAreaElement>(null);
  const outputGutterRef = useRef<HTMLDivElement>(null);

  // Sync scroll handlers
  const handleInputScroll = () => {
    if (inputTextAreaRef.current && inputGutterRef.current) {
      inputGutterRef.current.scrollTop = inputTextAreaRef.current.scrollTop;
    }
  };

  const handleOutputScroll = () => {
    if (outputTextAreaRef.current && outputGutterRef.current) {
      outputGutterRef.current.scrollTop = outputTextAreaRef.current.scrollTop;
    }
  };

  // Helper to parse JSON and capture cross-browser error details
  const analyzeJSON = (jsonStr: string) => {
    const trimmed = jsonStr.trim();
    if (!trimmed) {
      setIsValid(null);
      setErrorDetails(null);
      return false;
    }

    try {
      const parsed = JSON.parse(trimmed);
      setIsValid(true);
      setErrorDetails(null);
      return parsed;
    } catch (err: any) {
      setIsValid(false);
      const details = getJsonErrorDetails(trimmed, err);
      setErrorDetails(details);
      return false;
    }
  };

  const getJsonErrorDetails = (jsonStr: string, err: Error) => {
    let message = err.message;
    let line: number | undefined;
    let column: number | undefined;
    let position: number | undefined;

    // Chrome/V8 patterns: "Unexpected token } in JSON at position 123"
    const posMatch = message.match(/at position (\d+)/i);
    if (posMatch) {
      position = parseInt(posMatch[1], 10);
    } else {
      // Gecko/WebKit patterns: "line 4 column 5"
      const lineColMatch = message.match(/line (\d+)\s+column\s+(\d+)/i);
      if (lineColMatch) {
        line = parseInt(lineColMatch[1], 10);
        column = parseInt(lineColMatch[2], 10);
      } else {
        const lineMatch = message.match(/at line (\d+)/i);
        if (lineMatch) {
          line = parseInt(lineMatch[1], 10);
        }
      }
    }

    // Compute line & column from absolute index if needed
    if (position !== undefined && position >= 0 && position <= jsonStr.length) {
      const linesUpTo = jsonStr.substring(0, position).split('\n');
      line = linesUpTo.length;
      column = linesUpTo[linesUpTo.length - 1].length + 1;
    }

    // Clean up browser-specific noise from error message
    message = message
      .replace(/JSON.parse:\s*/gi, '')
      .replace(/at position \d+/gi, '')
      .replace(/line \d+ column \d+/gi, '')
      .trim();

    return { message, line, column, position };
  };

  // Trigger format
  const handleBeautify = () => {
    const parsed = analyzeJSON(inputText);
    if (parsed !== false) {
      const spacer = indentSize === 'tab' ? '\t' : ' '.repeat(Number(indentSize));
      const formatted = JSON.stringify(parsed, null, spacer);
      setOutputText(formatted);
    } else {
      setOutputText('');
    }
  };

  // Trigger minify
  const handleMinify = () => {
    const parsed = analyzeJSON(inputText);
    if (parsed !== false) {
      const minified = JSON.stringify(parsed);
      setOutputText(minified);
    } else {
      setOutputText('');
    }
  };

  // On mount or input change, run validation
  useEffect(() => {
    analyzeJSON(inputText);
  }, [inputText]);

  // Handle Tab key injection inside textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const spaces = indentSize === 'tab' ? '\t' : ' '.repeat(Number(indentSize));
      const newText = inputText.substring(0, start) + spaces + inputText.substring(end);

      setInputText(newText);

      // Force caret update after render finishes
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + spaces.length;
      }, 0);
    }
  };

  // Upload file handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      readAndSetFile(file);
    }
  };

  const readAndSetFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setInputText(text);
    };
    reader.readAsText(file);
  };

  // Drag & drop handlers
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
      readAndSetFile(e.dataTransfer.files[0]);
    }
  };

  // Copy helper
  const handleCopyText = (text: string, isInput: boolean) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (isInput) {
      setCopiedInput(true);
      setTimeout(() => setCopiedInput(false), 2000);
    } else {
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 2000);
    }
  };

  // Paste helper
  const handlePasteInput = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
      }
    } catch (err) {
      console.error('Failed to read clipboard', err);
    }
  };

  // Download output
  const handleDownloadOutput = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'formatted-json.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Clear input / output
  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setIsValid(null);
    setErrorDetails(null);
  };

  // Reset tool
  const handleReset = () => {
    setInputText(JSON.stringify({
      appName: "Utilix",
      version: "1.0.0",
      description: "Secure, local, browser-based utilities"
    }, null, 2));
    setOutputText('');
    setIsValid(null);
    setErrorDetails(null);
  };

  // Calculate stats for output
  const outputStats = (() => {
    if (!outputText) return null;
    const sizeBytes = new Blob([outputText]).size;
    const sizeStr = sizeBytes > 1024 
      ? `${(sizeBytes / 1024).toFixed(2)} KB` 
      : `${sizeBytes} B`;
    const lines = outputText.split('\n').length;
    const chars = outputText.length;
    return { sizeStr, lines, chars };
  })();

  const inputLines = inputText.split('\n');
  const inputLineCount = Math.max(1, inputLines.length);

  const outputLines = outputText.split('\n');
  const outputLineCount = Math.max(1, outputLines.length);

  return (
    <div className="w-full flex flex-col gap-8" id="json-formatter-workspace">
      {/* Workspace Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Input Panel */}
        <div 
          className={`bg-white dark:bg-slate-900 border ${
            dragActive ? 'border-blue-500 dark:border-blue-400 bg-blue-50/10' : 'border-slate-200/80 dark:border-slate-800/80'
          } rounded-3xl p-6 shadow-xs flex flex-col gap-4 relative transition-colors duration-150`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
        >
          {/* Header Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <span className="w-1.5 h-5 bg-blue-600 dark:bg-blue-500 rounded-full" />
              Raw JSON Input
            </h3>
            
            <div className="flex items-center gap-2">
              {/* Load File Button */}
              <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all cursor-pointer">
                <Upload size={13} className="text-slate-400" />
                <span>Upload File</span>
                <input 
                  type="file" 
                  accept=".json,.txt" 
                  className="hidden" 
                  onChange={handleFileUpload} 
                />
              </label>

              {/* Paste Button */}
              <button
                onClick={handlePasteInput}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
                title="Paste from clipboard"
              >
                <Clipboard size={13} className="text-slate-400" />
                <span>Paste</span>
              </button>

              {/* Clear Input */}
              {inputText && (
                <button
                  onClick={handleClear}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50/80 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition-all cursor-pointer"
                  title="Clear input"
                >
                  <Trash2 size={13} />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Editor Area */}
          <div className="relative flex rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden h-[360px] md:h-[450px]">
            {/* Gutter Line Numbers */}
            <div 
              ref={inputGutterRef}
              className="w-12 border-r border-slate-800 bg-slate-950/40 select-none py-3 overflow-hidden text-right pr-3 font-mono text-xs text-slate-600 dark:text-slate-600 leading-[20px] transition-colors"
            >
              {Array.from({ length: inputLineCount }, (_, i) => {
                const lineNum = i + 1;
                const isErrorLine = errorDetails?.line === lineNum;
                return (
                  <div 
                    key={lineNum} 
                    className={`h-[20px] pr-0.5 rounded-xs transition-colors ${
                      isErrorLine 
                        ? 'bg-red-500/20 text-red-400 font-extrabold shadow-inner' 
                        : ''
                    }`}
                  >
                    {lineNum}
                  </div>
                );
              })}
            </div>

            {/* Custom Input Editor */}
            <textarea
              ref={inputTextAreaRef}
              onScroll={handleInputScroll}
              onKeyDown={handleKeyDown}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder='Paste your JSON content here...
Example:
{
  "name": "Utilix",
  "secure": true
}'
              className="flex-1 px-4 py-3 bg-transparent text-emerald-400 dark:text-emerald-300 font-mono text-xs md:text-sm focus:outline-none resize-none overflow-y-auto leading-[20px]"
              spellCheck="false"
              aria-label="Raw JSON Input Textarea"
            />
          </div>

          {/* Form Controls / Indentation size selection */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-1">
            <div className="flex items-center gap-3">
              <span className="font-sans text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Indentation:
              </span>
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl gap-1">
                {['2', '4', 'tab'].map((size) => (
                  <button
                    key={size}
                    onClick={() => setIndentSize(size)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold font-sans transition-all cursor-pointer ${
                      indentSize === size
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                    }`}
                  >
                    {size === 'tab' ? 'Tab' : `${size} Spaces`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={handleMinify}
                disabled={!inputText.trim()}
                className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold font-sans transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Code size={14} />
                Minify JSON
              </button>

              <button
                onClick={handleBeautify}
                disabled={!inputText.trim()}
                className="flex-1 sm:flex-none py-2.5 px-5 rounded-xl bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 text-xs font-bold font-sans tracking-wide transition-all shadow-md shadow-blue-500/10 disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Play size={14} className="fill-current" />
                Beautify & Format
              </button>
            </div>
          </div>
        </div>

        {/* Output Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 shadow-xs flex flex-col gap-4">
          
          {/* Output Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <span className="w-1.5 h-5 bg-emerald-500 rounded-full animate-pulse" />
              Processed Output
            </h3>

            <div className="flex items-center gap-2">
              {/* Copy Output Button */}
              {outputText && (
                <button
                  onClick={() => handleCopyText(outputText, false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all cursor-pointer focus:outline-none"
                  aria-label="Copy Processed Output"
                >
                  {copiedOutput ? (
                    <>
                      <Check size={13} className="text-green-500" />
                      <span className="text-green-600 dark:text-green-400 font-extrabold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} className="text-slate-400" />
                      <span>Copy Output</span>
                    </>
                  )}
                </button>
              )}

              {/* Download Output Button */}
              {outputText && (
                <button
                  onClick={handleDownloadOutput}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50/50 dark:bg-emerald-950/15 border border-emerald-100 dark:border-emerald-900/30 hover:bg-emerald-100/60 dark:hover:bg-emerald-950/35 text-emerald-600 dark:text-emerald-400 transition-all cursor-pointer focus:outline-none"
                  aria-label="Download Processed Output"
                >
                  <Download size={13} />
                  <span>Download</span>
                </button>
              )}
            </div>
          </div>

          {/* Error & Validation Banner */}
          <div>
            {isValid === null ? (
              <div className="flex items-center gap-2.5 px-4 py-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/60 text-slate-500 dark:text-slate-400 font-sans text-xs md:text-sm font-medium">
                <Info size={16} className="text-slate-400 shrink-0" />
                <span>Enter valid JSON on the left and select format or minify option.</span>
              </div>
            ) : isValid ? (
              <div className="flex items-center justify-between flex-wrap gap-2 px-4 py-3 bg-green-50 dark:bg-green-950/20 rounded-2xl border border-green-100 dark:border-green-950/30 text-green-700 dark:text-green-400 font-sans text-xs md:text-sm font-bold">
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500 shrink-0" />
                  <span>✓ Valid JSON Syntax</span>
                </div>
                {/* Embedded Stats */}
                {outputStats && (
                  <div className="flex gap-4 text-[10px] uppercase tracking-wide font-mono text-slate-400 dark:text-slate-500">
                    <span>Size: <b className="text-green-600 dark:text-green-400 font-bold">{outputStats.sizeStr}</b></span>
                    <span>Lines: <b className="text-green-600 dark:text-green-400 font-bold">{outputStats.lines}</b></span>
                    <span>Chars: <b className="text-green-600 dark:text-green-400 font-bold">{outputStats.chars}</b></span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2 px-4 py-3 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-100 dark:border-red-950/30 text-red-700 dark:text-red-400 font-sans text-xs md:text-sm">
                <div className="flex items-start gap-2 font-bold">
                  <AlertTriangle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  <span>Syntax Error: {errorDetails?.message}</span>
                </div>
                {errorDetails?.line && (
                  <span className="text-[11px] font-mono text-red-500/80 dark:text-red-400/80 pl-6">
                    Error localized at <b className="font-extrabold text-red-600 dark:text-red-300">Line {errorDetails.line}</b>, <b className="font-extrabold text-red-600 dark:text-red-300">Column {errorDetails.column}</b>.
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Read-Only Output Editor Area */}
          <div className="relative flex rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden h-[360px] md:h-[450px]">
            {/* Gutter Line Numbers */}
            <div 
              ref={outputGutterRef}
              className="w-12 border-r border-slate-800 bg-slate-950/40 select-none py-3 overflow-hidden text-right pr-3 font-mono text-xs text-slate-600 dark:text-slate-600 leading-[20px] transition-colors"
            >
              {Array.from({ length: outputLineCount }, (_, i) => {
                const lineNum = i + 1;
                return (
                  <div key={lineNum} className="h-[20px] transition-colors">
                    {lineNum}
                  </div>
                );
              })}
            </div>

            {/* Read-Only Textarea */}
            <textarea
              ref={outputTextAreaRef}
              onScroll={handleOutputScroll}
              readOnly
              value={outputText}
              placeholder='Your formatted JSON output will appear here...'
              className="flex-1 px-4 py-3 bg-transparent text-slate-300 dark:text-slate-300 font-mono text-xs md:text-sm focus:outline-none resize-none overflow-y-auto leading-[20px]"
              spellCheck="false"
              aria-label="Processed JSON Output Textarea"
            />
          </div>
        </div>

      </div>
    </div>
  );
};

export default JSONFormatter;
