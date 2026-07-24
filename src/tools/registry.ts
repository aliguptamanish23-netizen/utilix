/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Category, Tool } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'pdf',
    name: 'PDF Tools',
    description: 'Merge, split, compress, and convert PDF documents in your browser.',
    iconName: 'FileText',
    color: 'text-red-500 bg-red-50 dark:bg-red-950/20 dark:text-red-400',
  },
  {
    id: 'image',
    name: 'Image Tools',
    description: 'Resize, crop, convert, and optimize images client-side instantly.',
    iconName: 'Image',
    color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/20 dark:text-purple-400',
  },
  {
    id: 'text',
    name: 'Text Tools',
    description: 'Analyze, format, clean, obfuscate, and inspect textual data.',
    iconName: 'AlignLeft',
    color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/20 dark:text-blue-400',
  },
  {
    id: 'developer',
    name: 'Developer Tools',
    description: 'Format JSON, minify code, encode/decode Base64, and generate hashes.',
    iconName: 'Code',
    color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400',
  },
  {
    id: 'calculators',
    name: 'Calculators',
    description: 'Math, percentages, financial, scientific, and unit calculators.',
    iconName: 'Calculator',
    color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400',
  },
  {
    id: 'converters',
    name: 'Converters',
    description: 'Convert between different units of measurement, formats, and currencies.',
    iconName: 'RefreshCw',
    color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 dark:text-indigo-400',
  },
  {
    id: 'qr-barcode',
    name: 'QR & Barcode',
    description: 'Generate customizable high-quality QR codes and bar codes in seconds.',
    iconName: 'QrCode',
    color: 'text-cyan-500 bg-cyan-50 dark:bg-cyan-950/20 dark:text-cyan-400',
  },
  {
    id: 'security',
    name: 'Password & Security',
    description: 'Generate secure passwords, analyze password strength, and calculate hashes.',
    iconName: 'Lock',
    color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400',
  },
  {
    id: 'date-time',
    name: 'Date & Time',
    description: 'Calculate date differences, parse epoch timestamps, and format timezones.',
    iconName: 'Calendar',
    color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/20 dark:text-orange-400',
  },
  {
    id: 'color',
    name: 'Color Tools',
    description: 'Convert color codes, extract palettes, and analyze contrast ratios.',
    iconName: 'Palette',
    color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/20 dark:text-teal-400',
  }
];

import textAnalyzer from './definitions/text-analyzer';
import passwordGenerator from './definitions/password-generator';
import colorPaletteGenerator from './definitions/color-palette-generator';
import jsonFormatter from './definitions/json-formatter';
import wordCounter from './definitions/word-counter';
import qrcodeGenerator from './definitions/qrcode-generator';
import imageCompressor from './definitions/image-compressor';
import imageResizer from './definitions/image-resizer';
import ageCalculator from './definitions/age-calculator';
import base64Codec from './definitions/base64-codec';
import unitConverter from './definitions/unit-converter';
import pdfToJpg from './definitions/pdf-to-jpg';
import jpgToPdf from './definitions/jpg-to-pdf';
import pdfMerger from './definitions/pdf-merger';
import pdfSplitter from './definitions/pdf-splitter';
import percentageCalculator from './definitions/percentage-calculator';
import bmiCalculator from './definitions/bmi-calculator';
import loanEmiCalculator from './definitions/loan-emi-calculator';
import textCompare from './definitions/text-compare';

export const TOOLS: Tool[] = [
  textAnalyzer,
  wordCounter,
  passwordGenerator,
  colorPaletteGenerator,
  jsonFormatter,
  qrcodeGenerator,
  imageCompressor,
  imageResizer,
  ageCalculator,
  base64Codec,
  unitConverter,
  pdfToJpg,
  jpgToPdf,
  pdfMerger,
  pdfSplitter,
  percentageCalculator,
  bmiCalculator,
  loanEmiCalculator,
  textCompare
];

