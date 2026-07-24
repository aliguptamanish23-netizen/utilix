/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React from 'react';
import LucideIcon from './LucideIcon';

export const Features: React.FC = () => {
  const points = [
    {
      icon: 'ShieldCheck',
      title: '100% Privacy Guaranteed',
      desc: 'All tools operate entirely client-side within your browser. Your sensitive input text, files, and data are never sent to any server.',
      color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20'
    },
    {
      icon: 'Zap',
      title: 'Instant Execution Speed',
      desc: 'No network request round-trips. Formulas, hashes, and transformations execute instantly using highly optimized native Web APIs.',
      color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20'
    },
    {
      icon: 'Monitor',
      title: 'Clean Google-quality UI',
      desc: 'Carefully spaced, responsive layout that conforms to any desktop, tablet, or phone screen. Zero heavy frameworks or slow overlays.',
      color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/20'
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-slate-50 dark:bg-slate-950 border-t border-b border-slate-100 dark:border-slate-900" id="features-section" aria-labelledby="features-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 id="features-heading" className="font-sans font-black text-2xl md:text-3xl text-slate-900 dark:text-white tracking-tight">
            Designed for Speed. Engineered for Privacy.
          </h2>
          <p className="font-sans text-sm md:text-base text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
            Utilix matches premium SaaS designs to deliver lightning-fast, secure online tools that just work, without the typical ad bloating or trackers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="features-grid">
          {points.map((pt, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col gap-4 hover:scale-[1.01]"
            >
              <div className={`p-3 rounded-2xl w-12 h-12 flex items-center justify-center shrink-0 ${pt.color}`}>
                <LucideIcon name={pt.icon} className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-slate-900 dark:text-white text-base md:text-lg leading-snug">
                  {pt.title}
                </h3>
                <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-2.5 leading-relaxed">
                  {pt.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
