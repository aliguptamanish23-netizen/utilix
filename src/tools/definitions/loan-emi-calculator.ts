/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import LoanEMICalculator from '../../components/LoanEMICalculator';

export const loanEmiCalculator: Tool = {
  id: 'loan-emi-calculator',
  name: 'Loan EMI Calculator',
  category: 'calculators',
  description: 'Instantly calculate your equated monthly installments (EMI), determine total interest costs, map your declining amortization schedules, and view principal-to-interest charts 100% securely inside your browser.',
  iconName: 'DollarSign',
  metaTitle: 'Free Secure Loan EMI Calculator & Amortization Schedule Tool | Utilix',
  metaDescription: 'Calculate your monthly loan payments (EMI), compare principal and interest shares, and view outstanding debt trajectories with interactive charts. Free, offline, and 100% private.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: LoanEMICalculator,
  faq: [
    {
      question: 'What is a Loan EMI and how is it calculated?',
      answer: 'An Equated Monthly Installment (EMI) is a fixed monthly payment made by a borrower to a lender. It is calculated using the standard mathematical compounding formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1), where P is the Principal amount, r is the monthly interest rate (annual rate divided by 12 and then by 100), and n is the total number of monthly payments.'
    },
    {
      question: 'Is my financial loan data securely private on Utilix?',
      answer: 'Yes, absolutely. To prioritize your personal data privacy, the Utilix Loan EMI Calculator runs entirely in your web browser’s local RAM. No numbers, parameters, interest rates, or schedules are ever transmitted, logged, or stored on external cloud servers, databases, or third-party APIs. It is 100% sandboxed.'
    },
    {
      question: 'What is the difference between a monthly and yearly amortization schedule?',
      answer: 'A monthly amortization schedule outlines the exact principal and interest breakdown for every individual payment. A yearly amortization schedule aggregates those 12 monthly payments into a single annual row, showing the consolidated interest paid and outstanding principal balance at the end of each year.'
    },
    {
      question: 'Why is the interest portion higher during the initial stages of the loan?',
      answer: 'Since EMI payments are calculated on a declining balance basis, interest is always computed on the outstanding principal. At the beginning of the loan, the outstanding principal is at its maximum, meaning the interest portion is also at its peak. As you pay down the principal over time, the interest charge shrinks, and more of your EMI goes toward reducing the debt.'
    },
    {
      question: 'How do prepayments affect my outstanding loan balance?',
      answer: 'Making prepayments directly reduces the underlying loan principal. Since future interest calculations are based on the declining principal, prepayments accelerate principal reduction, significantly reducing your total interest liability and shortening the overall tenure.'
    },
    {
      question: 'What is a Debt-to-Income (DTI) ratio and why does it matter?',
      answer: 'The Debt-to-Income (DTI) ratio measures the portion of your gross monthly income that goes toward paying monthly debts. Financial advisors and banks usually recommend keeping your DTI ratio below 36% to 40% to maintain healthy cash reserves and qualify for optimal loan rates.'
    },
    {
      question: 'Does this calculator support decimals and flexible tenure adjustments?',
      answer: 'Yes, the calculator supports floating-point precision, enabling highly specific interest rates (e.g., 6.85%) and flexible tenures. You can toggle the loan duration between years and months for ultimate planning accuracy.'
    },
    {
      question: 'How do I download my complete amortization report?',
      answer: 'You can download a complete, beautifully compiled PDF loan report directly by clicking the "Download PDF Certificate" button on the diagnostic panel. The PDF is generated entirely in-browser, capturing all configuration parameters, total payments, and a structured amortization schedule outline.'
    }
  ],
  relatedTools: ['percentage-calculator', 'bmi-calculator', 'age-calculator']
};

export default loanEmiCalculator;
