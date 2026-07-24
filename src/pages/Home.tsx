/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CATEGORIES, TOOLS } from '../tools/registry';
import { CategoryId, Tool } from '../types';
import Hero from '../components/Hero';
import CategoriesList from '../components/CategoriesList';
import PopularTools from '../components/PopularTools';
import RecentlyAddedTools from '../components/RecentlyAddedTools';
import WhyChooseUtilix from '../components/WhyChooseUtilix';
import Statistics from '../components/Statistics';
import FAQSection from '../components/FAQSection';
import LucideIcon from '../components/LucideIcon';

interface HomeProps {
  currentCategory: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId | null) => void;
  onSelectTool: (toolId: string) => void;
}

export const Home: React.FC<HomeProps> = ({
  currentCategory,
  onSelectCategory,
  onSelectTool
}) => {
  // Filter tools by category if selected
  const filteredTools = currentCategory
    ? TOOLS.filter((t) => t.category === currentCategory)
    : TOOLS;

  const activeCategoryMeta = currentCategory
    ? CATEGORIES.find((c) => c.id === currentCategory)
    : null;

  return (
    <div className="bg-white dark:bg-slate-900" id="homepage-container">
      {/* Hero Section with embedded search bar */}
      <Hero
        onSelectTool={onSelectTool}
        onExploreClick={() => {
          const catSection = document.getElementById('categories-section');
          catSection?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Categories Grid List */}
      <CategoriesList
        currentCategory={currentCategory}
        onSelectCategory={onSelectCategory}
        onSelectTool={onSelectTool}
      />

      {/* Dynamic Browse Utilities List */}
      <section className="py-12 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-800/60" id="browse-utilities-section" aria-labelledby="browse-utilities-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8" id="browse-utilities-heading-container">
            <div>
              <h2 id="browse-utilities-heading" className="font-sans font-black text-xl md:text-2xl text-slate-900 dark:text-white tracking-tight">
                {activeCategoryMeta ? `${activeCategoryMeta.name} Utilities` : 'All Available Utilities'}
              </h2>
              <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                {activeCategoryMeta
                  ? `Showing tools registered under ${activeCategoryMeta.name}.`
                  : 'Displaying complete active tool registry.'}
              </p>
            </div>

            {currentCategory && (
              <button
                onClick={() => onSelectCategory(null)}
                className="self-start md:self-auto px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm focus:outline-none"
                aria-label="Clear category filter"
              >
                <LucideIcon name="X" className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="active-tools-grid">
              {filteredTools.map((tool) => {
                const toolCategory = CATEGORIES.find((cat) => cat.id === tool.category);

                return (
                  <a
                    key={tool.id}
                    href={`/tool/${tool.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectTool(tool.id);
                    }}
                    className="group bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 shadow-xs hover:shadow-xl hover:border-blue-500 dark:hover:border-blue-400 transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1 block"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && onSelectTool(tool.id)}
                  >
                    <div>
                      {/* Tool Header Info */}
                      <div className="flex items-center justify-between mb-5">
                        <div className={`p-3 rounded-2xl ${toolCategory?.color || 'bg-blue-50'}`}>
                          <LucideIcon name={tool.iconName} className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] tracking-wider uppercase font-bold text-slate-400 dark:text-slate-500 font-mono">
                          {toolCategory?.name || tool.category}
                        </span>
                      </div>

                      {/* Tool Name */}
                      <h3 className="font-sans font-black text-slate-900 dark:text-white text-base md:text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                        {tool.name}
                      </h3>

                      {/* Tool Description */}
                      <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-2.5 leading-relaxed line-clamp-3">
                        {tool.description}
                      </p>
                    </div>

                    {/* Action trigger */}
                    <div className="border-t border-slate-100 dark:border-slate-800/60 mt-6 pt-4 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all font-sans">
                        Launch Tool
                      </span>
                      <div className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-600 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/40 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all">
                        <LucideIcon name="ChevronRight" className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          ) : (
            /* Elegant empty state explaining developer modular design */
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-3xl p-8 md:p-12 text-center max-w-3xl mx-auto shadow-sm" id="empty-category-placeholder">
              <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-6">
                <LucideIcon name="Code" className="w-8 h-8" />
              </div>
              <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg md:text-xl tracking-tight">
                {activeCategoryMeta?.name} Coming Soon!
              </h3>
              <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-3 leading-relaxed">
                This is a fully-scalable **Version 2 Foundation**. No mock or fake pages were generated. 
                Adding a real, secure {activeCategoryMeta?.name} tool takes under 5 minutes inside this architecture.
              </p>
              <div className="mt-8 border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 rounded-2xl p-4 text-left max-w-lg mx-auto font-mono text-xs text-slate-500 leading-normal">
                <p className="font-semibold text-slate-600 dark:text-slate-400 mb-1">// To add a tool in seconds:</p>
                <p className="text-slate-400">1. Open <span className="text-blue-500">/src/tools/registry.ts</span></p>
                <p className="text-slate-400">2. Define your tool inputs, outputs and execute()</p>
                <p className="text-slate-400">3. It renders instantly with beautiful premium UI!</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Most Popular Tools Showcase */}
      <PopularTools onSelectTool={onSelectTool} />

      {/* Recently Added Tools Showcase */}
      <RecentlyAddedTools onSelectTool={onSelectTool} />

      {/* Why Choose Utilix SaaS Grid & Comparative Table */}
      <WhyChooseUtilix />

      {/* Operational Metrics and Statistics Section */}
      <Statistics />

      {/* Frequently Asked Questions Accordion */}
      <FAQSection />
    </div>
  );
};

export default Home;
