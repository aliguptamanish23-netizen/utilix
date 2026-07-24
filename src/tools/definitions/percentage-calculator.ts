/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import PercentageCalculator from '../../components/PercentageCalculator';

export const percentageCalculator: Tool = {
  id: 'percentage-calculator',
  name: 'Percentage Calculator',
  category: 'calculators',
  description: 'Instantly calculate percentages, ratios, percentage change, increases, decreases, differences, and reverse values with real-time steps and formulas 100% securely in-browser.',
  iconName: 'Percent',
  metaTitle: 'Free Secure Percentage Calculator & Increase/Decrease Tool | Utilix',
  metaDescription: 'Calculate discounts, markups, GST/VAT, exam ratios, and stock changes. Features 7 distinct modes, instant updates, formula explanations, and offline sandbox execution.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: PercentageCalculator,
  faq: [
    {
      question: 'Is my financial data secure when using the Utilix Percentage Calculator?',
      answer: 'Yes, absolutely. The Utilix Percentage Calculator is a fully browser-side sandboxed utility. None of your entered values, numerical ratios, currency amounts, or calculations are sent to external servers, cloud services, databases, or APIs. The operations are executed strictly within your computer’s local RAM.'
    },
    {
      question: 'What is the mathematical difference between Percentage Change and Percentage Difference?',
      answer: 'Percentage Change computes the progress rate of a single value over time (from a "Starting" value to an "Ending" value) and is divided by the starting value. Percentage Difference compares two concurrent peer values (such as product A vs product B) by dividing their absolute difference by their mathematical average.'
    },
    {
      question: 'How do I perform a Reverse Percentage calculation for VAT or GST tax exclusion?',
      answer: 'Select the Reverse Percentage mode and choose "X is after Y% Increase". Enter your final tax-inclusive price as the Result (X) and the tax rate as Y (e.g., 15 for a 15% GST). The calculator uses the formula X / (1 + Y/100) to retrieve your original pre-tax price.'
    },
    {
      question: 'Can I compute percentage discounts on retail items?',
      answer: 'Yes, using the Percentage Decrease mode. Enter the original retail price as the Initial Value (X) and the discount percentage (Y). The calculator will instantly output the reduced price as well as the exact dollar amount you are saving.'
    },
    {
      question: 'How does the Exam Marks scoring percentage calculate?',
      answer: 'Use the "X is what percentage of Y" mode. Enter your scored points as the Value Part (X) and the total possible points as the Whole Total (Y). The calculator divides X by Y and multiplies by 100 to show your exact grade percentage instantly.'
    },
    {
      question: 'Does this calculator support decimals and large numbers?',
      answer: 'Yes, the calculator supports floating-point calculations with high precision. It handles highly specific decimals (e.g., 0.0075% interest rate) as well as extremely large corporate values without truncation, displaying clear fractional results.'
    },
    {
      question: 'Why is the division by zero restricted in several calculation modes?',
      answer: 'In mathematics, dividing a number by zero is undefined. For example, when calculating "X is what percentage of Y", Y representing zero would result in an infinite percentage. The calculator includes real-time input validation to prevent crash states and display clear error messages instead.'
    },
    {
      question: 'Is the calculation history stored permanently in my browser?',
      answer: 'No. To prioritize your absolute privacy, the calculation history list is strictly persistent for the current browser session only (held in component memory). Refreshing or closing the tab clears your calculations log instantly, ensuring no tracing residues remain.'
    }
  ],
  relatedTools: ['age-calculator', 'unit-converter', 'text-analyzer']
};

export default percentageCalculator;
