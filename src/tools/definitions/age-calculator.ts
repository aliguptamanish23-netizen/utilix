/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import AgeCalculator from '../../components/AgeCalculator';

export const ageCalculator: Tool = {
  id: 'age-calculator',
  name: 'Age Calculator & Lifespan Metrology',
  category: 'calculators',
  description: 'Calculate your exact age in years, months, and days, view total accumulated hours or minutes, track your next birthday countdown, and find zodiac or leap year statistics.',
  iconName: 'Calculator',
  metaTitle: 'Free Client-Side Age Calculator & Birthday Countdown | Utilix',
  metaDescription: 'Calculate your precise age in years, months, weeks, days, hours, and minutes instantly. Track your next birthday, zodiac sign, day of birth, and leap years securely client-side.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: AgeCalculator,
  faq: [
    {
      question: 'Is my birth date secure when using the Utilix Age Calculator?',
      answer: 'Yes, 100%. Like all tools on the Utilix platform, the Age Calculator processes dates, times, and leap cycles entirely within your browser’s sandboxed client-side memory. Your entries are never sent to external servers, cloud databases, or APIs, ensuring total privacy.'
    },
    {
      question: 'How is the exact year-month-day age difference computed?',
      answer: 'The system uses precise calendar logic. It subtracts years, months, and days individually, then resolves any borrow-overdrafts by checking the exact days in the preceding months. This accounts perfectly for months having 28, 29, 30, or 31 days.'
    },
    {
      question: 'How does the countdown to my next birthday calculate leap day (Feb 29)?',
      answer: 'If you were born on a leap day (February 29), the calculator automatically Celebrates your birthday on March 1st during standard non-leap years. This aligns with legal definitions and common social celebration standards.'
    },
    {
      question: 'Can the calculation date be set to any point in the future or past?',
      answer: 'Yes. By default, the "Age At Date" picker is initialized to today’s local date. However, you can change this input to any future or past date to determine what your exact age will be or was on a particular day (such as a historical event or a retirement plan).'
    },
    {
      question: 'How are total accumulated hours and minutes calculated?',
      answer: 'The totals are calculated by measuring the exact Unix epoch millisecond difference between midnight of your birth date and midnight of your target calculation date. We then divide the milliseconds to obtain precise totals for minutes, hours, days, weeks, and months.'
    },
    {
      question: 'What is leap year detection and why is it included?',
      answer: 'The calculator checks if your birth year was a leap year (Feb 29 active). It also scans every calendar year from your birth to the target date to calculate the exact number of leap days you have lived through, which adds high precision to metric calculations.'
    },
    {
      question: 'Does the calculator support timezone offsets?',
      answer: 'The calculations are performed relative to the local time zone settings of your operating system and web browser. Both date pickers construct dates at local midnight (00:00:00), ensuring a clean, timezone-consistent delta calculation.'
    },
    {
      question: 'Can I copy or save my age metrics report?',
      answer: 'Absolutely. We provide a "Copy Summary" button to instantly format and place a beautifully aligned ASCII metric report onto your clipboard. You can also click "Download TXT Report" to save a secure offline text file of your calculations.'
    }
  ],
  relatedTools: ['color-palette-generator', 'image-resizer', 'text-analyzer']
};

export default ageCalculator;
