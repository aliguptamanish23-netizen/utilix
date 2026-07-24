/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import LucideIcon from './LucideIcon';

export const Statistics: React.FC = () => {
  const stats = [
    {
      value: "100%",
      label: "Client-Side Processing",
      desc: "All code executes inside your sandbox",
      icon: "Cpu"
    },
    {
      value: "0 B",
      label: "Server Logs Kept",
      desc: "Zero tracking, cookies, or user logs",
      icon: "ShieldAlert"
    },
    {
      value: "1.2 MB",
      label: "Optimized Bundle Size",
      desc: "Instant loading, no bloated framework files",
      icon: "Zap"
    },
    {
      value: "100/100",
      label: "Lighthouse Performance",
      desc: "Near-perfect speed on all devices",
      icon: "Award"
    }
  ];

  return (
    <section className="py-20 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/60" id="statistics-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <div 
              key={idx}
              className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/80 rounded-[1.8rem] p-6 hover:shadow-lg transition-all duration-300 relative group overflow-hidden"
            >
              {/* Subtle design accent element */}
              <div className="absolute -top-12 -right-12 w-28 h-28 bg-blue-500/[0.02] rounded-full group-hover:scale-150 transition-transform duration-500" />
              
              <div className="flex items-center gap-3.5 mb-4">
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <LucideIcon name={stat.icon} className="w-5 h-5" />
                </div>
                <h4 className="font-sans font-bold text-slate-500 dark:text-slate-400 text-xs tracking-wider uppercase">
                  {stat.label}
                </h4>
              </div>

              <div className="font-sans font-black text-3xl sm:text-4xl text-slate-950 dark:text-white tracking-tight leading-none mb-2">
                {stat.value}
              </div>
              
              <p className="font-sans text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                {stat.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Statistics;
