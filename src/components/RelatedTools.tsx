/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Tool } from '../types';
import { CATEGORIES } from '../tools/registry';
import LucideIcon from './LucideIcon';

interface RelatedToolsProps {
  relatedTools: Tool[];
  onSelectTool: (toolId: string) => void;
  title?: string;
  className?: string;
}

export const RelatedTools: React.FC<RelatedToolsProps> = ({
  relatedTools,
  onSelectTool,
  title = "Related Utilities",
  className = ''
}) => {
  if (!relatedTools || relatedTools.length === 0) return null;

  return (
    <section className={`space-y-6 ${className}`} aria-labelledby="related-tools-title" id="reusable-related-tools">
      <h2 
        id="related-tools-title" 
        className="text-xl md:text-2xl font-sans font-black text-slate-900 dark:text-white tracking-tight mb-6 flex items-center gap-2.5"
      >
        <div className="p-1.5 rounded-lg bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
          <LucideIcon name="Sparkles" className="w-5 h-5 animate-pulse" />
        </div>
        <span>{title}</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="related-tools-grid">
        {relatedTools.map((relTool) => {
          const relCategory = CATEGORIES.find((c) => c.id === relTool.category);
          return (
            <div
              key={relTool.id}
              onClick={() => onSelectTool(relTool.id)}
              className="group bg-white dark:bg-slate-900/40 border border-slate-200/70 dark:border-slate-800/60 rounded-2xl p-5 hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-xl hover:shadow-slate-200/40 dark:hover:shadow-none transition-all duration-300 cursor-pointer flex gap-4 items-center hover:-translate-y-0.5"
              role="link"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelectTool(relTool.id)}
            >
              <div className={`p-3 rounded-xl ${relCategory?.color || 'bg-slate-100 dark:bg-slate-800'} shrink-0 group-hover:scale-105 transition-all duration-300 shadow-xs group-hover:shadow-sm`}>
                <LucideIcon name={relTool.iconName} className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-sans font-black text-slate-800 dark:text-slate-200 text-sm md:text-base group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                  {relTool.name}
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-1 font-sans leading-relaxed">
                  {relTool.description}
                </p>
              </div>
              <div className="w-7 h-7 rounded-full flex items-center justify-center bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/40 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all shrink-0">
                <LucideIcon name="ChevronRight" className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default RelatedTools;
