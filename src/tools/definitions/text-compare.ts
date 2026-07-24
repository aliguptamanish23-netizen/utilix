/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import TextCompare from '../../components/TextCompare';

export const textCompare: Tool = {
  id: 'text-compare',
  name: 'Text Compare & Diff Checker',
  category: 'text',
  description: 'Compare two texts side-by-side, highlight differences, additions, removals, and modifications in real time, with zero server uploads.',
  iconName: 'Columns',
  metaTitle: 'Free Online Text Compare Tool | Side-by-Side Diff Checker | Utilix',
  metaDescription: 'Instantly compare two texts side-by-side. Highlight added, removed, and modified text with synchronized scrolling. 100% secure offline comparison.',
  inputs: [
    {
      id: 'leftText',
      label: 'Original Text',
      type: 'textarea',
      defaultValue: '',
      placeholder: 'Paste original text here...'
    },
    {
      id: 'rightText',
      label: 'Modified Text',
      type: 'textarea',
      defaultValue: '',
      placeholder: 'Paste modified text here...'
    }
  ],
  outputs: [
    {
      id: 'comparisonResult',
      label: 'Comparison Status',
      type: 'text'
    }
  ],
  execute: (inputs) => {
    const leftText = inputs.leftText || '';
    const rightText = inputs.rightText || '';
    
    if (leftText === rightText) {
      return { comparisonResult: 'Texts are 100% identical.' };
    }
    return { comparisonResult: 'Texts contain differences.' };
  },
  customComponent: TextCompare,
  faq: [
    {
      question: 'Is my text data safe when comparing with Utilix?',
      answer: 'Yes, absolutely! The entire comparison process is executed completely in your local web browser sandbox using modern client-side Longest Common Subsequence (LCS) algorithms. Your private emails, drafts, legal clauses, or code clips are never uploaded, logged, or sent to any server.'
    },
    {
      question: 'What does the Similarity Score signify?',
      answer: 'The Similarity Score computes the percentage of aligned, unaltered lines relative to the total combined length of the aligned document. A score of 100% indicates that the texts are entirely identical under the current normalization settings.'
    },
    {
      question: 'How do the Ignore Case and Ignore Extra Spaces options work?',
      answer: 'Ignore Case normalizes all characters to lowercase before running the comparison. Ignore Extra Spaces collapses consecutive whitespace characters (like multiple tabs or spacebars) into a single standard space and trims leading/trailing space. This helps bypass formatting differences.'
    },
    {
      question: 'What is the benefit of Synchronised Scrolling?',
      answer: 'Synchronised scrolling links the scroll offset of both original (left) and revised (right) panes. Scrolling through one panel auto-aligns the viewport of the opposite panel. This is incredibly useful for reviewing long, complex paragraphs or multi-page text documents side-by-side.'
    },
    {
      question: 'How are inline character differences highlighted?',
      answer: 'Within lines classified as "Modified", our utility executes a high-resolution sub-comparison at the word/character level. Added words are highlighted in green with underline styling, while removed words are highlighted in red with strikethroughs.'
    },
    {
      question: 'Can I upload files directly instead of copy-pasting?',
      answer: 'Yes! You can drag and drop plain-text (.txt) files directly onto either the Left (Original) or Right (Modified) editor, or click the upload icon to load them from your hard drive instantly.'
    },
    {
      question: 'Does this tool support unified git-style diffs?',
      answer: 'Yes, our interface features an option to switch between "Split Diff View" (side-by-side alignment grid) and "Unified Diff View" (a consolidated column mapping lines with conventional plus and minus markers).'
    },
    {
      question: 'How can I save or share the comparison report?',
      answer: 'Utilix provides two easy export methods: you can click "Copy Metrics Summary" to copy a markdown log of the analysis results, or click "Download PDF Analysis Report" to generate and download a professional, printer-friendly PDF report offline.'
    }
  ],
  relatedTools: ['text-analyzer', 'word-counter', 'json-formatter']
};

export default textCompare;
