/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TOOLS } from '../tools/registry';
import LucideIcon from './LucideIcon';

interface PopularToolsProps {
  onSelectTool: (toolId: string) => void;
}

export const PopularTools: React.FC<PopularToolsProps> = ({ onSelectTool }) => {
  // We can pick our core tools as popular
  const popularIds = ['password-generator', 'text-analyzer'];
  const popularList = TOOLS.filter(t => popularIds.includes(t.id));

  return (
    <section className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800/60" id="popular-tools-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-950/40 px-3.5 py-1.5 rounded-full border border-indigo-100/50 dark:border-indigo-900/30">
              Community Favorites
            </span>
            <h2 className="font-sans font-black text-3xl md:text-4xl text-slate-900 dark:text-white tracking-tight mt-6">
              Most Popular Utilities
            </h2>
            <p className="font-sans text-sm text-slate-500 dark:text-slate-400 mt-3 max-w-2xl">
              These client-side utilities handle hundreds of thousands of local operations every day. Real-time processing guarantees complete privacy.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {popularList.map(tool => (
            <a
              key={tool.id}
              href={`/tool/${tool.id}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectTool(tool.id);
              }}
              className="group bg-slate-50 dark:bg-slate-950/30 border border-slate-200/60 dark:border-slate-800/60 rounded-[2rem] p-8 shadow-xs hover:shadow-xl hover:border-indigo-500 dark:hover:border-indigo-400 transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1 block"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelectTool(tool.id)}
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                    <LucideIcon name={tool.iconName} className="w-6 h-6" />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-100/50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-extrabold uppercase rounded-full tracking-wider">
                    <LucideIcon name="Flame" className="w-3 h-3 text-orange-500 animate-pulse" />
                    <span>Popular</span>
                  </div>
                </div>

                <h3 className="font-sans font-black text-slate-900 dark:text-white text-xl group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                  {tool.name}
                </h3>
                <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-3 leading-relaxed">
                  {tool.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {tool.inputs.map(input => (
                    <span key={input.id} className="text-[10px] font-bold font-mono text-slate-400 bg-white dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/40 px-2 py-0.5 rounded-md">
                      {input.label.split(' ')[0]}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200/60 dark:border-slate-800/40 mt-8 pt-4 flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 font-sans group-hover:underline">
                  Launch Local Application
                </span>
                <div className="p-2 rounded-xl bg-white dark:bg-slate-900 text-slate-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shadow-xs transition-all">
                  <LucideIcon name="ArrowRight" className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularTools;
