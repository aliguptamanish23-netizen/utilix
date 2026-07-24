/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import PdfSplitter from '../../components/PdfSplitter';

export const pdfSplitter: Tool = {
  id: 'pdf-splitter',
  name: 'PDF Splitter',
  category: 'pdf',
  description: 'Split and extract pages from any PDF document locally in your browser. Supports custom page ranges, selective checkboxes, page chunking, real-time visual previews, individual file downloading, and ZIP packaging without server uploads.',
  iconName: 'Scissors',
  metaTitle: 'Free Client-Side PDF Splitter - Extract PDF Pages Online | Utilix',
  metaDescription: 'Extract selective pages or split PDF documents into multiple high-quality files safely inside your browser. Drag-and-drop support, visual previews, and ZIP downloads.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: PdfSplitter,
  faq: [
    {
      question: 'Is my confidential PDF document uploaded to any server for splitting?',
      answer: 'Absolutely not. Utilix operates entirely within your browser\'s local sandboxed memory. We utilize client-side JavaScript APIs to parse the document byte stream, extract dictionary objects, clone specific page structures, and re-compile output files on your own device. Your sensitive financial statements, legal contracts, or identity scans never transit across the internet.'
    },
    {
      question: 'Are encrypted or password-protected PDF files supported?',
      answer: 'No. Password-protected or encrypted PDF files restrict read access to prevent unauthorized page modification or extraction. Since decryption occurs client-side, the browser-side builder cannot extract elements from secure files unless you first decrypt or remove the password protections before uploading them.'
    },
    {
      question: 'How do I specify page ranges for custom document splits?',
      answer: 'You can use standard page notation separated by commas or hyphens under "Split by Page Ranges". For example, entering "1-3, 5, 8-10" will generate three separate PDF files: a three-page document containing pages 1 to 3, a single-page document containing page 5, and a three-page document containing pages 8 to 10.'
    },
    {
      question: 'Can I selectively extract pages by simply clicking on them?',
      answer: 'Yes! Select the "Extract Selected Pages" mode under Split Configuration, which activates the interactive workspace checkboxes. You can scroll through the generated page previews, click on the cards to toggle selection checkmarks, and click "Process & Split" to extract only those chosen pages into a unified, consolidated file.'
    },
    {
      question: 'What is the "Split after every N pages" option useful for?',
      answer: 'This is ideal for dividing large batch scanned files or books into fixed, manageable bundles. For example, if you upload a 30-page document and set the step count to "5", Utilix will automatically generate 6 separate PDF files, each containing exactly 5 consecutive pages (Pages 1-5, 6-10, 11-15, and so on).'
    },
    {
      question: 'Will splitting the document degrade image resolution or text quality?',
      answer: 'No. The splitting process operates strictly on the binary data level. It copies the exact, uncompressed vector coordinates, text layouts, structural font definitions, and high-resolution raster images directly from the source catalog. No rasterization or re-compression is applied, preserving original fidelity.'
    },
    {
      question: 'Is there a limitation on the maximum document size or page count?',
      answer: 'Utilix does not enforce artificial file size or page limitations. However, since all file buffering and compilation run within your system\'s available physical memory (RAM), processing files larger than 100MB or documents with thousands of pages might cause browser performance drops or memory limits on low-spec mobile devices.'
    },
    {
      question: 'How do I download multiple split documents efficiently?',
      answer: 'Once the split operation completes, the results panel will list all generated PDF files with separate download icons. You can download specific files individually, or click the prominent "Download All as ZIP" button. This dynamically packages all generated PDFs into a single, structured .ZIP archive.'
    }
  ],
  relatedTools: ['pdf-merger', 'pdf-to-jpg', 'jpg-to-pdf']
};

export default pdfSplitter;
