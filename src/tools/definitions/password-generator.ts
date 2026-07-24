/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import PasswordGenerator from '../../components/PasswordGenerator';

export const passwordGenerator: Tool = {
  id: 'password-generator',
  name: 'Secure Password Generator',
  category: 'security',
  description: 'Generate highly secure, cryptographically random passwords with customizable lengths, character subsets, and advanced security exclusions.',
  iconName: 'Lock',
  metaTitle: 'Free Cryptographic Password Generator | Strong Random Password Tool | Utilix',
  metaDescription: 'Generate secure, cryptographically strong passwords locally on your device. Customize lengths up to 128 characters, exclude ambiguous symbols or similar characters, and view real-time strength scores.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: PasswordGenerator,
  faq: [
    {
      question: 'How does the password generator secure my data?',
      answer: 'It operates 100% locally inside your web browser using the cryptographically secure browser API (window.crypto.getRandomValues). No characters, configurations, or generated passwords are ever transmitted to our servers or stored in any database.'
    },
    {
      question: 'Why does length matter more than complex characters?',
      answer: 'Length increases password entropy exponentially. A longer password (e.g., 16 characters) consisting of only lowercase letters has significantly more possible combinations than a shorter, highly complex password (e.g., 8 characters with numbers and symbols), making it much harder to brute-force.'
    },
    {
      question: 'What is password entropy and how is it calculated?',
      answer: 'Password entropy measures the unpredictability of a password in bits. The formula is: Entropy = Length * log2(Pool Size). A higher entropy score indicates that the password is exponentially more difficult for computer algorithms to break.'
    },
    {
      question: 'What are similar and ambiguous characters?',
      answer: 'Similar characters like "I" (capital i), "l" (lowercase L), "1" (number one), "O" (capital o), and "0" (number zero) can look identical in many typography styles. Ambiguous characters include brackets and quotes that can break code strings or configuration scripts. You can filter both sets out with a single click.'
    },
    {
      question: 'Can I generate multiple passwords at once?',
      answer: 'Yes! Use our bulk selector to generate up to 20 unique, highly secure passwords simultaneously. You can copy the entire list with one click or download them as a clean TXT file for backup.'
    },
    {
      question: 'How can I safely store my generated passwords?',
      answer: 'We highly recommend using an offline or cloud-encrypted dedicated password manager (such as Bitwarden, 1Password, or KeePass). You should never store raw credentials in plaintext documents or web browser notes.'
    },
    {
      question: 'Does this password generator support offline use?',
      answer: 'Yes, 100%. Our tool is built with offline-first client-side technology. Once the Utilix website is loaded, you can safely disconnect from the internet and generate passwords in complete privacy.'
    },
    {
      question: 'What is a cryptographically secure random number generator (CSPRNG)?',
      answer: 'Unlike standard computer functions (like Math.random) which produce predictable number sequences, a CSPRNG uses environmental noise and hardware sources to ensure the generated randomness is mathematically unpredictable, meeting strict cryptographic standards.'
    }
  ],
  relatedTools: ['text-analyzer', 'json-formatter-validator', 'color-palette-generator', 'word-counter']
};

export default passwordGenerator;
