/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CATEGORIES, TOOLS } from '../tools/registry';
import { Category, CategoryId } from '../types';
import LucideIcon from './LucideIcon';

interface CategoriesListProps {
  currentCategory: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId | null) => void;
  onSelectTool: (toolId: string) => void;
}

export const CategoriesList: React.FC<CategoriesListProps> = ({
  currentCategory,
  onSelectCategory,
  onSelectTool
}) => {
  const handleCategoryClick = (catId: CategoryId) => {
    // Scroll down to the filtered tools list
    onSelectCategory(catId === currentCategory ? null : catId);
    setTimeout(() => {
      const targetElement = document.getElementById('browse-utilities-heading');
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <section className="py-16 bg-white dark:bg-slate-900" id="categories-section" aria-labelledby="categories-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 id="categories-heading" className="font-sans font-black text-2xl md:text-3xl text-slate-900 dark:text-white tracking-tight">
            Explore Core Utilities
          </h2>
          <p className="font-sans text-sm md:text-base text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
            Choose from our clean toolkits. Every script runs client-side under strict sandboxing, assuring maximum data security.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6" id="categories-grid">
          {CATEGORIES.map((cat) => {
            // Count tools in this category
            const categoryTools = TOOLS.filter((tool) => tool.category === cat.id);
            const toolCount = categoryTools.length;
            const isSelected = currentCategory === cat.id;

            return (
              <div
                key={cat.id}
                onClick={() => handleCategoryClick(cat.id)}
                className={`group border rounded-[2rem] p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1 ${
                  isSelected
                    ? 'border-blue-500 dark:border-blue-400 bg-blue-500/[0.04] dark:bg-blue-400/[0.02] shadow-xl shadow-blue-500/5 ring-1 ring-blue-500 dark:ring-blue-400'
                    : 'border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/30 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xl hover:shadow-slate-200/40 dark:hover:shadow-none'
                }`}
                role="button"
                aria-pressed={isSelected}
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleCategoryClick(cat.id)}
              >
                <div>
                  <div className={`p-3.5 rounded-2xl w-12 h-12 flex items-center justify-center shrink-0 mb-5 transition-all duration-300 group-hover:scale-105 group-hover:shadow-md ${cat.color}`}>
                    <LucideIcon name={cat.iconName} className="w-5 h-5" />
                  </div>
                  <h3 className="font-sans font-black text-slate-900 dark:text-white text-base group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                    {cat.name}
                  </h3>
                  <p className="font-sans text-xs text-slate-400 dark:text-slate-500 mt-2.5 leading-relaxed line-clamp-3">
                    {cat.description}
                  </p>
                </div>

                {/* Footer status inside category card */}
                <div className="border-t border-slate-100 dark:border-slate-800/60 mt-5 pt-3.5 flex items-center justify-between">
                  <span className="text-[10px] tracking-wider uppercase bg-slate-100 dark:bg-slate-950/80 text-slate-500 dark:text-slate-400 px-2.5 py-1 rounded-lg font-mono font-bold border border-slate-200/10 dark:border-white/5 shadow-xs">
                    {toolCount === 0 ? 'Foundation' : `${toolCount} Active Tool${toolCount > 1 ? 's' : ''}`}
                  </span>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-300 dark:text-slate-700 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/40 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all">
                    <LucideIcon name="ChevronRight" className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoriesList;
