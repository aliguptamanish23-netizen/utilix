/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Code,
  Download,
  Copy,
  Trash2,
  FileText,
  Upload,
  Clipboard,
  Check,
  AlertCircle,
  HelpCircle,
  ArrowLeftRight,
  Sparkles,
  Info,
  BookOpen,
  CornerDownRight,
  Sparkle
} from 'lucide-react';

interface Base64CodecProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

// Robust UTF-8 safe encoding
function utf8ToBase64(str: string): string {
  if (!str) return '';
  try {
    const bytes = new TextEncoder().encode(str);
    const binString = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
    return btoa(binString);
  } catch (e) {
    return btoa(unescape(encodeURIComponent(str))); // fallback
  }
}

// Robust UTF-8 safe decoding
function base64ToUtf8(base64: string): string {
  if (!base64) return '';
  // Clean whitespaces, newlines, and padding issues
  const cleaned = base64.replace(/\s+/g, '');
  try {
    const binString = atob(cleaned);
    const bytes = Uint8Array.from(binString, (m) => m.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch (e) {
    // Standard base64 decoding fallback if textdecoder fails
    return decodeURIComponent(escape(atob(cleaned)));
  }
}

// Helper to check if a string is likely base64
function detectBase64(str: string): boolean {
  const cleaned = str.replace(/\s+/g, '');
  if (cleaned.length === 0) return false;
  
  // Basic alphabet validation
  const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
  if (!base64Regex.test(cleaned)) return false;
  
  // Base64 lengths are always multiples of 4
  if (cleaned.length % 4 !== 0) return false;

  try {
    const decoded = atob(cleaned);
    if (decoded.length === 0) return false;
    
    // Scan for highly unprintable characters to avoid false positives (like binary files)
    let printable = 0;
    for (let i = 0; i < decoded.length; i++) {
      const code = decoded.charCodeAt(i);
      // Allow common printable ASCII, space, tabs, carriage returns, and standard characters
      if ((code >= 32 && code <= 126) || code === 10 || code === 13 || code === 9) {
        printable++;
      }
    }
    // If more than 85% of decoded characters are printable, it is highly likely text-based base64
    return (printable / decoded.length) > 0.85;
  } catch (e) {
    return false;
  }
}

export const Base64Codec: React.FC<Base64CodecProps> = ({ tool, onSelectTool }) => {
  const [inputText, setInputText] = useState<string>('Hello, Utilix! Secure client-side computing at its finest. 🚀');
  const [outputText, setOutputText] = useState<string>('');
  const [mode, setMode] = useState<'auto' | 'encode' | 'decode'>('auto');
  const [detectedMode, setDetectedMode] = useState<'encode' | 'decode'>('encode');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Perform live conversion
  useEffect(() => {
    setError(null);
    if (!inputText) {
      setOutputText('');
      return;
    }

    try {
      if (mode === 'encode') {
        setDetectedMode('encode');
        const encoded = utf8ToBase64(inputText);
        setOutputText(encoded);
      } else if (mode === 'decode') {
        setDetectedMode('decode');
        const decoded = base64ToUtf8(inputText);
        setOutputText(decoded);
      } else {
        // Auto Detect Mode
        const isBase64 = detectBase64(inputText);
        if (isBase64) {
          setDetectedMode('decode');
          const decoded = base64ToUtf8(inputText);
          setOutputText(decoded);
        } else {
          setDetectedMode('encode');
          const encoded = utf8ToBase64(inputText);
          setOutputText(encoded);
        }
      }
    } catch (err: any) {
      setError(
        mode === 'decode'
          ? 'Failed to decode: The input is not a valid Base64 encoded string. Please check the padding or characters.'
          : `Conversion Error: ${err.message || 'Check your character inputs.'}`
      );
      setOutputText('');
    }
  }, [inputText, mode]);

  // Actions
  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setError(null);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
      }
    } catch (err) {
      // If clipboard permission is blocked, show custom hint
      setError('Could not access clipboard automatically. Please paste manually using Ctrl+V (or Cmd+V).');
    }
  };

  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const prefix = detectedMode === 'encode' ? 'encoded' : 'decoded';
    link.download = `utilix-base64-${prefix}-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === 'string') {
        setInputText(text);
      }
    };
    reader.onerror = () => {
      setError('Failed to read the file. Please check if the file format is standard plain text.');
    };
    reader.readAsText(file);
  };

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
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full flex flex-col gap-10" id="base64-codec-workspace">
      
      {/* Workspace Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Input Pane (5 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 flex flex-col gap-5 h-full relative">
            
            {/* Input Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500">
                  <Code size={16} />
                </div>
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                  Input Source Text
                </h3>
              </div>
              
              {/* Mode Toggles */}
              <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl self-start sm:self-center border border-slate-200/40 dark:border-slate-800/30">
                <button
                  onClick={() => setMode('auto')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === 'auto'
                      ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  Auto
                </button>
                <button
                  onClick={() => setMode('encode')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === 'encode'
                      ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  Encode
                </button>
                <button
                  onClick={() => setMode('decode')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === 'decode'
                      ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  Decode
                </button>
              </div>
            </div>

            {/* Drag & Drop Overlay */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`flex-1 flex flex-col gap-4 relative min-h-[320px] rounded-2xl border-2 border-dashed transition-all p-1 ${
                dragActive
                  ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10'
                  : 'border-transparent'
              }`}
            >
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  mode === 'decode'
                    ? 'Paste your Base64 string here to decode...'
                    : 'Type or paste plain text here to encode...'
                }
                className="w-full h-full min-h-[280px] p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm md:text-base font-mono focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500 resize-none leading-relaxed"
                id="base64-input-textarea"
              />

              {dragActive && (
                <div className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-950/20 backdrop-blur-xs flex flex-col items-center justify-center pointer-events-none rounded-2xl gap-2 text-emerald-600 dark:text-emerald-400">
                  <Upload size={32} className="animate-bounce" />
                  <span className="text-sm font-bold">Drop text file here to load</span>
                </div>
              )}
            </div>

            {/* Input Action Panel */}
            <div className="flex flex-wrap justify-between items-center gap-3 mt-2">
              <div className="flex gap-2">
                <button
                  onClick={handlePaste}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-all"
                  title="Paste clipboard text"
                >
                  <Clipboard size={13} />
                  Paste
                </button>
                <button
                  onClick={handleClear}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer transition-all"
                  title="Clear all fields"
                >
                  <Trash2 size={13} />
                  Clear
                </button>
                <button
                  onClick={triggerFileInput}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-all"
                  title="Upload a text file"
                >
                  <Upload size={13} />
                  Upload TXT
                </button>
                <input
                  type="file"
                  accept=".txt"
                  ref={fileInputRef}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileUpload(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />
              </div>

              {/* Stats Badge */}
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 rounded-xl text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                {inputText.length.toLocaleString()} Chars | {new Blob([inputText]).size} Bytes
              </div>
            </div>

          </div>
        </div>

        {/* Output Pane (5 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 flex flex-col gap-5 h-full relative">
            
            {/* Output Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500">
                  <ArrowLeftRight size={16} />
                </div>
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  Converted Result
                  {mode === 'auto' && (
                    <span className="text-[9px] px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full font-bold uppercase tracking-wider">
                      Auto: {detectedMode === 'encode' ? 'Encoding' : 'Decoding'}
                    </span>
                  )}
                </h3>
              </div>
              
              {/* Copy Result Badge */}
              {copied && (
                <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-lg font-extrabold uppercase tracking-wider">
                  Copied!
                </span>
              )}
            </div>

            {/* Error messaging */}
            {error ? (
              <div className="flex-1 min-h-[320px] rounded-2xl bg-red-50 dark:bg-red-950/10 border border-red-200/60 dark:border-red-900/40 p-6 flex flex-col items-center justify-center text-center gap-3">
                <AlertCircle size={32} className="text-red-500 shrink-0" />
                <h4 className="font-sans font-black text-slate-900 dark:text-white text-sm">Decoding Failure</h4>
                <p className="font-sans text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
                  {error}
                </p>
              </div>
            ) : (
              <div className="flex-1 min-h-[320px] relative">
                <textarea
                  readOnly
                  value={outputText}
                  placeholder={
                    detectedMode === 'encode'
                      ? 'Encoded Base64 result will appear here instantly...'
                      : 'Decoded plain text result will appear here instantly...'
                  }
                  className="w-full h-full min-h-[280px] p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-850 dark:text-slate-200 text-sm md:text-base font-mono focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500 resize-none leading-relaxed select-all"
                  id="base64-output-textarea"
                />
              </div>
            )}

            {/* Output Actions Panel */}
            <div className="flex flex-wrap justify-between items-center gap-3 mt-2">
              <div className="flex gap-2">
                <button
                  disabled={!outputText}
                  onClick={handleCopy}
                  className={`px-4 py-2 border text-xs font-bold flex items-center gap-1.5 rounded-xl cursor-pointer transition-all ${
                    outputText
                      ? 'bg-emerald-600 hover:bg-emerald-700 border-transparent text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Copy size={13} />
                  Copy Output
                </button>
                <button
                  disabled={!outputText}
                  onClick={handleDownload}
                  className={`px-3 py-1.5 border text-xs font-bold flex items-center gap-1.5 rounded-xl cursor-pointer transition-all ${
                    outputText
                      ? 'bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-850 border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-300'
                      : 'bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Download size={13} />
                  Download TXT
                </button>
              </div>

              {/* Character Stats */}
              <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 rounded-xl text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                {outputText.length.toLocaleString()} Chars | {new Blob([outputText]).size} Bytes
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Educational Article Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="educational-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <h2 id="educational-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <BookOpen className="text-emerald-500" />
            The Mechanics of Base64 Encoding and Decoding
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Discover how arbitrary binary information is translated into safe ASCII representations, its role in web development, and structural safety considerations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <CornerDownRight size={14} className="text-emerald-500" />
              What is Base64 Coding?
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Base64 is a binary-to-text encoding scheme that represents binary data in an ASCII string format. It achieves this by translating every 3 bytes (24 bits) of data into a sequence of 4 printable characters (6 bits per character). This is essential when transmitting binary files across mediums that are designed to handle only readable text, such as emails, URLs, XML, or JSON payloads.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <CornerDownRight size={14} className="text-emerald-500" />
              The padding "=" logic
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed font-normal">
              Because Base64 maps 3-byte input sequences to 4-character output sequences, what happens when your input is not divisible by 3? The scheme uses padding characters ("="). If there is only 1 byte left at the end of input, we add 2 padding characters "==". If there are 2 bytes left, we append 1 padding character "=". If it divides cleanly, no padding is added.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <CornerDownRight size={14} className="text-emerald-500" />
              No Encryption Security
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              <strong>CRITICAL WARNING:</strong> Base64 is not a form of encryption. It is a completely reversible encoding algorithm designed for data serialization and transit, not secrecy. Anyone who receives a Base64 string can decode it back to its original plain text or binary form instantly. Never store or pass API keys, user passwords, or personally identifiable info (PII) as raw Base64.
            </p>
          </div>
        </div>

        {/* FAQ LIST Section */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 flex flex-col gap-6">
          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg tracking-tight">
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

export default Base64Codec;
