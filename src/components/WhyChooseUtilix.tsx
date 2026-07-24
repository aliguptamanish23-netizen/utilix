/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import LucideIcon from './LucideIcon';

export const WhyChooseUtilix: React.FC = () => {
  const comparison = [
    {
      feature: "Processing Location",
      utilix: "Local (Inside Browser Sandboxed CPU)",
      others: "Remote Servers (Uploads required)",
      supported: true
    },
    {
      feature: "Data Safety & Security",
      utilix: "Absolute (0 bytes transferred)",
      others: "Vulnerable (Logs kept on third-party logs)",
      supported: true
    },
    {
      feature: "Advertising & Trackers",
      utilix: "Zero (No intrusive popups or retargeting)",
      others: "Excessive (Loaded with cookie scripts)",
      supported: true
    },
    {
      feature: "Internet Offline Access",
      utilix: "Fully Supported (Works without connection)",
      others: "Fails (Needs persistent server connection)",
      supported: true
    },
    {
      feature: "Tool Run Latency",
      utilix: "Instantaneous (0ms network cost)",
      others: "Variable (150ms - 2000ms ping dependent)",
      supported: true
    }
  ];

  return (
    <section className="py-20 md:py-28 bg-slate-50 dark:bg-slate-950/20 border-t border-slate-200/40 dark:border-slate-800/60" id="why-choose-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest bg-blue-50 dark:bg-blue-950/40 px-3.5 py-1.5 rounded-full border border-blue-100/50 dark:border-blue-900/30">
            Engineered Differently
          </span>
          <h2 className="font-sans font-black text-3xl md:text-4xl text-slate-900 dark:text-white tracking-tight mt-6">
            Why Choose Utilix?
          </h2>
          <p className="font-sans text-sm md:text-base text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
            Utilix is not just another utility index. We have redesigned basic web computation from the ground up to protect user integrity.
          </p>
        </div>

        {/* Dynamic Comparison Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Key pillars */}
          <div className="space-y-6">
            <div className="flex gap-4 p-5 bg-white dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/60 rounded-[1.5rem] shadow-xs">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl h-11 w-11 flex items-center justify-center shrink-0">
                <LucideIcon name="ShieldAlert" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-black text-slate-900 dark:text-white text-base">Privacy-First Architecture</h3>
                <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-1.5 leading-relaxed">
                  Your inputs never touch our systems. All hashes, encodings, and calculations happen strictly inside your browser window.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-5 bg-white dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/60 rounded-[1.5rem] shadow-xs">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-xl h-11 w-11 flex items-center justify-center shrink-0">
                <LucideIcon name="Layers" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-black text-slate-900 dark:text-white text-base">No Registration, No Paywalls</h3>
                <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-1.5 leading-relaxed">
                  All utilities are fully loaded at once. Absolutely no dynamic tiering, limits, popups, or premium memberships.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-5 bg-white dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/60 rounded-[1.5rem] shadow-xs">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl h-11 w-11 flex items-center justify-center shrink-0">
                <LucideIcon name="Compass" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-black text-slate-900 dark:text-white text-base">Extensible Open Foundation</h3>
                <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 mt-1.5 leading-relaxed">
                  Engineered with an isolated registry schema so developers can integrate any custom browser-based script with auto-generated interfaces.
                </p>
              </div>
            </div>
          </div>

          {/* SaaS Comparison Table Card */}
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
            <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg mb-6">Structural Comparison</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {comparison.map((item, idx) => (
                <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="font-sans font-extrabold text-xs md:text-sm text-slate-900 dark:text-white">
                    {item.feature}
                  </div>
                  <div className="flex flex-col sm:items-end text-xs font-medium">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <LucideIcon name="CheckCircle2" className="w-3.5 h-3.5" />
                      {item.utilix}
                    </span>
                    <span className="text-slate-400 dark:text-slate-600 mt-0.5">
                      vs {item.others}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUtilix;
