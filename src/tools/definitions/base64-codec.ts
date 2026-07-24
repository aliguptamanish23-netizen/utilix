/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import Base64Codec from '../../components/Base64Codec';

export const base64Codec: Tool = {
  id: 'base64-codec',
  name: 'Base64 Encoder & Decoder',
  category: 'developer',
  description: 'Instantly encode text to Base64 or decode Base64 to plain text, with live auto-detection, copy triggers, file uploads, and complete secure offline client-side support.',
  iconName: 'Code',
  metaTitle: 'Free Client-Side Base64 Encoder & Decoder | Utilix',
  metaDescription: 'Encode plain text to Base64 or decode Base64 string back to readable text instantly. Features auto-detect mode, file uploads, safe UTF-8 characters, and secure offline-first operation.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: Base64Codec,
  faq: [
    {
      question: 'Is my text secure when using the Utilix Base64 Encoder & Decoder?',
      answer: 'Yes, completely. This utility operates 100% inside your local web browser’s sandboxed client-side memory. Your characters are never uploaded, sent, or passed to external APIs, databases, or cloud servers. The entire conversion process occurs entirely on your device, making it safe for developers.'
    },
    {
      question: 'Does this tool support non-English characters like emojis or Cyrillic characters?',
      answer: 'Absolutely. Standard JavaScript btoa/atob functions often crash with Unicode errors on non-ASCII text. This tool implements a highly robust UTF-8 safe TextEncoder/TextDecoder byte serialization pipeline, meaning all international languages, symbols, and emojis are handled flawlessly without corruption.'
    },
    {
      question: 'How does the Auto-Detect mode differentiate between encoding and decoding?',
      answer: 'When set to Auto Detect, the system validates the string pattern. It checks if the characters strictly match the Base64 alphabet (A-Z, a-z, 0-9, +, /, and padding =). It then performs a trial decode and measures printable text ratios. If the resulting text is highly readable, it automatically switches to decode; otherwise, it encodes it.'
    },
    {
      question: 'Can I upload a plain text file (.txt) to convert?',
      answer: 'Yes. You can click the "Upload TXT" button or simply drag-and-drop any plain text file directly into the input textarea. The file will be parsed immediately inside the browser memory without being transmitted anywhere.'
    },
    {
      question: 'What is the limit on text size for conversion?',
      answer: 'Since all calculations happen entirely inside the browser using your system memory, you can comfortably process large text structures. However, for files larger than a few megabytes, browser performance might experience temporary slowdowns depending on your device specs.'
    },
    {
      question: 'Why does Base64 encoded output appear larger than the input plain text?',
      answer: 'Base64 encoding expands raw data size by approximately 33%. This is because the algorithm translates sets of 3 bytes (24 bits) into 4 characters (24 bits). Since each encoded character only represents 6 bits of information, more characters are required to transmit the same total content.'
    },
    {
      question: 'Can this tool encode images or binaries into Base64?',
      answer: 'This version of the tool is designed primarily for text-based encoding and decoding. If you paste binary text representations, it will process them, but standard direct file-to-dataURL converter modules are usually preferred for raw image binaries.'
    },
    {
      question: 'Can Base64 be used as an encryption method for private user passwords?',
      answer: 'Absolutely not. Base64 is merely a public encoding format designed for data transit and representation. It does not use cryptographic keys or secrecy algorithms. Anyone who sees a Base64 string can decode it instantly with this utility. You should use hashing algorithms (like SHA-256) or strong encryption (like AES) for security.'
    }
  ],
  relatedTools: ['json-formatter-validator', 'text-analyzer', 'password-generator']
};

export default base64Codec;
