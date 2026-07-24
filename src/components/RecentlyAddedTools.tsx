/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TOOLS } from '../tools/registry';
import LucideIcon from './LucideIcon';

interface RecentlyAddedToolsProps {
  onSelectTool: (toolId: string) => void;
}

export const RecentlyAddedTools: React.FC<RecentlyAddedToolsProps> = ({ onSelectTool }) => {
  // Let's grab the brand new pdf converters as recently added
  const recentIds = ['text-compare', 'loan-emi-calculator', 'bmi-calculator', 'percentage-calculator'];
  const recentList = recentIds.map(id => TOOLS.find(t => t.id === id)).filter(Boolean) as typeof TOOLS;

  return (
    <section className="py-20 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-900" id="recently-added-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-1.5 rounded-full border border-emerald-100/50 dark:border-emerald-900/30">
              Fresh Off the Press
            </span>
            <h2 className="font-sans font-black text-3xl md:text-4xl text-slate-900 dark:text-white tracking-tight mt-6">
              Recently Added Tools
            </h2>
            <p className="font-sans text-sm text-slate-500 dark:text-slate-400 mt-3 max-w-2xl">
              Explore our latest sandboxed additions. Developed with the same uncompromising security and instant-loading mechanics as the classics.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {recentList.map(tool => (
            <a
              key={tool.id}
              href={`/tool/${tool.id}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectTool(tool.id);
              }}
              className="group bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-[2rem] p-8 shadow-xs hover:shadow-xl hover:border-emerald-500 dark:hover:border-emerald-400 transition-all duration-300 cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-8 items-center block"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelectTool(tool.id)}
            >
              {/* Left Column: Details */}
              <div className="lg:col-span-7 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                      <LucideIcon name={tool.iconName} className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100/50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold uppercase rounded-full tracking-wider">
                        <span className="flex h-1.5 w-1.5 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                        </span>
                        <span>New Release</span>
                      </div>
                    </div>
                  </div>

                  <h3 className="font-sans font-black text-slate-900 dark:text-white text-xl sm:text-2xl group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                    {tool.name}
                  </h3>
                  <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-4 leading-relaxed max-w-xl">
                    {tool.description}
                  </p>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800/60 mt-8 pt-6 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-sans group-hover:underline">
                    {tool.id === 'text-compare' ? 'Open Text Compare & Diff Checker' : tool.id === 'loan-emi-calculator' ? 'Open Loan EMI Calculator' : tool.id === 'bmi-calculator' ? 'Open BMI Calculator' : 'Open Percentage Calculator'}
                  </span>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-400 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950/40 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 shadow-xs transition-all">
                    <LucideIcon name="ArrowRight" className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>

              {/* Right Column: Visual Mockup/Interactive preview card */}
              {tool.id === 'text-compare' ? (
                <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/40 rounded-2xl p-6 w-full">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block font-mono">
                    Secure Diff Alignment Preview
                  </span>
                  <div className="h-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center px-4 py-3 relative overflow-hidden shadow-xs gap-3">
                    <div className="flex-1 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 p-1.5 rounded text-[8px] font-mono border-l-2 border-red-500 truncate">
                      - The brown fox jumps
                    </div>
                    <LucideIcon name="ChevronsLeftRight" className="w-4 h-4 text-blue-500 animate-pulse shrink-0" />
                    <div className="flex-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 p-1.5 rounded text-[8px] font-mono border-l-2 border-emerald-500 truncate">
                      + The swift fox leaps
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold flex items-center gap-1">
                      <LucideIcon name="Columns" className="w-3.5 h-3.5 text-emerald-500" />
                      Side-by-Side & Unified Diffs
                    </span>
                    <span className="font-semibold">Local Character Analysis</span>
                  </div>
                </div>
              ) : tool.id === 'loan-emi-calculator' ? (
                <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/40 rounded-2xl p-6 w-full">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block font-mono">
                    Local Ledger Projection
                  </span>
                  <div className="h-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center px-4 py-3 relative overflow-hidden shadow-xs gap-4">
                    <div className="p-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg">
                      <span className="text-[10px] font-mono font-black text-slate-500">$500K</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-sans">@</span>
                    <div className="p-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg">
                      <span className="text-[10px] font-mono font-black text-slate-500">8.5%</span>
                    </div>
                    <LucideIcon name="ArrowRight" className="w-4 h-4 text-emerald-500" />
                    <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100/50 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-black font-mono text-[10px] rounded-lg animate-pulse">
                      EMI $4,924/mo
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold flex items-center gap-1">
                      <LucideIcon name="TrendingUp" className="w-3.5 h-3.5 text-emerald-500" />
                      Dynamic Amortization Trajectory
                    </span>
                    <span className="font-semibold">Local PDF Compilation</span>
                  </div>
                </div>
              ) : tool.id === 'bmi-calculator' ? (
                <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/40 rounded-2xl p-6 w-full">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block font-mono">
                    Local Biometric Evaluation
                  </span>
                  <div className="h-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center px-4 py-3 relative overflow-hidden shadow-xs gap-4">
                    <div className="p-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg">
                      <span className="text-[10px] font-mono font-black text-slate-500">70 kg</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-sans">/</span>
                    <div className="p-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg">
                      <span className="text-[10px] font-mono font-black text-slate-500">1.75 m</span>
                    </div>
                    <LucideIcon name="ArrowRight" className="w-4 h-4 text-emerald-500" />
                    <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100/50 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-black font-mono text-[10px] rounded-lg animate-pulse">
                      BMI 22.9
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold flex items-center gap-1">
                      <LucideIcon name="Scale" className="w-3.5 h-3.5 text-emerald-500" />
                      Ideal Weight Estimations
                    </span>
                    <span className="font-semibold">Healthy Range: 18.5 - 24.9</span>
                  </div>
                </div>
              ) : tool.id === 'percentage-calculator' ? (
                <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/40 rounded-2xl p-6 w-full">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block font-mono">
                    Secure Ratio Processing Engine
                  </span>
                  <div className="h-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center px-4 py-3 relative overflow-hidden shadow-xs gap-4">
                    <div className="p-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg">
                      <span className="text-[10px] font-mono font-black text-slate-500">15%</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-sans">of</span>
                    <div className="p-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg">
                      <span className="text-[10px] font-mono font-black text-slate-500">120</span>
                    </div>
                    <LucideIcon name="ArrowRight" className="w-4 h-4 text-emerald-500" />
                    <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100/50 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-black font-mono text-[10px] rounded-lg animate-pulse">
                      18
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold flex items-center gap-1">
                      <LucideIcon name="Percent" className="w-3.5 h-3.5 text-emerald-500" />
                      7 Calculation Modes
                    </span>
                    <span className="font-semibold">Local Session History</span>
                  </div>
                </div>
              ) : tool.id === 'pdf-splitter' ? (
                <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/40 rounded-2xl p-6 w-full">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block font-mono">
                    PDF Page-Splitting Sandbox
                  </span>
                  <div className="h-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center px-4 py-3 relative overflow-hidden shadow-xs gap-4">
                    <div className="p-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg flex flex-col items-center">
                      <LucideIcon name="FileText" className="w-3.5 h-3.5 text-red-500" />
                      <span className="text-[7px] font-extrabold font-mono text-slate-400 mt-1">SOURCE.PDF</span>
                    </div>
                    <LucideIcon name="Scissors" className="w-4 h-4 text-red-500 animate-pulse" />
                    <div className="flex gap-1">
                      <div className="p-1 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg flex flex-col items-center">
                        <LucideIcon name="FileText" className="w-3 h-3 text-red-500" />
                        <span className="text-[6px] font-mono mt-0.5 text-slate-400">PART1.PDF</span>
                      </div>
                      <div className="p-1 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg flex flex-col items-center">
                        <LucideIcon name="FileText" className="w-3 h-3 text-red-500" />
                        <span className="text-[6px] font-mono mt-0.5 text-slate-400">PART2.PDF</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold flex items-center gap-1">
                      <LucideIcon name="ShieldCheck" className="w-3.5 h-3.5 text-emerald-500" />
                      In-Memory Extraction
                    </span>
                    <span className="font-semibold">Local ZIP Packaging</span>
                  </div>
                </div>
              ) : (
                <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/40 rounded-2xl p-6 w-full">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block font-mono">
                    Multi-PDF Assembly Channel
                  </span>
                  <div className="h-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center px-4 py-3 relative overflow-hidden shadow-xs gap-4">
                    <div className="flex gap-1.5">
                      <div className="p-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg flex flex-col items-center">
                        <LucideIcon name="FileText" className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-[7px] font-extrabold font-mono text-slate-400 mt-1">DOC_A.PDF</span>
                      </div>
                      <div className="p-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-lg flex flex-col items-center">
                        <LucideIcon name="FileText" className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-[7px] font-extrabold font-mono text-slate-400 mt-1">DOC_B.PDF</span>
                      </div>
                    </div>
                    <LucideIcon name="ChevronRight" className="w-4 h-4 text-slate-300" />
                    <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-lg p-2 font-bold font-mono text-[10px] text-red-600 dark:text-red-400 animate-pulse">
                      <LucideIcon name="FileDown" className="w-4 h-4 shrink-0" />
                      <span>COMBINED.PDF</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold flex items-center gap-1">
                      <LucideIcon name="ShieldCheck" className="w-3.5 h-3.5 text-emerald-500" />
                      Offline Object Cloning
                    </span>
                    <span className="font-semibold">Page catalogs synchronized</span>
                  </div>
                </div>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RecentlyAddedTools;
