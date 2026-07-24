/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import ToolTemplate from './components/ToolTemplate';
import CategoryTemplate from './components/CategoryTemplate';
import SEO from './components/SEO';
import { CategoryId } from './types';
import { CATEGORIES, TOOLS } from './tools/registry';

export default function App() {
  const [currentCategory, setCurrentCategory] = useState<CategoryId | null>(null);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [activePolicyPage, setActivePolicyPage] = useState<'about' | 'privacy' | 'terms' | 'contact' | 'disclaimer' | 'sitemap' | null>(null);

  // Clean path-based and hash-based SPA Router for 500+ scalable tools architecture
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;

      // 1. Support legacy / fallback Hash-based routing
      if (hash.startsWith('#tool/')) {
        const toolId = hash.replace('#tool/', '');
        const exists = TOOLS.some((t) => t.id === toolId);
        if (exists) {
          setActiveToolId(toolId);
          setCurrentCategory(null);
          setActivePolicyPage(null);
          return;
        }
      } else if (hash.startsWith('#category/')) {
        const catId = hash.replace('#category/', '') as CategoryId;
        const exists = CATEGORIES.some((c) => c.id === catId);
        if (exists) {
          setCurrentCategory(catId);
          setActiveToolId(null);
          setActivePolicyPage(null);
          return;
        }
      }

      // 2. Support policy pages directly via URL
      const policyPages = ['/about', '/privacy', '/terms', '/contact', '/disclaimer', '/sitemap'];
      if (policyPages.includes(path)) {
        setActivePolicyPage(path.replace('/', '') as any);
        setActiveToolId(null);
        setCurrentCategory(null);
        window.scrollTo({ top: 0, behavior: 'instant' as any });
        return;
      }

      setActivePolicyPage(null);

      // 3. Premium Path-based URL routing Architecture
      if (path.startsWith('/tool/')) {
        const toolId = path.replace('/tool/', '');
        const exists = TOOLS.some((t) => t.id === toolId);
        if (exists) {
          setActiveToolId(toolId);
          setCurrentCategory(null);
        } else {
          // Fallback if tool ID is not recognized
          window.history.replaceState(null, '', '/');
          setActiveToolId(null);
          setCurrentCategory(null);
        }
      } else if (path.startsWith('/category/')) {
        const catId = path.replace('/category/', '') as CategoryId;
        const exists = CATEGORIES.some((c) => c.id === catId);
        if (exists) {
          setCurrentCategory(catId);
          setActiveToolId(null);
        } else {
          // Fallback if category ID is not recognized
          window.history.replaceState(null, '', '/');
          setActiveToolId(null);
          setCurrentCategory(null);
        }
      } else {
        setActiveToolId(null);
        setCurrentCategory(null);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as any });
    };

    handleLocationChange();
    
    // Listen to history popstate (triggered by back/forward buttons and pushState events)
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const handleSelectTool = (toolId: string) => {
    const newPath = `/tool/${toolId}`;
    window.history.pushState(null, '', newPath);
    window.dispatchEvent(new Event('popstate'));
  };

  const handleSelectCategory = (categoryId: CategoryId | null) => {
    if (categoryId) {
      const newPath = `/category/${categoryId}`;
      window.history.pushState(null, '', newPath);
    } else {
      window.history.pushState(null, '', '/');
    }
    window.dispatchEvent(new Event('popstate'));
  };

  const handleNavigateHome = () => {
    window.history.pushState(null, '', '/');
    window.dispatchEvent(new Event('popstate'));
  };

  const handleSelectPolicyPage = (page: 'about' | 'privacy' | 'terms' | 'contact' | 'disclaimer' | 'sitemap' | null) => {
    if (page) {
      window.history.pushState(null, '', `/${page}`);
    } else {
      window.history.pushState(null, '', '/');
    }
    window.dispatchEvent(new Event('popstate'));
  };

  // Find active records
  const activeTool = activeToolId ? TOOLS.find((t) => t.id === activeToolId) : null;
  const activeCategoryMeta = currentCategory ? CATEGORIES.find((c) => c.id === currentCategory) : null;

  // Dynamic SEO for Policy Pages
  const policyTitles: Record<string, string> = {
    about: 'About Us | Utilix - Free Client-Side Utilities',
    privacy: 'Privacy & Cookie Policy | Utilix - 100% Secure & Local Tools',
    terms: 'Terms of Service | Utilix - Free Online Tools That Just Work',
    contact: 'Contact & Support | Utilix',
    disclaimer: 'Disclaimer & Liability | Utilix',
    sitemap: 'Utilix Sitemap - All Free Tools & Categories'
  };

  const policyDescriptions: Record<string, string> = {
    about: 'Learn more about Utilix, an independent global registry of safe, serverless, client-side web utilities running entirely inside your web browser.',
    privacy: 'Privacy Policy of Utilix. Read how we secure your data locally. Zero uploads, zero databases, 100% GDPR and CCPA compliant.',
    terms: 'Terms of Service for using Utilix utilities. Completely free, no registration required, provided under standard local browser warranty terms.',
    contact: 'Get in touch with the Utilix open-source registry support. Report bugs, submit suggestions, or request security audits.',
    disclaimer: 'Legal disclaimer for Utilix utilities. All calculations are run locally under standard open-source browser environments.',
    sitemap: 'Explore the complete directory of free web utilities, developer toolkits, and design generators on Utilix.'
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between transition-colors duration-200">
      {/* Dynamic SEO for Home & Policies */}
      {!activeTool && !activeCategoryMeta && !activePolicyPage && (
        <SEO 
          title="Utilix - Free Online Tools That Just Work"
          description="Free, secure, and blazing-fast in-browser tools for developers, designers, writers, and students. No registrations, no logs, 100% private."
          keywords="free online tools, text analyzer, word counter, secure password generator, color harmony palette, developer utilities, client-side tools, json formatter"
        />
      )}
      {activePolicyPage && (
        <SEO 
          title={policyTitles[activePolicyPage]}
          description={policyDescriptions[activePolicyPage]}
        />
      )}

      {/* Universal Sticky Header */}
      <Header
        currentCategory={currentCategory}
        onSelectCategory={handleSelectCategory}
        onNavigateHome={handleNavigateHome}
        activeToolId={activeToolId}
      />

      {/* Main Content Area */}
      <div className="flex-1">
        {activeTool ? (
          <ToolTemplate
            tool={activeTool}
            onSelectTool={handleSelectTool}
            onNavigateHome={handleNavigateHome}
            onSelectCategory={handleSelectCategory}
          />
        ) : currentCategory && activeCategoryMeta ? (
          <CategoryTemplate
            category={activeCategoryMeta}
            tools={TOOLS.filter((t) => t.category === currentCategory)}
            onSelectTool={handleSelectTool}
            onNavigateHome={handleNavigateHome}
            onSelectCategory={handleSelectCategory}
          />
        ) : (
          <Home
            currentCategory={currentCategory}
            onSelectCategory={handleSelectCategory}
            onSelectTool={handleSelectTool}
          />
        )}
      </div>

      {/* Universal Footer */}
      <Footer
        onSelectCategory={handleSelectCategory}
        onSelectTool={handleSelectTool}
        onNavigateHome={handleNavigateHome}
        activePolicyPage={activePolicyPage}
        onSelectPolicyPage={handleSelectPolicyPage}
      />
    </div>
  );
}

