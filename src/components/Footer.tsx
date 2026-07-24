/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CATEGORIES, TOOLS } from '../tools/registry';
import { CategoryId } from '../types';
import LucideIcon from './LucideIcon';

interface FooterProps {
  onSelectCategory: (categoryId: CategoryId | null) => void;
  onSelectTool: (toolId: string) => void;
  onNavigateHome: () => void;
  activePolicyPage?: 'about' | 'privacy' | 'terms' | 'contact' | 'disclaimer' | 'sitemap' | null;
  onSelectPolicyPage?: (page: 'about' | 'privacy' | 'terms' | 'contact' | 'disclaimer' | 'sitemap' | null) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onSelectTool,
  onNavigateHome,
  activePolicyPage = null,
  onSelectPolicyPage
}) => {
  const currentYear = new Date().getFullYear();

  const handleCategoryClick = (catId: CategoryId) => {
    onSelectCategory(catId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToolClick = (toolId: string) => {
    onSelectTool(toolId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePolicyClick = (page: 'about' | 'privacy' | 'terms' | 'contact' | 'disclaimer' | 'sitemap' | null) => {
    if (onSelectPolicyPage) {
      onSelectPolicyPage(page);
    }
  };

  // Content render helper for modals
  const renderPageContent = () => {
    switch (activePolicyPage) {
      case 'about':
        return (
          <div className="space-y-4 text-slate-600 dark:text-slate-300">
            <h3 className="text-xl font-sans font-black text-slate-900 dark:text-white">About Utilix</h3>
            <p className="text-sm leading-relaxed">
              Utilix is an independent, non-profit global registry of web utilities engineered to return privacy and speed to the web utility space. Our tools operate 100% locally on your computer’s CPU inside safe web-sandbox processes.
            </p>
            <p className="text-sm leading-relaxed">
              Typical web tools load dozens of ad scripts, trackers, and demand server uploads. Utilix utilizes modern vanilla Javascript, native Web Crypto APIs, and HTML5 canvases to completely bypass external data hops.
            </p>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex gap-3">
              <LucideIcon name="Cpu" className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-500 leading-normal">
                <strong>Local sandbox verification:</strong> Open your browser's Developer Tools Network tab, trigger any function, and verify that 0 packets are transmitted.
              </p>
            </div>
          </div>
        );
      case 'privacy':
        return (
          <div className="space-y-4 text-slate-600 dark:text-slate-300">
            <h3 className="text-xl font-sans font-black text-slate-900 dark:text-white">Privacy & Cookie Policy</h3>
            <p className="text-sm leading-relaxed">
              Your privacy is physically protected by our architecture, not just legally promised. We keep <strong>zero serverside databases</strong>, log zero IP addresses, and write zero tracking scripts.
            </p>
            <ul className="list-disc pl-5 text-sm space-y-2">
              <li><strong>Zero Cloud Uploads:</strong> Text, code, and color values remain in browser memory.</li>
              <li><strong>Zero Analytical Trackers:</strong> No Google Analytics or third-party tracking embeds.</li>
              <li><strong>Strict Local Storage:</strong> We use your browser's local state only to remember visual preferences (like Light/Dark themes).</li>
            </ul>
            <p className="text-sm leading-relaxed text-slate-500">
              We comply strictly with GDPR, CCPA, and COPPA mandates by ensuring no data leaves your control.
            </p>
          </div>
        );
      case 'terms':
        return (
          <div className="space-y-4 text-slate-600 dark:text-slate-300">
            <h3 className="text-xl font-sans font-black text-slate-900 dark:text-white">Terms of Service</h3>
            <p className="text-sm leading-relaxed">
              By accessing and utilizing the tools on Utilix, you agree to these clear and direct terms:
            </p>
            <ul className="list-disc pl-5 text-sm space-y-2">
              <li><strong>Free of Charge:</strong> Utilix is completely free to use for both personal and commercial tasks.</li>
              <li><strong>No Modifications:</strong> You must not attempt to load malicious packages or inject telemetry into our registry framework.</li>
              <li><strong>As-Is warranty:</strong> Tools are provided "as is" without warranty of any kind. You are solely responsible for verifying sensitive cryptographic or structural outputs.</li>
            </ul>
          </div>
        );
      case 'contact':
        return (
          <div className="space-y-4 text-slate-600 dark:text-slate-300">
            <h3 className="text-xl font-sans font-black text-slate-900 dark:text-white">Contact & Support</h3>
            <p className="text-sm leading-relaxed">
              Have questions, security audit feedback, or want to contribute a custom browser tool to our open index?
            </p>
            <div className="space-y-3 mt-4">
              <div className="flex items-center gap-3 text-sm">
                <LucideIcon name="Mail" className="w-4 h-4 text-blue-500" />
                <span>support@utilix.org</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <LucideIcon name="Github" className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <span>github.com/utilix-org/registry</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
              We respond to developer registry submissions and security audits within 24 business hours.
            </p>
          </div>
        );
      case 'disclaimer':
        return (
          <div className="space-y-4 text-slate-600 dark:text-slate-300">
            <h3 className="text-xl font-sans font-black text-slate-900 dark:text-white">Disclaimer</h3>
            <p className="text-sm leading-relaxed">
              All outputs and files generated by Utilix tools are produced mathematically by standard library implementations in your local runtime environment.
            </p>
            <p className="text-sm leading-relaxed">
              While we make extreme efforts to test, audit, and refine every single script in our registry for mathematical accuracy (such as cryptographically safe entropy counters), we are not liable for any security, text, or formatting errors arising from the use of our generated outputs.
            </p>
          </div>
        );
      case 'sitemap':
        return (
          <div className="space-y-6 text-slate-600 dark:text-slate-300">
            <div>
              <h3 className="text-xl font-sans font-black text-slate-900 dark:text-white mb-2">Utilix Sitemap</h3>
              <p className="text-xs text-slate-500">Fully indexable structural list of active categories and tools.</p>
            </div>
            
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 border-t border-slate-100 dark:border-slate-800 pt-4">
              {CATEGORIES.map(cat => {
                const catTools = TOOLS.filter(t => t.category === cat.id);
                return (
                  <div key={cat.id} className="space-y-1">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <LucideIcon name={cat.iconName} className="w-3.5 h-3.5 text-blue-500" />
                      {cat.name}
                    </h4>
                    <ul className="pl-5 space-y-1">
                      {catTools.map(t => (
                        <li key={t.id}>
                          <a
                            href={`/tool/${t.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectTool(t.id);
                              handlePolicyClick(null);
                            }}
                            className="text-xs text-blue-600 dark:text-blue-400 hover:underline text-left cursor-pointer block"
                          >
                            {t.name}
                          </a>
                        </li>
                      ))}
                      {catTools.length === 0 && (
                        <li className="text-xs text-slate-400 italic font-mono">Registry open for new tools</li>
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 font-sans" id="footer-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 pb-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="flex items-center gap-2.5 text-left group focus:outline-none focus:ring-2 focus:ring-blue-500/20 rounded-lg max-w-max block"
              aria-label="Utilix Home"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 flex items-center justify-center text-white shadow-md">
                  <LucideIcon name="Cpu" className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-extrabold text-xl tracking-tight text-white block leading-none">
                    Utilix
                  </span>
                  <span className="text-[10px] text-slate-500 font-bold tracking-wide block mt-1 uppercase">
                    Free Utilities
                  </span>
                </div>
              </div>
            </a>
            <p className="text-xs md:text-sm text-slate-400 leading-relaxed max-w-sm">
              Free, secure, online utilities that operate 100% inside your web browser. No background analytics, no cloud data transfers, and absolute compliance.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
              <LucideIcon name="ShieldCheck" className="w-4 h-4 text-emerald-500" />
              <span>GDPR / CCPA Compliant - Client-side Only</span>
            </div>
          </div>

          {/* Quick Categories list */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200">
              Tool Categories
            </h4>
            <div className="grid grid-cols-1 gap-2 text-xs md:text-sm">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <a
                  key={cat.id}
                  href={`/category/${cat.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleCategoryClick(cat.id);
                  }}
                  className="text-left text-slate-400 hover:text-white transition-colors py-0.5 cursor-pointer flex items-center gap-2 block"
                >
                  <LucideIcon name={cat.iconName} className="w-3.5 h-3.5 opacity-60" />
                  <span>{cat.name}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Popular Tools list */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200">
              Popular Utilities
            </h4>
            <ul className="space-y-2 text-xs md:text-sm">
              {TOOLS.map((tool) => (
                <li key={tool.id}>
                  <a
                    href={`/tool/${tool.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleToolClick(tool.id);
                    }}
                    className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer flex items-center gap-2 block"
                  >
                    <LucideIcon name={tool.iconName} className="w-3.5 h-3.5 opacity-60" />
                    <span>{tool.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal column */}
          <div className="md:col-span-2 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200">
              Company
            </h4>
            <div className="flex flex-col gap-2 text-xs md:text-sm">
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  handlePolicyClick('about');
                }}
                className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer block"
              >
                About Us
              </a>
              <a
                href="/privacy"
                onClick={(e) => {
                  e.preventDefault();
                  handlePolicyClick('privacy');
                }}
                className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer block"
              >
                Privacy Policy
              </a>
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  handlePolicyClick('terms');
                }}
                className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer block"
              >
                Terms of Service
              </a>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  handlePolicyClick('contact');
                }}
                className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer block"
              >
                Contact
              </a>
              <a
                href="/disclaimer"
                onClick={(e) => {
                  e.preventDefault();
                  handlePolicyClick('disclaimer');
                }}
                className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer block"
              >
                Disclaimer
              </a>
              <a
                href="/sitemap"
                onClick={(e) => {
                  e.preventDefault();
                  handlePolicyClick('sitemap');
                }}
                className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer block"
              >
                Sitemap
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; {currentYear} Utilix. All rights reserved. Free Online Tools That Just Work.
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                handlePolicyClick('privacy');
              }}
              className="hover:text-slate-300 transition-colors block"
            >
              Privacy
            </a>
            <span>&bull;</span>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                handlePolicyClick('terms');
              }}
              className="hover:text-slate-300 transition-colors block"
            >
              Terms
            </a>
          </div>
        </div>
      </div>

      {/* Stateful page modal drawer */}
      {activePolicyPage && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[2rem] w-full max-w-lg p-6 md:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => handlePolicyClick(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer focus:outline-none"
              aria-label="Close dialog"
            >
              <LucideIcon name="X" className="w-4 h-4" />
            </button>
            {renderPageContent()}
            <div className="mt-8 border-t border-slate-100 dark:border-slate-800/80 pt-4 text-right">
              <button
                onClick={() => handlePolicyClick(null)}
                className="px-4 py-2 rounded-xl bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-bold text-xs cursor-pointer shadow-xs focus:outline-none"
              >
                Dismiss View
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;

