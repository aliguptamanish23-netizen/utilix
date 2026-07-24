/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import LucideIcon from './LucideIcon';

interface FAQItem {
  q: string;
  a: string;
}

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs: FAQItem[] = [
    {
      q: 'How does Utilix operate completely in-browser?',
      a: 'Utilix tools are written in highly optimized, native client-side JavaScript. When you load a tool page, the script executes inside your browser sandbox on your CPU, completely bypassing the need to upload files or strings to a cloud backend.'
    },
    {
      q: 'Are there any tracking cookies, accounts, or fees?',
      a: 'No. Utilix is 100% free with no account registrations, subscription models, or invasive advertising networks. We use local browser storage purely to remember your theme choice (Dark/Light mode).'
    },
    {
      q: 'How can developers submit new browser utilities to Utilix?',
      a: 'Utilix was engineered to be future-proof. Adding a tool is as simple as creating a JSON-like schema specifying input types (text, numbers, files, colors), output types (stats, code blocks, color panels), and a pure JS execution function. The platform automatically handles forms, responsive styles, copy/reset tasks, and FAQs.'
    },
    {
      q: 'Will offline-mode work with Utilix?',
      a: 'Yes, because our tools run purely in-browser. Once loaded, you can disconnect from the internet and continue using the converters, text analyzers, and password generators with full functionality and privacy.'
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-white dark:bg-slate-900" id="faq-section" aria-labelledby="homepage-faq-heading">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 id="homepage-faq-heading" className="font-sans font-black text-2xl md:text-3xl text-slate-900 dark:text-white tracking-tight">
            Common Inquiries
          </h2>
          <p className="font-sans text-sm md:text-base text-slate-500 dark:text-slate-400 mt-3">
            Everything you need to know about our browser tools, privacy policies, and architecture.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-slate-50 dark:bg-slate-950/20 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left font-sans font-extrabold text-slate-800 dark:text-slate-200 text-sm md:text-base hover:bg-slate-100/50 dark:hover:bg-slate-800/20 transition-colors focus:outline-none cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <LucideIcon
                    name="ChevronRight"
                    className={`w-4 h-4 text-slate-400 transform transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-sans border-t border-slate-100 dark:border-slate-800/40">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
