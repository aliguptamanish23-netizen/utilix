/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import BMICalculator from '../../components/BMICalculator';

export const bmiCalculator: Tool = {
  id: 'bmi-calculator',
  name: 'BMI Calculator',
  category: 'calculators',
  description: 'Instantly calculate your Body Mass Index (BMI), determine your weight classification, check healthy biological limits, and view ideal body weight estimates 100% securely inside your browser.',
  iconName: 'Scale',
  metaTitle: 'Free Secure BMI Calculator & Ideal Body Weight Estimator | Utilix',
  metaDescription: 'Calculate your BMI category (Underweight, Normal, Overweight, Obese) using metric or imperial units. Features healthy body weight ranges, Robinson, Devine, and Miller ideal weight estimations.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: BMICalculator,
  faq: [
    {
      question: 'What is Body Mass Index (BMI) and why is it used?',
      answer: 'Body Mass Index (BMI) is a clinical screening metric that estimates relative body fat percentage by dividing an individual’s body mass in kilograms by the square of their height in meters (kg/m²). It is utilized worldwide by physicians as an initial, non-invasive proxy to flag potentially underweight, overweight, or obese categories.'
    },
    {
      question: 'Is my biometric or medical data transmitted to any external servers?',
      answer: 'No, absolutely not. Like all tools on the Utilix registry, the BMI Calculator is 100% sandboxed. All biometric entries (height, weight, gender, age, or unit configurations) and calculations are held entirely in your browser’s temporary memory (RAM). No data is sent to external APIs, databases, tracking scripts, or server-side logs.'
    },
    {
      question: 'What are the official BMI classification ranges defined by WHO?',
      answer: 'According to the World Health Organization (WHO), adults over 20 are categorized as follows: Underweight (BMI less than 18.5), Normal/Healthy Weight (BMI 18.5 to 24.9), Overweight (BMI 25.0 to 29.9), and Obese (BMI of 30.0 or higher).'
    },
    {
      question: 'How are the clinical Ideal Body Weight (IBW) estimations computed?',
      answer: 'The calculator computes Ideal Body Weight using three internationally recognized clinical formulas: Robinson (1983), Devine (1974), and Miller (1983). These formulas utilize a baseline weight for individuals of 5 feet (60 inches) tall and add mathematical increments (ranging from 1.36 kg to 2.3 kg) for each additional inch of height based on assigned gender.'
    },
    {
      question: 'Can BMI be used as a definitive diagnostic tool for muscular athletes?',
      answer: 'No. BMI has a significant clinical limitation in that it does not measure or differentiate between adipose lipid tissue and dense skeletal muscle mass. Elite athletes, bodybuilders, or heavy weightlifters with low body-fat percentages are often classified as "overweight" or "obese" under the BMI formula because muscle is denser than fat.'
    },
    {
      question: 'How is my Healthy Weight Range calculated by the tool?',
      answer: 'The Healthy Weight Range represents the physical weight boundaries within which your height yields a standard, medically optimal BMI score between 18.5 and 24.9. The lower boundary is calculated as 18.5 multiplied by your height in meters squared, and the upper boundary is 24.9 multiplied by your height in meters squared.'
    },
    {
      question: 'Why does the tool require an assigned gender parameter?',
      answer: 'The assigned gender parameter is strictly used to process the clinical Ideal Body Weight (IBW) formulas (Robinson, Devine, Miller). These medical formulas use slightly different baseline and scalar constants for males and females to reflect average anatomical differences. Your standard BMI calculation itself is identical regardless of gender.'
    },
    {
      question: 'How do I download my biometric assessment report?',
      answer: 'Once your height and weight are entered, click the "Download txt Report" button under your biometric dashboard. The application will compile a comprehensive, text-formatted medical report with detailed algebraic steps and clinical definitions, downloading it directly as an offline file.'
    }
  ],
  relatedTools: ['percentage-calculator', 'age-calculator', 'unit-converter']
};

export default bmiCalculator;
