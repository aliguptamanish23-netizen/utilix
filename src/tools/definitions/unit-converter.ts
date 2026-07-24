/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import UnitConverter from '../../components/UnitConverter';

export const unitConverter: Tool = {
  id: 'unit-converter',
  name: 'All-in-One Unit Converter',
  category: 'converters',
  description: 'Instantly convert between physical units of measurement across 10 distinct categories, featuring length, weight, area, volume, temperature, speed, time, data storage, energy, and pressure. Complete with unit swapping, customizable precision decimals, and standard formula displays.',
  iconName: 'RefreshCw',
  metaTitle: 'Free Client-Side All-in-One Unit Converter | Utilix',
  metaDescription: 'Convert between length, weight, area, volume, temperature, speed, time, data storage, energy, and pressure units instantly. Supports custom decimal precision, formulas, and popular presets completely offline.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: UnitConverter,
  faq: [
    {
      question: 'Is my input value secure when using the Utilix Unit Converter?',
      answer: 'Yes, absolutely. The All-in-One Unit Converter performs 100% of its physical and mathematical conversions inside your local web browser’s sandboxed memory. Your values, units, and selections are never uploaded, sent, or processed by external APIs or third-party cloud servers. Your workflow remains totally private.'
    },
    {
      question: 'What measurement systems are supported by this tool?',
      answer: 'The converter fully supports both the Metric System (SI, International System of Units) such as meters, kilograms, liters, pascals, and Joules, and the Imperial/US Customary System including inches, feet, miles, pounds, ounces, gallons, and British Thermal Units (BTU).'
    },
    {
      question: 'How is decimal precision controlled in calculations?',
      answer: 'You can adjust decimal precision using the "Decimals" drop-down menu (ranging from 0 up to 9 decimal places). Selecting a value dynamically rounds the output using standard JavaScript toFixed() arithmetic, keeping your calculations incredibly accurate for technical tasks.'
    },
    {
      question: 'Does this converter support temperature offsets correctly?',
      answer: 'Yes. Temperature conversions do not follow linear scaling ratios. Instead, our conversion engine implements exact algebraic formulas for Celsius, Fahrenheit, and Kelvin to account for thermodynamic zeros (such as subtracting 32 and multiplying by 5/9 when converting Fahrenheit to Celsius).'
    },
    {
      question: 'What is the difference between decimal (KB) and binary (KiB) data storage units?',
      answer: 'Decimal storage units use standard metric multipliers of 1,000 (1 Kilobyte = 1,000 Bytes, 1 Megabyte = 1,000,000 Bytes). These are commonly used by drive manufacturers. Binary storage units (such as Kibibytes or Mebibytes) use base-2 multipliers of 1,024 (1 Kibibyte = 1,024 Bytes, 1 Mebibyte = 1,048,576 Bytes). These represent the actual addressing used by computer operating systems.'
    },
    {
      question: 'Are leap years or month deltas accounted for in the Time conversion?',
      answer: 'Yes, for the larger time increments we utilize standardized mathematical averages. A year is defined as 365.2425 days (incorporating Gregorian leap cycle rules), and a month is defined as the mathematical average of 30.436875 days, ensuring stable conversions across large time scales.'
    },
    {
      question: 'Can I swap the "From" and "To" units quickly?',
      answer: 'Yes, we provide a quick-action "Swap Units" button represented by the bidirectional arrows icon. Clicking this instantly swaps your chosen "From Unit" and "To Unit" options, recalculating the result instantly without affecting your input value.'
    },
    {
      question: 'Are there any quick shortcuts or presets?',
      answer: 'Yes. We have curated a list of 10 "Conversion Presets" on the right-hand panel (such as Celsius to Fahrenheit, Gigabytes to Megabytes, or Kilograms to Pounds). Clicking any preset instantly selects its corresponding category and configures both units so you can convert immediately.'
    }
  ],
  relatedTools: ['age-calculator', 'text-analyzer', 'json-formatter-validator']
};

export default unitConverter;
