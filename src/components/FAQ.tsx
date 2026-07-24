/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import LucideIcon from './LucideIcon';

export interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  faqList: FAQItem[];
  title?: string;
  className?: string;
}

export const FAQ: React.FC<FAQProps> = ({ 
  faqList, 
  title = "Frequently Asked Questions", 
  className = '' 
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!faqList || faqList.length === 0) return null;

  return (
    <section className={`space-y-6 ${className}`} aria-labelledby="faq-component-title" id="reusable-faq">
      <h2 
        id="faq-component-title" 
        className="text-xl md:text-2xl font-sans font-black text-slate-900 dark:text-white tracking-tight mb-6 flex items-center gap-2.5"
      >
        <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
          <LucideIcon name="BookOpen" className="w-5 h-5" />
        </div>
        <span>{title}</span>
      </h2>
      
      <div className="space-y-3.5 max-w-4xl">
        {faqList.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className="bg-white dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl transition-all duration-300 overflow-hidden hover:border-slate-300 dark:hover:border-slate-700"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full px-5 py-4.5 flex items-center justify-between text-left font-sans font-bold text-slate-800 dark:text-slate-200 text-sm md:text-base hover:bg-slate-50/50 dark:hover:bg-slate-800/10 focus:outline-none transition-colors cursor-pointer"
                aria-expanded={isOpen}
              >
                <span>{item.question}</span>
                <div className={`p-1 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-90 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400' : ''}`}>
                  <LucideIcon name="ChevronRight" className="w-4 h-4" />
                </div>
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-2 text-xs md:text-sm text-slate-500 dark:text-slate-400 font-sans leading-relaxed border-t border-slate-50 dark:border-slate-800/40 animate-fade-in">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FAQ;
