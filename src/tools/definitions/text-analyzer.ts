/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';

export const textAnalyzer: Tool = {
  id: 'text-analyzer',
  name: 'Text Analyzer & Statistics',
  category: 'text',
  description: 'Count words, characters, sentences, paragraphs, and calculate average reading time instantly.',
  iconName: 'AlignLeft',
  metaTitle: 'Free Online Text Analyzer | Word & Character Counter | Utilix',
  metaDescription: 'Calculate text statistics, check word density, count paragraphs, and measure total reading time instantly with our free and secure text analysis utility.',
  inputs: [
    {
      id: 'text',
      label: 'Input Text',
      type: 'textarea',
      defaultValue: 'Utilix provides free, secure, and blazing-fast tools that operate entirely inside your browser. Your data is private and never sent to any server.',
      placeholder: 'Paste or type your text here...'
    },
    {
      id: 'ignoreWhitespace',
      label: 'Ignore Whitespace in Character Count',
      type: 'toggle',
      defaultValue: false,
      helpText: 'Excludes spaces and tabs from the character counts.'
    }
  ],
  outputs: [
    {
      id: 'stats',
      label: 'Text Statistics',
      type: 'stats'
    },
    {
      id: 'cleanedText',
      label: 'Cleaned Text (Single Spaced)',
      type: 'textarea'
    }
  ],
  execute: (inputs) => {
    const text = (inputs.text || '').trim();
    const ignoreWhitespace = !!inputs.ignoreWhitespace;

    if (!text) {
      return {
        stats: {
          'Words': 0,
          'Characters': 0,
          'Sentences': 0,
          'Paragraphs': 0,
          'Reading Time': '0 min'
        },
        cleanedText: ''
      };
    }

    // Calculations
    const wordsArray = text.match(/\b[-a-zA-Z0-9']+\b/g) || [];
    const wordCount = wordsArray.length;

    let charCount = text.length;
    if (ignoreWhitespace) {
      charCount = text.replace(/\s+/g, '').length;
    }

    const sentences = text.split(/[.!?]+/).filter((s: string) => s.trim().length > 0).length;
    const paragraphs = text.split(/\n+/).filter((p: string) => p.trim().length > 0).length;

    // Avg reading speed ~200 WPM
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
    const readingTimeStr = `${readingTimeMinutes} min${readingTimeMinutes > 1 ? 's' : ''}`;

    // Cleaned text (replace multiple whitespaces with a single space)
    const cleanedText = text.replace(/\s+/g, ' ');

    return {
      stats: {
        'Words': wordCount,
        'Characters': charCount,
        'Sentences': sentences,
        'Paragraphs': paragraphs,
        'Reading Time': readingTimeStr
      },
      cleanedText
    };
  },
  faq: [
    {
      question: 'Is my text safe and private on Utilix?',
      answer: 'Yes! The Text Analyzer tool runs 100% locally in your web browser. No text data is ever uploaded or transmitted to any external server.'
    },
    {
      question: 'How is the reading time calculated?',
      answer: 'Reading time is calculated using an industry-standard estimate of 200 words per minute (WPM), which is the average reading speed of an adult.'
    }
  ],
  relatedTools: ['password-generator', 'color-palette-generator', 'json-formatter-validator']
};

export default textAnalyzer;
