/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import WordCounter from '../../components/WordCounter';

export const wordCounter: Tool = {
  id: 'word-counter',
  name: 'Word Counter & Analyzer',
  category: 'text',
  description: 'Count words, characters, sentences, paragraphs, estimate reading or speaking speeds, and inspect keyword density in real-time.',
  iconName: 'AlignLeft',
  metaTitle: 'Free Online Word Counter & Character Count Tool | Utilix',
  metaDescription: 'Analyze your writing in real-time. Calculate word counts, character lengths with and without spaces, reading & speaking times, and keyword density. 100% private and offline.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: WordCounter,
  faq: [
    {
      question: 'Is my text safe and private using the Utilix Word Counter?',
      answer: 'Yes, absolutely. Like all tools on Utilix, the Word Counter runs 100% client-side inside your web browser. No text you type or load from files is ever transmitted to a server, database, or external analytics collector. You can safely write sensitive essays, business contracts, or creative scripts with absolute peace of mind.'
    },
    {
      question: 'How is the reading and speaking time calculated?',
      answer: 'Our time estimation relies on scientifically verified average paces. The Reading Time is calculated based on an average speed of 200 words per minute (WPM), which is typical for standard adult silent reading. The Speaking Time uses an average of 130 words per minute (WPM), matching the normal conversational speaking speed for public presentations.'
    },
    {
      question: 'Does the character counter include spaces and punctuation?',
      answer: 'Our main character counter counts all keystrokes, including spaces, tabs, and punctuation. However, we also provide a "Characters (No Spaces)" metric that automatically excludes all whitespaces, tabs, and newline characters to give you a pure count of letters, numbers, and symbols.'
    },
    {
      question: 'How does the Keyword Density filter work?',
      answer: 'The Keyword Density profile counts the frequency of words in your text and displays the top 10 most common ones with percentages. By default, the tool filters out standard English "stop words" (e.g., "the", "and", "is", "with") so you can see meaningful keywords. You can turn this off using the "Show All Words" toggle.'
    },
    {
      question: 'What is the limit on the length of text I can paste?',
      answer: 'There are no artificial limits! Since all the calculations are performed on your local computer by your browser\'s highly optimized V8 engine, you can easily load and analyze tens of thousands of words without any performance lag.'
    },
    {
      question: 'Can I upload files directly instead of copy-pasting?',
      answer: 'Yes! You can click the "Upload TXT" button to select a local text document from your device, or simply drag and drop any .txt file directly over the editor canvas. The tool will parse and populate the workspace instantly.'
    },
    {
      question: 'How is a sentence distinguished from abbreviations?',
      answer: 'Our sentence counting algorithm utilizes custom non-destructive regular expressions. It dynamically filters out standard abbreviations (such as "Mr.", "Dr.", "e.g.", and "i.e.") to ensure that punctuation inside titles doesn\'t cause false sentence breaks.'
    },
    {
      question: 'Does this tool work offline?',
      answer: 'Yes, 100%. Once you load the Utilix website, the entire application, including the Word Counter, works completely offline without requiring any internet connection. It is built as a progressive serverless applet.'
    }
  ],
  relatedTools: ['text-analyzer', 'json-formatter-validator', 'password-generator', 'color-palette-generator']
};

export default wordCounter;
