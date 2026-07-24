/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Lock,
  RefreshCw,
  Copy,
  Check,
  Download,
  Info,
  Shield,
  ShieldAlert,
  ShieldCheck,
  List,
  Sparkles,
  Key,
  Eye,
  EyeOff,
  Sliders,
  HelpCircle
} from 'lucide-react';

interface PasswordGeneratorProps {
  tool: any;
}

export const PasswordGenerator: React.FC<PasswordGeneratorProps> = ({ tool }) => {
  // Config state
  const [length, setLength] = useState<number>(16);
  const [includeUpper, setIncludeUpper] = useState<boolean>(true);
  const [includeLower, setIncludeLower] = useState<boolean>(true);
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(true);
  const [includeSymbols, setIncludeSymbols] = useState<boolean>(true);
  const [excludeSimilar, setExcludeSimilar] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<false | true>(false);
  
  // Multiple passwords generator state
  const [countToGenerate, setCountToGenerate] = useState<number>(1);
  const [generatedList, setGeneratedList] = useState<string[]>([]);
  
  // UI interaction states
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(true);

  // Characters Pools
  const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
  const NUMBER_CHARS = '0123456789';
  const STANDARD_SYMBOL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const AMBIGUOUS_SYMBOL_CHARS = '{}[]()/\'"`~,;:.<>'; // Characters that might be confusing or break code/shells

  // Similar characters to exclude: I, l, 1, O, 0
  const SIMILAR_CHARS = ['I', 'l', '1', 'O', '0'];

  const filterPool = (pool: string, filterSimilar: boolean, filterAmbiguous: boolean, isSymbols: boolean = false) => {
    let result = pool;
    if (filterSimilar) {
      result = result.split('').filter(c => !SIMILAR_CHARS.includes(c)).join('');
    }
    if (isSymbols && filterAmbiguous) {
      // Exclude ambiguous symbols
      const ambiguousSet = new Set(AMBIGUOUS_SYMBOL_CHARS.split(''));
      result = result.split('').filter(c => !ambiguousSet.has(c)).join('');
    }
    return result;
  };

  // Safe Cryptographic / Pseudo-Random Password Generator
  const generatePasswords = useCallback(() => {
    let upperPool = filterPool(UPPERCASE_CHARS, excludeSimilar, false);
    let lowerPool = filterPool(LOWERCASE_CHARS, excludeSimilar, false);
    let numPool = filterPool(NUMBER_CHARS, excludeSimilar, false);
    let symPool = filterPool(STANDARD_SYMBOL_CHARS, excludeSimilar, excludeAmbiguous, true);

    let finalPool = '';
    const guaranteed: string[] = [];

    if (includeUpper && upperPool) {
      finalPool += upperPool;
      guaranteed.push(upperPool[Math.floor(Math.random() * upperPool.length)]);
    }
    if (includeLower && lowerPool) {
      finalPool += lowerPool;
      guaranteed.push(lowerPool[Math.floor(Math.random() * lowerPool.length)]);
    }
    if (includeNumbers && numPool) {
      finalPool += numPool;
      guaranteed.push(numPool[Math.floor(Math.random() * numPool.length)]);
    }
    if (includeSymbols && symPool) {
      finalPool += symPool;
      guaranteed.push(symPool[Math.floor(Math.random() * symPool.length)]);
    }

    if (!finalPool) {
      setGeneratedList(['Error: Select at least one character set!']);
      return;
    }

    const passwords: string[] = [];
    const count = Math.min(20, Math.max(1, countToGenerate));

    for (let p = 0; p < count; p++) {
      let passGuaranteed = [...guaranteed];
      let passLength = length;
      
      // If length is less than guaranteed characters, shrink the guaranteed set randomly
      if (passLength < passGuaranteed.length) {
        passGuaranteed = passGuaranteed.sort(() => 0.5 - Math.random()).slice(0, passLength);
      }

      let passwordChars: string[] = [...passGuaranteed];
      const remainingLength = passLength - passwordChars.length;

      // Use cryptographic API (crypto.getRandomValues) if available, otherwise fallback gracefully
      const useCrypto = typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues;
      const randomValues = useCrypto ? new Uint32Array(remainingLength) : null;
      if (randomValues && useCrypto) {
        window.crypto.getRandomValues(randomValues);
      }

      for (let i = 0; i < remainingLength; i++) {
        const randIndex = randomValues 
          ? randomValues[i] % finalPool.length 
          : Math.floor(Math.random() * finalPool.length);
        passwordChars.push(finalPool[randIndex]);
      }

      // Cryptographically or pseudo-randomly shuffle characters
      const shuffleArray = [...passwordChars];
      const shuffleRandom = useCrypto ? new Uint32Array(shuffleArray.length) : null;
      if (shuffleRandom && useCrypto) {
        window.crypto.getRandomValues(shuffleRandom);
      }

      for (let i = shuffleArray.length - 1; i > 0; i--) {
        const j = shuffleRandom 
          ? shuffleRandom[i] % (i + 1)
          : Math.floor(Math.random() * (i + 1));
        const temp = shuffleArray[i];
        shuffleArray[i] = shuffleArray[j];
        shuffleArray[j] = temp;
      }

      passwords.push(shuffleArray.join(''));
    }

    setGeneratedList(passwords);
  }, [length, includeUpper, includeLower, includeNumbers, includeSymbols, excludeSimilar, excludeAmbiguous, countToGenerate]);

  // Regenerate live when settings change
  useEffect(() => {
    generatePasswords();
  }, [generatePasswords]);

  // Calculate dynamic Pool Size and Entropy
  const poolSize = (() => {
    let size = 0;
    if (includeUpper) size += filterPool(UPPERCASE_CHARS, excludeSimilar, false).length;
    if (includeLower) size += filterPool(LOWERCASE_CHARS, excludeSimilar, false).length;
    if (includeNumbers) size += filterPool(NUMBER_CHARS, excludeSimilar, false).length;
    if (includeSymbols) size += filterPool(STANDARD_SYMBOL_CHARS, excludeSimilar, excludeAmbiguous, true).length;
    return size;
  })();

  const entropy = poolSize > 0 ? Math.round(length * Math.log2(poolSize)) : 0;

  // Strength score definitions
  const strengthMeta = (() => {
    if (poolSize === 0) return { label: 'None', color: 'bg-slate-200 dark:bg-slate-800 text-slate-500', width: '0%', text: 'Select character sets', icon: ShieldAlert };
    if (entropy < 40) return { label: 'Weak', color: 'bg-red-500 text-white dark:bg-red-600', width: '20%', text: 'Easily crackable via brute force', icon: ShieldAlert };
    if (entropy < 60) return { label: 'Fair', color: 'bg-amber-500 text-white dark:bg-amber-600', width: '40%', text: 'Moderate security, vulnerable to dedicated cracking', icon: ShieldAlert };
    if (entropy < 80) return { label: 'Good', color: 'bg-yellow-500 text-slate-900 dark:bg-yellow-600', width: '60%', text: 'Secure for standard online accounts', icon: Shield };
    if (entropy < 120) return { label: 'Strong', color: 'bg-green-500 text-white dark:bg-green-600', width: '85%', text: 'Highly secure, computationally infeasible to break', icon: ShieldCheck };
    return { label: 'Excellent', color: 'bg-emerald-500 text-white dark:bg-emerald-600', width: '100%', text: 'Military-grade cryptographic password strength', icon: ShieldCheck };
  })();

  const handleCopySingle = (text: string, index: number) => {
    if (!text || text.startsWith('Error:')) return;
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyAll = () => {
    if (generatedList.length === 0) return;
    const allText = generatedList.join('\n');
    navigator.clipboard.writeText(allText);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (generatedList.length === 0) return;
    const content = `Utilix Secure Password Export\nGenerated: ${new Date().toLocaleString()}\nEntropy: ${entropy} bits per password\n----------------------------------------\n${generatedList.join('\n')}\n----------------------------------------\nSecurely generated locally via Utilix client-side crypto algorithm.`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `utilix-passwords-${length}char.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full flex flex-col gap-10" id="password-generator-workspace">
      
      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Config Panel */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xs flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Sliders size={16} className="text-blue-600 dark:text-blue-500" />
                Customize Parameters
              </h3>
              <button
                onClick={() => {
                  setLength(16);
                  setIncludeUpper(true);
                  setIncludeLower(true);
                  setIncludeNumbers(true);
                  setIncludeSymbols(true);
                  setExcludeSimilar(true);
                  setExcludeAmbiguous(false);
                  setCountToGenerate(1);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-red-500 transition-colors py-1 px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Reset Defaults
              </button>
            </div>

            {/* Password Length Slider & Numeric Input */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Password Length
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={4}
                    max={128}
                    value={length}
                    onChange={(e) => setLength(Math.min(128, Math.max(4, parseInt(e.target.value) || 16)))}
                    className="w-16 px-2.5 py-1 text-center font-mono font-bold text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-xs text-slate-400 font-medium">chars</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={4}
                  max={128}
                  value={length}
                  onChange={(e) => setLength(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-blue-500"
                />
              </div>
            </div>

            {/* Core Sets */}
            <div className="flex flex-col gap-4">
              <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Character Sets</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Uppercase */}
                <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Uppercase Letters</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">A-Z</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeUpper}
                    onChange={(e) => setIncludeUpper(e.target.checked)}
                    className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </label>

                {/* Lowercase */}
                <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Lowercase Letters</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">a-z</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeLower}
                    onChange={(e) => setIncludeLower(e.target.checked)}
                    className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </label>

                {/* Numbers */}
                <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Numbers</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">0-9</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeNumbers}
                    onChange={(e) => setIncludeNumbers(e.target.checked)}
                    className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </label>

                {/* Symbols */}
                <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Symbols</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">!@#$%^&*</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeSymbols}
                    onChange={(e) => setIncludeSymbols(e.target.checked)}
                    className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </label>

              </div>
            </div>

            {/* Exclusion / Advanced rules */}
            <div className="flex flex-col gap-4 border-t border-slate-100 dark:border-slate-800/80 pt-5">
              <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Advanced Security Filters</span>
              
              <div className="flex flex-col gap-3">
                
                {/* Exclude similar */}
                <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                  <div className="flex flex-col max-w-[85%]">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Exclude Similar Characters</span>
                    <span className="text-[10px] text-slate-400 leading-normal mt-0.5">Avoids confusing characters (like I, l, 1, O, 0)</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={excludeSimilar}
                    onChange={(e) => setExcludeSimilar(e.target.checked)}
                    className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </label>

                {/* Exclude ambiguous */}
                <label className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                  <div className="flex flex-col max-w-[85%]">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Exclude Ambiguous Symbols</span>
                    <span className="text-[10px] text-slate-400 leading-normal mt-0.5">Filters out brackets, quotes, slashes, or commas</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={excludeAmbiguous}
                    onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                    className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </label>

              </div>
            </div>

            {/* Bulk Password Count */}
            <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-5">
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Generate Multiple Passwords</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Creates a secure registry of backup credentials</span>
                </div>
                <select
                  value={countToGenerate}
                  onChange={(e) => setCountToGenerate(parseInt(e.target.value) || 1)}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold font-sans text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <option value={1}>1 Password</option>
                  <option value={5}>5 Passwords</option>
                  <option value={10}>10 Passwords</option>
                  <option value={15}>15 Passwords</option>
                  <option value={20}>20 Passwords</option>
                </select>
              </div>
            </div>

          </div>
        </div>

        {/* Right Output Dashboard */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          
          {/* Output Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xs flex flex-col gap-6">
            
            {/* Primary Result Display */}
            {generatedList.length === 1 ? (
              <div className="flex flex-col gap-4">
                <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Secure Generated Password</span>
                
                <div className="relative flex items-center bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden min-h-[64px] px-4 py-3 group">
                  <span className={`font-mono font-bold tracking-wide break-all text-sm md:text-lg flex-1 select-all pr-12 ${
                    showPassword ? 'text-slate-100' : 'text-slate-600 blur-sm select-none'
                  }`}>
                    {generatedList[0]}
                  </span>
                  
                  {/* Lock action modifiers */}
                  <div className="absolute right-3 flex items-center gap-1 bg-slate-950/90 pl-3 py-1.5 rounded-xl border border-transparent group-hover:border-slate-800/80 transition-all">
                    <button
                      onClick={() => setShowPassword(prev => !prev)}
                      className="p-1.5 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                    <button
                      onClick={() => handleCopySingle(generatedList[0], 0)}
                      className="p-1.5 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Copy to clipboard"
                    >
                      {copiedIndex === 0 ? <Check size={15} className="text-green-500" /> : <Copy size={15} />}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Passwords List ({generatedList.length})</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyAll}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer flex items-center gap-1.5"
                    >
                      {copiedAll ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                      <span>{copiedAll ? 'Copied All!' : 'Copy All'}</span>
                    </button>
                    <span className="text-slate-300 dark:text-slate-800">|</span>
                    <button
                      onClick={handleDownloadTxt}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer flex items-center gap-1.5"
                    >
                      <Download size={13} />
                      <span>Download TXT</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 max-h-[280px] overflow-y-auto pr-1 bg-slate-950 border border-slate-900 rounded-2xl p-4">
                  {generatedList.map((pass, index) => (
                    <div key={index} className="flex items-center justify-between py-1.5 border-b border-slate-900 last:border-0 group">
                      <span className="font-mono text-xs md:text-sm text-slate-200 select-all pr-4 break-all">
                        {pass}
                      </span>
                      <button
                        onClick={() => handleCopySingle(pass, index)}
                        className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-all cursor-pointer flex-shrink-0"
                      >
                        {copiedIndex === index ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Action Bar (Regenerate & Download) */}
            <div className="flex items-center gap-3">
              <button
                onClick={generatePasswords}
                className="flex-1 py-3 px-6 rounded-2xl bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-extrabold text-sm tracking-wide transition-all shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2"
              >
                <RefreshCw size={15} className="animate-spin-hover" />
                <span>Regenerate Randomly</span>
              </button>

              {generatedList.length === 1 && (
                <button
                  onClick={handleDownloadTxt}
                  className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/40 dark:hover:bg-slate-950 text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                  title="Download password file"
                >
                  <Download size={16} />
                </button>
              )}
            </div>

            {/* Strength Meter */}
            <div className="flex flex-col gap-4 border-t border-slate-100 dark:border-slate-800/80 pt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Password Security Rating</span>
                <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${strengthMeta.color}`}>
                  {strengthMeta.label}
                </span>
              </div>

              {/* Progress Slider Bar */}
              <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800/60 overflow-hidden">
                <div
                  className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-300"
                  style={{ width: strengthMeta.width }}
                />
              </div>

              {/* Dynamic entropy detail panel */}
              <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/60 p-4 rounded-2xl flex items-start gap-3">
                <strengthMeta.icon size={18} className="text-blue-500 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    Entropy: {entropy} bits <span className="font-normal text-slate-400 dark:text-slate-500">| Character Pool Size: {poolSize}</span>
                  </span>
                  <span className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 leading-normal">
                    {strengthMeta.text}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Guide Content Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-8 md:p-12 shadow-xs mt-4">
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Key className="text-blue-500" />
            The Science of Password Security & Entropy
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">What is Password Entropy?</h3>
              <p className="mb-4">
                Password entropy is a mathematical measure of how unpredictable a password is to automated brute-force attacks. Measured in bits, it represents the number of guesses a system would need to make to crack the key. The formula for computing entropy is:
              </p>
              <div className="bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80 px-4 py-3 rounded-xl font-mono text-xs text-blue-600 dark:text-blue-400 mb-4 max-w-max">
                Entropy = Length &times; log₂ (Character Pool Size)
              </div>
              <p>
                Every added character exponentially multiplies the security barrier. For maximum safety, security standards like NIST recommend an entropy level of at least 80 bits.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">Best Practices for Password Safety</h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <b className="text-slate-800 dark:text-slate-200">Length Trumps Complexity:</b> A long, moderately simple password (e.g., a phrase) has much higher entropy than a short, complex password.
                </li>
                <li>
                  <b className="text-slate-800 dark:text-slate-200">Zero Recycling:</b> Never use the same password across multiple services. If one site is breached, your accounts on all other platforms are exposed.
                </li>
                <li>
                  <b className="text-slate-800 dark:text-slate-200">Avoid Similar Characters:</b> In environments where you might have to type passwords manually (or print them), excluding confusing characters like "l" (lowercase L), "I" (uppercase i), "1", "O", and "0" prevents frustrating mistakes.
                </li>
                <li>
                  <b className="text-slate-800 dark:text-slate-200">Use a Password Manager:</b> Let local cryptographically secure managers store and autofill credentials so you don't have to memorize dozens of strings.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PasswordGenerator;
