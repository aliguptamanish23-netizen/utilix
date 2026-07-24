/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export type CategoryId =
  | 'pdf'
  | 'image'
  | 'text'
  | 'developer'
  | 'calculators'
  | 'converters'
  | 'qr-barcode'
  | 'security'
  | 'date-time'
  | 'color';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  iconName: string;
  color: string; // Tailwind color class or hex for visual separation
}

export interface ToolInputField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'color' | 'toggle' | 'file';
  defaultValue?: any;
  placeholder?: string;
  options?: { label: string; value: any }[]; // For select input
  helpText?: string;
}

export interface ToolOutputField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'code' | 'image' | 'color-box' | 'json' | 'stats';
  language?: string; // Code syntax highlighting language if applicable
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Tool {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  iconName: string;
  inputs: ToolInputField[];
  outputs: ToolOutputField[];
  execute: (inputs: Record<string, any>) => Record<string, any> | Promise<Record<string, any>>;
  faq: FAQItem[];
  relatedTools?: string[]; // IDs of related tools
  metaTitle?: string;
  metaDescription?: string;
  customComponent?: React.ComponentType<any>;
}
