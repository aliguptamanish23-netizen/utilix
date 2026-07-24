/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import PdfMerger from '../../components/PdfMerger';

export const pdfMerger: Tool = {
  id: 'pdf-merger',
  name: 'PDF Merger',
  category: 'pdf',
  description: 'Merge and combine multiple PDF files into a single, high-quality, professionally formatted PDF document. Features intuitive HTML5 drag-and-drop page sequence ordering, precise file info summaries, cumulative page counters, and instant private browser-side rendering.',
  iconName: 'FileText',
  metaTitle: 'Free Client-Side PDF Merger - Merge PDF Files Online | Utilix',
  metaDescription: 'Merge and combine multiple PDF files into a single master document locally in your browser. Fully secure sandbox processing, drag-and-drop reordering, and instant download.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: PdfMerger,
  faq: [
    {
      question: 'Is my uploaded PDF file sent to any server for merging?',
      answer: 'Absolutely not. The entire parsing, dictionary object cloning, page copying, and final compiler assembly processes entirely locally inside your browser\'s private memory sandbox. None of your secure bank reports, signed agreements, or passport copies are transmitted across any network channel.'
    },
    {
      question: 'Are password-protected or secured PDF documents supported?',
      answer: 'If a PDF file is encrypted or has strict user password blocks, browser libraries cannot decrypt its object stream without authorization. You must decrypt or remove password protection from secured files before attempting to reorder or merge them.'
    },
    {
      question: 'Is there a limitation on the maximum file size or document count I can merge?',
      answer: 'Utilix does not enforce any artificial constraints or limits on document sizes. However, since all file streams are compiled completely in RAM, merging very large books (e.g., hundreds of megabytes) or dozens of multi-page items might consume substantial device memory on older tablets or low-spec mobile phones.'
    },
    {
      question: 'Will merging documents preserve interactive forms, fillable fields, and digital signatures?',
      answer: 'The standard page copying protocol isolates visual layout templates, vector paths, and fonts. However, merging files creates an entirely new Document Catalog, which automatically flattens or strips interactive features like digital signatures, security stamps, or editable acroforms to prevent layout and ID namespace collisions.'
    },
    {
      question: 'Does the merger preserve internal page bookmarks and outline lists?',
      answer: 'Since bookmarks refer to specific internal object indices of their original standalone files, merging multiple catalogs would result in broken or overlapping links. For safety and compliance, the compiler generates a fresh Document Outline dictionary for the merged catalog, stripping the individual legacy bookmarks.'
    },
    {
      question: 'Can I selectively extract or merge individual pages rather than whole documents?',
      answer: 'This tool compiles entire files into a single combined PDF. For more advanced features, such as extracting selective pages or splitting a document, you can check our dedicated PDF to JPG and related document utilities listed under PDF Tools.'
    },
    {
      question: 'Does merging PDF files degrade the image or text resolution quality?',
      answer: 'No, absolutely not. Because the compilation copies raw vector object streams, postscript paths, and embedded raster images directly into the new catalog without re-compressing or rasterizing pages, the output merged document preserves the exact original resolution, text clarity, and layout specifications.'
    },
    {
      question: 'How can I change the sequence of pages or documents before merging?',
      answer: 'You can intuitively drag and drop document cards inside the "Interactive Queue" section to order them, or click the convenient Up and Down arrow buttons next to each file to shift their sequence. The merge order is strictly determined by the numerical sequence shown in the queue badges.'
    }
  ],
  relatedTools: ['pdf-to-jpg', 'jpg-to-pdf', 'word-counter']
};

export default pdfMerger;
