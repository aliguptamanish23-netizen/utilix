/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { TOOLS } from '../tools/registry';
import { Tool } from '../types';
import LucideIcon from './LucideIcon';

interface SearchBarProps {
  onSelectTool: (toolId: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSelectTool,
  placeholder = 'Search free online tools... (e.g. counter, password, color)',
  className = ''
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Tool[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }

    const lowerQuery = query.toLowerCase();
    const filtered = TOOLS.filter(
      (tool) =>
        tool.name.toLowerCase().includes(lowerQuery) ||
        tool.description.toLowerCase().includes(lowerQuery) ||
        tool.category.toLowerCase().includes(lowerQuery)
    );
    setResults(filtered);
    setActiveIndex(0);
  }, [query]);

  // Click outside to close results
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < results.length) {
        handleSelect(results[activeIndex].id);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleSelect = (toolId: string) => {
    onSelectTool(toolId);
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
  };

  return (
    <div ref={containerRef} className={`relative w-full max-w-2xl mx-auto ${className}`} id="global-search-container">
      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
          <LucideIcon name="Search" className="w-5 h-5" />
        </div>
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls="search-results-list"
          aria-activedescendant={activeIndex >= 0 ? `search-item-${activeIndex}` : undefined}
          aria-label="Search all tools"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm focus:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all font-sans text-base"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
              inputRef.current?.focus();
            }}
            className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            aria-label="Clear search input"
          >
            <LucideIcon name="X" className="w-5 h-5" />
          </button>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <ul
          id="search-results-list"
          role="listbox"
          className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-h-96 overflow-y-auto overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/60"
        >
          {results.map((tool, idx) => (
            <li
              id={`search-item-${idx}`}
              role="option"
              aria-selected={idx === activeIndex}
              key={tool.id}
              onClick={() => handleSelect(tool.id)}
              onMouseEnter={() => setActiveIndex(idx)}
              className={`flex items-center gap-4 px-5 py-4 cursor-pointer transition-colors ${
                idx === activeIndex
                  ? 'bg-slate-50 dark:bg-slate-800/50'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/20'
              }`}
            >
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 shrink-0">
                <LucideIcon name={tool.iconName} className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate font-sans text-sm md:text-base">
                    {tool.name}
                  </span>
                  <span className="text-[10px] tracking-wider uppercase bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full font-mono font-medium">
                    {tool.category}
                  </span>
                </div>
                <p className="text-xs md:text-sm text-slate-400 dark:text-slate-500 truncate font-sans mt-0.5">
                  {tool.description}
                </p>
              </div>
              <LucideIcon name="ChevronRight" className="w-4 h-4 text-slate-300 dark:text-slate-600" />
            </li>
          ))}
        </ul>
      )}

      {isOpen && query.trim() !== '' && results.length === 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl px-6 py-8 text-center text-slate-500 dark:text-slate-400">
          <LucideIcon name="Info" className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
          <p className="font-sans font-medium text-slate-700 dark:text-slate-300">No tools found matching "{query}"</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Try searching for other categories or keywords.</p>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
