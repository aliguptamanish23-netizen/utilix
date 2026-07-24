/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CATEGORIES } from '../tools/registry';
import { CategoryId } from '../types';
import LucideIcon from './LucideIcon';

interface HeaderProps {
  currentCategory: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId | null) => void;
  onNavigateHome: () => void;
  activeToolId: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  currentCategory,
  onSelectCategory,
  onNavigateHome,
  activeToolId
}) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('utilix-theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('utilix-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('utilix-theme', 'light');
    }
  }, [isDarkMode]);

  const handleCategoryClick = (id: CategoryId | null) => {
    onSelectCategory(id);
    setIsCategoryDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleSearchTrigger = () => {
    // Scroll to search or focus it if on homepage
    onNavigateHome();
    setTimeout(() => {
      const searchInput = document.querySelector('input[role="combobox"]') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={onNavigateHome}
          className="flex items-center gap-2.5 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 rounded-lg p-1"
          aria-label="Utilix Home"
          id="logo-button"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 flex items-center justify-center text-white shadow-md shadow-blue-500/10 group-hover:scale-105 transition-transform">
            <LucideIcon name="Cpu" className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="font-sans font-extrabold text-xl tracking-tight text-slate-900 dark:text-white block leading-none">
              Utilix
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans tracking-wide block mt-0.5 font-medium uppercase">
              Free Utilities
            </span>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5" aria-label="Primary Navigation">
          <button
            onClick={onNavigateHome}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              !activeToolId && !currentCategory
                ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40'
            }`}
          >
            Home
          </button>

          {/* Categories Dropdown Container */}
          <div className="relative">
            <button
              onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
              onKeyDown={(e) => e.key === 'Escape' && setIsCategoryDropdownOpen(false)}
              aria-haspopup="true"
              aria-expanded={isCategoryDropdownOpen}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                currentCategory
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <span>Categories</span>
              <LucideIcon
                name="ChevronRight"
                className={`w-3.5 h-3.5 transition-transform duration-200 rotate-90`}
              />
            </button>

            {isCategoryDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setIsCategoryDropdownOpen(false)}
                />
                <div className="absolute top-full left-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-40 p-2 grid grid-cols-1 gap-1 max-h-[450px] overflow-y-auto">
                  <button
                    onClick={() => handleCategoryClick(null)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide uppercase ${
                      !currentCategory
                        ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/25'
                        : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
                    }`}
                  >
                    All Categories
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat.id)}
                      className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                        currentCategory === cat.id
                          ? 'bg-blue-50/80 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg ${cat.color} shrink-0`}>
                        <LucideIcon name={cat.iconName} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold leading-none">{cat.name}</div>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{cat.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            onClick={handleSearchTrigger}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center gap-1.5 cursor-pointer"
            aria-label="Search Tools"
          >
            <LucideIcon name="Search" className="w-4 h-4" />
            <span>Search</span>
          </button>
        </nav>

        {/* Global Controls */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-950 dark:hover:text-white transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            aria-label={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            id="theme-toggle"
          >
            {isDarkMode ? (
              <LucideIcon name="Sun" className="w-4 h-4" />
            ) : (
              <LucideIcon name="Moon" className="w-4 h-4" />
            )}
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 md:hidden transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            aria-label="Toggle menu"
            id="mobile-menu-toggle"
          >
            {isMobileMenuOpen ? (
              <LucideIcon name="X" className="w-4 h-4" />
            ) : (
              <LucideIcon name="Menu" className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3 shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="space-y-1">
            <button
              onClick={() => {
                onNavigateHome();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40"
            >
              Home
            </button>
            <button
              onClick={() => {
                handleSearchTrigger();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center gap-2"
            >
              <LucideIcon name="Search" className="w-4 h-4 text-slate-400" />
              <span>Global Search</span>
            </button>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="text-xs font-bold text-slate-400 dark:text-slate-500 px-3 mb-2 uppercase tracking-wide">
              Categories
            </div>
            <div className="grid grid-cols-1 gap-1">
              <button
                onClick={() => handleCategoryClick(null)}
                className={`text-left px-3 py-2 rounded-xl text-xs font-bold uppercase ${
                  !currentCategory
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                All Tools
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`text-left flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                    currentCategory === cat.id
                      ? 'bg-blue-50/80 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${cat.color}`}>
                    <LucideIcon name={cat.iconName} className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-medium">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
