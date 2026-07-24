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
  Check,
  BookOpen,
  Volume2,
  FileText,
  AlignLeft,
  Info,
  Sparkles,
  BarChart3,
  Undo
} from 'lucide-react';

interface WordCounterProps {
  tool: any;
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'to', 'of', 'in', 'on', 'at', 'by', 'for', 'with', 'about', 'against', 'between', 'into',
  'through', 'during', 'before', 'after', 'above', 'below', 'from', 'up', 'down', 'out',
  'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there',
  'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other',
  'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
  's', 't', 'can', 'will', 'just', 'don', 'should', 'now', 'i', 'me', 'my', 'myself', 'we',
  'our', 'ours', 'ourselves', 'you', 'your', 'yours', 'yourself', 'yourselves', 'he', 'him',
  'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them',
  'their', 'theirs', 'themselves', 'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those'
]);

const SAMPLE_TEXTS = {
  essay: `The impact of artificial intelligence on modern education is profound and far-reaching. As digital learning environments become increasingly sophisticated, educational institutions are shifting from traditional rote-learning frameworks to highly interactive, personalized curriculums. AI-powered diagnostics can assess a student's cognitive gaps in real-time, adapting the learning speed and content delivery dynamically. 

However, this technological paradigm shift also raises vital ethical considerations. Academic integrity remains a critical concern, with educators around the world seeking novel ways to authenticate student-authored content while encouraging the productive, safe use of emerging text generation tools. Balancing automation with human-centered empathy will be the defining challenge of the next educational decade.`,
  marketing: `Unlock the ultimate productivity stack with Utilix. Designed specifically for developers, designers, and digital nomads who demand flawless security and lightning-fast speed. Why waste precious hours routing sensitive files or raw source code to slow, unencrypted third-party servers?

Our offline-first browser applications empower your workflow by keeping all computational operations 100% local. Your data never leaves your device, assuring ironclad GDPR and CCPA compliance right out of the box. Secure, serverless, and completely free—Utilix is the modern toolkit that simply works. Try it today and feel the difference in your daily flow!`,
  creative: `The clock in the old watchmaker's workshop didn't tick; it breathed. It was a rhythmic, whispering sigh that filled the dust-moted room every evening at exactly seven minutes past midnight. Barnaby sat huddled under his threadbare wool blanket, his eyes fixed on the intricate brass gears of the perpetual motion pendulum. 

He had spent three winters attempting to align the celestial escapement mechanism, yet the gears persisted in their mysterious, silent language. Just as he leaned forward to inspect the primary spring, a small, silver beetle slipped from the casing, its metallic wings vibrating to the frequency of a forgotten solar system. A soft amber glow began to seep from the glass face.`
};

export const WordCounter: React.FC<WordCounterProps> = ({ tool }) => {
  const [inputText, setInputText] = useState<string>(() => {
    return SAMPLE_TEXTS.essay;
  });

  const [copied, setCopied] = useState<boolean>(false);
  const [ignoreStopWords, setIgnoreStopWords] = useState<boolean>(true);
  const [dragActive, setDragActive] = useState<boolean>(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Focus textarea on mount
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  // Text metrics logic
  const wordsArray = inputText.match(/[a-zA-Z0-9À-ÿ'-]+/g) || [];
  const wordCount = wordsArray.length;
  const charCount = inputText.length;
  const charNoSpacesCount = inputText.replace(/\s/g, '').length;

  // Accurate sentence splitting ignoring common abbreviations (e.g., e.g., i.e., Mr., Dr.)
  const getSentenceCount = (text: string) => {
    if (!text.trim()) return 0;
    const cleanText = text.replace(/(Mr\.|Dr\.|Ms\.|Mrs\.|i\.e\.|e\.g\.)/gi, 'abbr');
    const sentences = cleanText.split(/[.!?]+(?=\s|$)/).filter(s => s.trim().length > 0);
    return Math.max(1, sentences.length);
  };
  const sentenceCount = inputText.trim() ? getSentenceCount(inputText) : 0;

  // Paragraph splitting by empty lines
  const paragraphCount = inputText.trim()
    ? inputText.split(/\n+/).filter(p => p.trim().length > 0).length
    : 0;

  // Reading Speed average: 200 WPM
  const readingTime = (() => {
    if (wordCount === 0) return '0s';
    const totalSeconds = Math.ceil((wordCount / 200) * 60);
    if (totalSeconds < 60) return `${totalSeconds}s`;
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins} min`;
  })();

  // Speaking Speed average: 130 WPM
  const speakingTime = (() => {
    if (wordCount === 0) return '0s';
    const totalSeconds = Math.ceil((wordCount / 130) * 60);
    if (totalSeconds < 60) return `${totalSeconds}s`;
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins} min`;
  })();

  // Top 10 words & Keyword Density
  const topWords = (() => {
    const counts: Record<string, number> = {};
    wordsArray.forEach(w => {
      const lower = w.toLowerCase();
      if (ignoreStopWords && STOP_WORDS.has(lower)) return;
      if (lower.length <= 1 && !['a', 'i'].includes(lower)) return; // skip single letters except basic ones
      counts[lower] = (counts[lower] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([word, count]) => ({
        word,
        count,
        density: wordCount > 0 ? (count / wordCount) * 100 : 0
      }))
      .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
      .slice(0, 10);
  })();

  // Average word length
  const averageWordLength = wordCount > 0
    ? (wordsArray.reduce((acc, w) => acc + w.length, 0) / wordCount).toFixed(1)
    : '0.0';

  // Handle manual file upload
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

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      readAndSetFile(e.dataTransfer.files[0]);
    }
  };

  // Clipboard operations
  const handleCopyText = () => {
    if (!inputText) return;
    navigator.clipboard.writeText(inputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePasteText = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
      }
    } catch (err) {
      console.error('Failed to read clipboard', err);
    }
  };

  const handleClearText = () => {
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // Download text as TXT file
  const handleDownloadFile = () => {
    if (!inputText) return;
    const blob = new Blob([inputText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'utilix-word-count-export.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Inject sample text
  const injectSample = (key: 'essay' | 'marketing' | 'creative') => {
    setInputText(SAMPLE_TEXTS[key]);
  };

  // Global Keyboard Shortcuts (Ctrl+A, Ctrl+C, Ctrl+V are handled natively by browser inside textarea, 
  // but we can bind container-level shortcuts or quick tooltips to support user actions gracefully)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // We let native events handle text selections. We can add additional quality features if wanted.
  };

  return (
    <div className="w-full flex flex-col gap-8" id="word-counter-workspace">
      {/* Sample Injection bar */}
      <div className="flex flex-wrap items-center gap-3 bg-slate-100/50 dark:bg-slate-900/40 p-3 rounded-2xl border border-slate-200/50 dark:border-slate-800/60">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
          <Sparkles size={13} className="text-amber-500" />
          Quick Test Samples:
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => injectSample('essay')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-2xs"
          >
            📄 Academic Essay
          </button>
          <button
            onClick={() => injectSample('marketing')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-2xs"
          >
            📈 Marketing Copy
          </button>
          <button
            onClick={() => injectSample('creative')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-2xs"
          >
            📝 Creative Story
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Editor & Actions */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div 
            className={`bg-white dark:bg-slate-900 border ${
              dragActive ? 'border-blue-500 dark:border-blue-400 bg-blue-50/10' : 'border-slate-200/80 dark:border-slate-800/80'
            } rounded-3xl p-6 shadow-xs flex flex-col gap-4 relative transition-colors duration-150`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
          >
            {/* Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-1.5 h-5 bg-blue-600 dark:bg-blue-500 rounded-full" />
                Text Editor Workspace
              </h3>
              
              <div className="flex items-center gap-2">
                {/* File Upload */}
                <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all cursor-pointer shadow-3xs">
                  <Upload size={13} className="text-slate-400" />
                  <span>Upload TXT</span>
                  <input 
                    type="file" 
                    accept=".txt" 
                    className="hidden" 
                    onChange={handleFileUpload} 
                  />
                </label>

                {/* Paste Button */}
                <button
                  onClick={handlePasteText}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all cursor-pointer shadow-3xs"
                  title="Paste from clipboard"
                >
                  <Clipboard size={13} className="text-slate-400" />
                  <span>Paste</span>
                </button>

                {/* Clear Button */}
                {inputText && (
                  <button
                    onClick={handleClearText}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50/80 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition-all cursor-pointer shadow-3xs"
                    title="Clear content"
                  >
                    <Trash2 size={13} />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {/* Custom Interactive Textarea */}
            <div className="relative flex rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden h-[380px] md:h-[480px]">
              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Start typing, paste your text, or drop a text file here to analyze..."
                className="flex-1 w-full h-full px-5 py-4 bg-transparent text-slate-100 font-sans text-sm md:text-base focus:outline-none resize-none overflow-y-auto leading-relaxed"
                spellCheck="true"
                aria-label="Word Counter Input Textarea"
              />
            </div>

            {/* Editor Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-1">
              <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                Supports standard keyboard shortcuts <kbd className="px-1.5 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Ctrl+A</kbd> <kbd className="px-1.5 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Ctrl+C</kbd> <kbd className="px-1.5 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Ctrl+V</kbd>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {inputText && (
                  <>
                    <button
                      onClick={handleCopyText}
                      className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold font-sans transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                    >
                      {copied ? (
                        <>
                          <Check size={14} className="text-green-500" />
                          <span className="text-green-600 dark:text-green-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} />
                          <span>Copy Text</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleDownloadFile}
                      className="flex-1 sm:flex-none py-2.5 px-5 rounded-xl bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 text-xs font-bold font-sans tracking-wide transition-all shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Download size={14} />
                      <span>Download TXT</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Statistics & Analytics */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Main Hero Metrics Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Word Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between hover:border-blue-500 dark:hover:border-blue-400 transition-all duration-200">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">Words</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{wordCount.toLocaleString()}</span>
              </div>
            </div>

            {/* Character Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between hover:border-purple-500 dark:hover:border-purple-400 transition-all duration-200">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">Characters</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{charCount.toLocaleString()}</span>
              </div>
            </div>

            {/* Sentences Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between hover:border-emerald-500 dark:hover:border-emerald-400 transition-all duration-200">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">Sentences</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{sentenceCount.toLocaleString()}</span>
              </div>
            </div>

            {/* Paragraphs Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between hover:border-amber-500 dark:hover:border-amber-400 transition-all duration-200">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">Paragraphs</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{paragraphCount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Time & Structural Insights */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 shadow-xs flex flex-col gap-4">
            <h4 className="font-sans font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 uppercase tracking-wider pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <BookOpen size={15} className="text-blue-500" />
              Time & Density Insights
            </h4>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <BookOpen size={14} className="text-slate-400 dark:text-slate-500" />
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Reading Time</span>
                </div>
                <span className="text-lg font-extrabold text-slate-800 dark:text-slate-200">{readingTime}</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Estimated at 200 WPM</span>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Volume2 size={14} className="text-slate-400 dark:text-slate-500" />
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Speaking Time</span>
                </div>
                <span className="text-lg font-extrabold text-slate-800 dark:text-slate-200">{speakingTime}</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Estimated at 130 WPM</span>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5">Char (No Spaces)</span>
                <span className="text-lg font-extrabold text-slate-800 dark:text-slate-200">{charNoSpacesCount.toLocaleString()}</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Excludes whitespaces</span>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5">Avg Word Length</span>
                <span className="text-lg font-extrabold text-slate-800 dark:text-slate-200">{averageWordLength}</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Characters per word</span>
              </div>
            </div>
          </div>

          {/* Keyword Frequency & Density Profile */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
              <h4 className="font-sans font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 uppercase tracking-wider">
                <BarChart3 size={15} className="text-purple-500" />
                Keyword Density (Top 10)
              </h4>
              <button
                onClick={() => setIgnoreStopWords(prev => !prev)}
                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                  ignoreStopWords 
                    ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30' 
                    : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 border-slate-200/50 dark:border-slate-700/80'
                }`}
              >
                {ignoreStopWords ? 'Stop Words Filtered' : 'Show All Words'}
              </button>
            </div>

            {topWords.length === 0 ? (
              <div className="text-xs text-slate-400 dark:text-slate-500 text-center py-6 font-medium">
                Type some content to view the keyword density map.
              </div>
            ) : (
              <div className="space-y-3">
                {topWords.map(({ word, count, density }, index) => (
                  <div key={word} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800/60 border border-slate-200/30 dark:border-slate-700/30 flex items-center justify-center text-[10px] text-slate-500 font-bold font-mono">
                          {index + 1}
                        </span>
                        {word}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500 font-mono text-[11px]">
                        <b className="text-slate-700 dark:text-slate-300 font-bold">{count} times</b> ({density.toFixed(1)}%)
                      </span>
                    </div>
                    {/* Visual bar tracker */}
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800/60 overflow-hidden">
                      <div 
                        className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(4, density * 5))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Floating Sticky Mobile Actions Panel */}
      <div className="sticky bottom-4 left-4 right-4 z-40 md:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-3 flex items-center justify-between gap-2 max-w-lg mx-auto">
        <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 pl-2">
          {wordCount.toLocaleString()} <span className="text-slate-400 dark:text-slate-500 font-normal">words</span>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handlePasteText}
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 text-slate-600 dark:text-slate-300 active:scale-95 transition-all cursor-pointer"
            title="Paste Clipboard"
          >
            <Clipboard size={15} />
          </button>
          {inputText && (
            <>
              <button
                onClick={handleCopyText}
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 text-slate-600 dark:text-slate-300 active:scale-95 transition-all cursor-pointer"
                title="Copy Text"
              >
                {copied ? <Check size={15} className="text-green-500" /> : <Copy size={15} />}
              </button>
              <button
                onClick={handleDownloadFile}
                className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/30 text-blue-600 dark:text-blue-400 active:scale-95 transition-all cursor-pointer"
                title="Download TXT"
              >
                <Download size={15} />
              </button>
              <button
                onClick={handleClearText}
                className="p-2 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 active:scale-95 transition-all cursor-pointer"
                title="Clear content"
              >
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default WordCounter;
