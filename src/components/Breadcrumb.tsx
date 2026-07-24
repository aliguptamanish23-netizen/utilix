/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import LucideIcon from './LucideIcon';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
  active?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className = '' }) => {
  return (
    <nav 
      aria-label="Breadcrumb" 
      className={`flex flex-wrap items-center gap-2 text-xs md:text-sm text-slate-500 dark:text-slate-400 font-sans ${className}`}
      id="reusable-breadcrumb"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;

        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <LucideIcon 
                name="ChevronRight" 
                className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0" 
                aria-hidden="true"
              />
            )}
            {item.onClick && !isLast && !item.active ? (
              <button
                onClick={item.onClick}
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-semibold cursor-pointer focus:outline-none focus:underline"
              >
                {item.label}
              </button>
            ) : (
              <span 
                className={`truncate max-w-[180px] md:max-w-none ${
                  isLast || item.active 
                    ? 'text-slate-900 dark:text-slate-200 font-bold' 
                    : 'font-semibold'
                }`}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
