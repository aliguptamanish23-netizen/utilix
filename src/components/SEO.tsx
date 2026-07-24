/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';

interface SEOProps {
  title: string;
  description: string;
  canonicalUrl?: string;
  keywords?: string;
  schema?: Record<string, any>;
}

export const SEO: React.FC<SEOProps> = ({ title, description, canonicalUrl, keywords, schema }) => {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      // Set Document Title
      document.title = title;

      // Set Meta Description
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', description);

      // Set Canonical Link
      const finalCanonical = canonicalUrl || (window.location.origin + window.location.pathname);
      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', finalCanonical);

      // Helper to set meta property
      const setMetaProperty = (property: string, content: string) => {
        let meta = document.querySelector(`meta[property="${property}"]`);
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('property', property);
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
      };

      // Helper to set meta name
      const setMetaName = (name: string, content: string) => {
        let meta = document.querySelector(`meta[name="${name}"]`);
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('name', name);
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
      };

      // Open Graph
      setMetaProperty('og:title', title);
      setMetaProperty('og:description', description);
      setMetaProperty('og:url', finalCanonical);

      // Twitter
      setMetaProperty('twitter:title', title);
      setMetaProperty('twitter:description', description);
      setMetaProperty('twitter:url', finalCanonical);

      // Keywords
      if (keywords) {
        setMetaName('keywords', keywords);
      }

      // Dynamic Schema.org JSON-LD
      let schemaScript = document.getElementById('dynamic-schema');
      if (schema) {
        if (!schemaScript) {
          schemaScript = document.createElement('script');
          schemaScript.setAttribute('type', 'application/ld+json');
          schemaScript.setAttribute('id', 'dynamic-schema');
          document.head.appendChild(schemaScript);
        }
        schemaScript.textContent = JSON.stringify(schema);
      } else if (schemaScript) {
        schemaScript.remove();
      }
    }
  }, [title, description, canonicalUrl, keywords, schema]);

  return null; // Side-effect only component
};

export default SEO;
