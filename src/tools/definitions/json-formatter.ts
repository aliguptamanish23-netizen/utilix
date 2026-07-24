/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import JSONFormatter from '../../components/JSONFormatter';

export const jsonFormatter: Tool = {
  id: 'json-formatter-validator',
  name: 'JSON Formatter & Validator',
  category: 'developer',
  description: 'Beautify, format, validate, and minify JSON data instantly in your browser. Fully secure offline tool with error highlighting.',
  iconName: 'Code',
  metaTitle: 'Free Online JSON Formatter & Validator | Offline-First | Utilix',
  metaDescription: 'Validate, format, minfy, and beautify your raw JSON strings in real-time. Detect syntax errors instantly with detailed line-by-line error localization. 100% private and secure.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: JSONFormatter,
  faq: [
    {
      question: 'Is my JSON data safe and private with Utilix?',
      answer: 'Absolutely. Utilix is designed from the ground up to be 100% serverless and offline-compatible. All formatting, validation, minification, and processing take place exclusively inside your web browser. No data ever leaves your computer.'
    },
    {
      question: 'How does the line-level error highlighting work?',
      answer: 'When you paste or type JSON, our built-in offline parser checks the string syntax. If an error is detected, we capture the exact position and calculate its corresponding line and column, highlighting the line gutter in red to help you debug quickly.'
    },
    {
      question: 'Can I use tab characters or custom spacing for formatting?',
      answer: 'Yes! We support custom indentations of 2 spaces, 4 spaces, or physical tabs. You can easily switch indentation styles using the buttons below the Raw JSON input editor.'
    },
    {
      question: 'Does this tool support downloading formatted files?',
      answer: 'Yes, once you beautify or minify your JSON, a download button will appear at the top-right of the processed panel, letting you instantly save the formatted content directly as a local JSON file.'
    }
  ],
  relatedTools: ['text-analyzer', 'password-generator', 'color-palette-generator']
};

export default jsonFormatter;
