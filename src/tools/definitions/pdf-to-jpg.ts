/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import PdfToJpg from '../../components/PdfToJpg';

export const pdfToJpg: Tool = {
  id: 'pdf-to-jpg',
  name: 'PDF to JPG Converter',
  category: 'pdf',
  description: 'Convert PDF document pages to crisp, high-resolution JPG images completely inside your web browser. Features advanced selective range inputs, individual thumbnail checkboxes, customizable compression quality sliders, and instant ZIP archive bundling.',
  iconName: 'FileText',
  metaTitle: 'Free Client-Side PDF to JPG Converter | Utilix',
  metaDescription: 'Convert PDF files to high-fidelity JPG image outputs locally. Choose custom pages, adjust JPG resolution scale & quality, and download results as individual images or a single ZIP archive.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: PdfToJpg,
  faq: [
    {
      question: 'Is my uploaded PDF file sent to a remote server for processing?',
      answer: 'No, absolutely not. The Utilix PDF to JPG Converter does not upload your files to any external server, database, or API endpoint. The entire parsing, rendering, JPEG compression, and ZIP archiving process is executed locally in your browser using secure client-side WebGL and WebAssembly sandboxing.'
    },
    {
      question: 'How do I convert only specific pages of my PDF document?',
      answer: 'You have two intuitive ways: either set the "Page Scope Settings" to "Custom Range Select" and enter a standard range pattern (e.g., "1-3, 5" for pages 1, 2, 3, and 5), or scroll down to the "Document Grid" and simply click on the thumbnail representations of the pages you want to toggle them on or off.'
    },
    {
      question: 'What is the "Render Resolution Scale" and how does it affect quality?',
      answer: 'PDFs are vector files, meaning they can scale infinitely without pixelating. The "Resolution Scale" defines how large the output raster JPG will be. Selecting 1.0x creates standard-sized images, while 2.0x (Crisp UHD) or 3.0x (Print Studio) renders pages at double or triple the resolution, which is highly recommended for documents with small, detailed text.'
    },
    {
      question: 'Can I download all converted pages together as a single download?',
      answer: 'Yes! Once you click "Convert Selected Pages to JPG" and the processing completes, you can click the "Download All JPGs (.ZIP)" button. This bundles all the generated JPG files into a single ZIP archive instantly using client-side memory, saving you from downloading pages one by one.'
    },
    {
      question: 'Is there a limit on the PDF file size I can upload?',
      answer: 'There are no artificial limits enforced by Utilix. However, since the conversion occurs entirely in your device’s browser memory (RAM), very large documents (hundreds of megabytes) might cause slower rendering times or memory caps on older devices or smart phones.'
    },
    {
      question: 'What happens to transparency in transparent PDFs when converted to JPG?',
      answer: 'The JPG image format does not support transparency (alpha channels). Therefore, when converting pages containing transparent backgrounds or logos, the conversion engine automatically renders a solid, clean white background beneath the vector content.'
    },
    {
      question: 'Does this converter support password-protected PDF files?',
      answer: 'No, password-protected (encrypted) PDFs cannot be decrypted by standard browser modules without the key. Please use an unencrypted or unlocked PDF file to perform the conversion.'
    },
    {
      question: 'What browser is best for running this client-side converter?',
      answer: 'This converter relies on modern web features including standard HTML5 Canvas API, local Promises, and WebGL context. It runs flawlessly on all modern browsers such as Google Chrome, Apple Safari, Mozilla Firefox, Brave, Opera, and Microsoft Edge, both on desktop computers and mobile devices.'
    }
  ],
  relatedTools: ['image-compressor', 'image-resizer', 'base64-codec', 'unit-converter']
};

export default pdfToJpg;
