/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import SearchBar from './SearchBar';
import LucideIcon from './LucideIcon';

interface HeroProps {
  onSelectTool: (toolId: string) => void;
  onExploreClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onSelectTool, onExploreClick }) => {
  return (
    <section className="relative overflow-hidden bg-slate-50 dark:bg-slate-950 border-b border-slate-200/50 dark:border-slate-900/80 py-20 md:py-32" id="hero-section">
      {/* Premium tech-mesh visual pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] opacity-60 pointer-events-none" />
      
      {/* Decorative premium ambient glow nodes */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 -translate-y-1/2 w-[300px] h-[300px] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 flex flex-col items-center">
        {/* Release / Status badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/80 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-sans font-semibold text-xs tracking-wide uppercase mb-8 border border-blue-100/50 dark:border-blue-900/30 shadow-xs animate-fade-in">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          <span>Version 2.0 • Zero Cloud Latency Platform</span>
        </div>

        {/* Display Title */}
        <h1 className="font-sans font-black text-4xl sm:text-6xl md:text-7xl text-slate-900 dark:text-white tracking-tight leading-[1.1] max-w-5xl">
          Free Browser Utilities <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 dark:from-blue-400 dark:via-indigo-400 dark:to-blue-300">
            That Do Not Track You.
          </span>
        </h1>

        {/* Sleek Subtitle */}
        <p className="font-sans text-base sm:text-xl text-slate-500 dark:text-slate-400 mt-8 max-w-3xl leading-relaxed">
          The global workspace for secure, offline-capable utilities. Hand-crafted with native APIs to perform cryptographic, text, and design functions completely within your sandbox.
        </p>

        {/* Main Search Input Container */}
        <div className="mt-12 w-full max-w-2xl">
          <SearchBar onSelectTool={onSelectTool} />
        </div>

        {/* Mini Performance Cards Section */}
        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl w-full" id="performance-metrics">
          <div className="bg-white/50 dark:bg-slate-900/30 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-4 backdrop-blur-xs text-center flex flex-col gap-0.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-sans">0ms</span>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-sans">Server Latency</span>
          </div>
          <div className="bg-white/50 dark:bg-slate-900/30 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-4 backdrop-blur-xs text-center flex flex-col gap-0.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-sans">0 B</span>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-sans">Data Uploads</span>
          </div>
          <div className="bg-white/50 dark:bg-slate-900/30 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-4 backdrop-blur-xs text-center flex flex-col gap-0.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-sans">100%</span>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-sans">Offline Capable</span>
          </div>
          <div className="bg-white/50 dark:bg-slate-900/30 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-4 backdrop-blur-xs text-center flex flex-col gap-0.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-sans">Lh 100</span>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-sans">Target Perf</span>
          </div>
        </div>

        {/* Try popular tools list */}
        <div className="mt-10 flex flex-wrap justify-center items-center gap-2.5 sm:gap-3 text-xs md:text-sm text-slate-400 dark:text-slate-500 font-sans">
          <span className="font-semibold text-slate-500 dark:text-slate-400">Popular shortcuts:</span>
          <button
            onClick={() => onSelectTool('text-analyzer')}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all font-semibold bg-white dark:bg-slate-900 cursor-pointer shadow-xs"
          >
            Text Analyzer
          </button>
          <button
            onClick={() => onSelectTool('password-generator')}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all font-semibold bg-white dark:bg-slate-900 cursor-pointer shadow-xs"
          >
            Password Generator
          </button>
          <button
            onClick={() => onSelectTool('color-palette-generator')}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all font-semibold bg-white dark:bg-slate-900 cursor-pointer shadow-xs"
          >
            Palette Harmony
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;

