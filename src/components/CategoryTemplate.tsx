/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Category, Tool } from '../types';
import { CATEGORIES } from '../tools/registry';
import Breadcrumb from './Breadcrumb';
import SEO from './SEO';
import LucideIcon from './LucideIcon';

interface CategoryTemplateProps {
  category: Category;
  tools: Tool[];
  onSelectTool: (toolId: string) => void;
  onNavigateHome: () => void;
  onSelectCategory: (categoryId: string | null) => void;
}

export const CategoryTemplate: React.FC<CategoryTemplateProps> = ({
  category,
  tools,
  onSelectTool,
  onNavigateHome,
  onSelectCategory
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTools = tools.filter(tool =>
    tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const otherCategories = CATEGORIES.filter(cat => cat.id !== category.id).slice(0, 4);

  const breadcrumbItems = [
    { label: 'Home', onClick: onNavigateHome },
    { label: category.name, active: true }
  ];

  // Reusable Category SEO Structure
  const seoTitle = `${category.name} | Free Online Sandboxed Utilities | Utilix`;
  const seoDescription = category.description || `Explore free, secure, and offline-capable ${category.name} in Utilix. 100% browser-side processing, no signups required.`;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in" id="category-template-container">
      {/* Reusable SEO Engine */}
      <SEO title={seoTitle} description={seoDescription} />

      {/* Reusable Breadcrumb Component */}
      <Breadcrumb items={breadcrumbItems} className="mb-6" />

      {/* Category Hero / Title Section */}
      <div className="border-b border-slate-200/60 dark:border-slate-800 pb-8 mb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start md:items-center gap-5">
            <div className={`p-4 rounded-[1.5rem] shrink-0 ${category.color || 'bg-blue-50 dark:bg-blue-950/20'}`}>
              <LucideIcon name={category.iconName} className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-sans font-black text-slate-900 dark:text-white tracking-tight">
                {category.name}
              </h1>
              <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mt-2 max-w-3xl leading-relaxed font-sans">
                {category.description}
              </p>
            </div>
          </div>

          {/* Quick Counter Badge */}
          <div className="self-start md:self-auto px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl text-xs font-bold text-slate-500 dark:text-slate-400 font-mono shadow-xs flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>{tools.length} Active Utilities</span>
          </div>
        </div>

        {/* Localized Category Search filter */}
        {tools.length > 1 && (
          <div className="mt-8 max-w-md relative">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
              <LucideIcon name="Search" className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder={`Search within ${category.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all text-xs md:text-sm font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                aria-label="Clear query"
              >
                <LucideIcon name="X" className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Grid of Tools in Category */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {filteredTools.length > 0 ? (
          filteredTools.map((tool) => (
            <div
              key={tool.id}
              onClick={() => onSelectTool(tool.id)}
              className="group bg-white dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/60 rounded-[2rem] p-6 shadow-xs hover:shadow-xl hover:border-blue-500 dark:hover:border-blue-400 transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1"
              role="link"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelectTool(tool.id)}
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className={`p-3 rounded-2xl ${category.color || 'bg-blue-50'}`}>
                    <LucideIcon name={tool.iconName} className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] tracking-wider uppercase font-bold text-slate-400 dark:text-slate-500 font-mono">
                    {category.name}
                  </span>
                </div>

                <h3 className="font-sans font-black text-slate-900 dark:text-white text-base md:text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                  {tool.name}
                </h3>
                <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-2.5 leading-relaxed line-clamp-3">
                  {tool.description}
                </p>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800/60 mt-6 pt-4 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all font-sans">
                  Open Application
                </span>
                <div className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-600 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/40 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all">
                  <LucideIcon name="ChevronRight" className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="md:col-span-3 text-center py-16 bg-slate-50 dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/50 rounded-[2rem] max-w-xl mx-auto w-full p-8">
            <LucideIcon name="Search" className="w-10 h-10 text-slate-300 mx-auto mb-4" />
            <h3 className="font-sans font-bold text-slate-800 dark:text-slate-200 text-base">No utilities found</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              We couldn't find any tools matching "{searchQuery}" under {category.name}. Check spelling or browse other categories below.
            </p>
          </div>
        )}
      </div>

      {/* Alternative categories browser block */}
      <section className="border-t border-slate-100 dark:border-slate-800 pt-12" aria-labelledby="other-categories-heading">
        <h2 id="other-categories-heading" className="text-lg md:text-xl font-sans font-black text-slate-900 dark:text-white tracking-tight mb-6">
          Browse Other Tool Suites
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {otherCategories.map(cat => (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className="group bg-slate-50 dark:bg-slate-950/30 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-5 hover:border-blue-500 dark:hover:border-blue-400 transition-all duration-300 cursor-pointer flex items-center gap-4"
              role="button"
            >
              <div className={`p-2.5 rounded-xl ${cat.color} shrink-0 group-hover:scale-105 transition-transform duration-300`}>
                <LucideIcon name={cat.iconName} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-sans font-bold text-slate-800 dark:text-slate-200 text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                  Explore full category suite
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default CategoryTemplate;
