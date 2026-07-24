/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import JpgToPdf from '../../components/JpgToPdf';

export const jpgToPdf: Tool = {
  id: 'jpg-to-pdf',
  name: 'JPG to PDF Converter',
  category: 'pdf',
  description: 'Convert multiple JPG, JPEG, PNG, or WEBP images into a single, high-quality, professionally formatted PDF document. Features advanced page dimension selections (A4, Letter, Legal, Auto), custom margins, image orientation fits, and fully interactive drag-and-drop page reordering.',
  iconName: 'Image',
  metaTitle: 'Free Client-Side JPG to PDF Converter | Utilix',
  metaDescription: 'Convert and merge JPG, JPEG, PNG, and WEBP pictures into a single combined PDF document locally in your browser. Rearrange, rotate, adjust page dimensions, and configure margins safely.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: JpgToPdf,
  faq: [
    {
      question: 'Is my uploaded image data sent to a remote cloud server for compilation?',
      answer: 'No, absolutely not. The entire conversion, rotation, formatting, and PDF compiler runs entirely locally inside your browser\'s memory sandbox. No remote server communication occurs, keeping your sensitive pictures, certificates, and ID card scans 100% private.'
    },
    {
      question: 'What image formats does this converter support?',
      answer: 'Our converter supports all standard web-compatible raster image formats including JPEG, JPG, PNG, and high-efficiency WEBP files. You can select a combination of different file formats at the same time.'
    },
    {
      question: 'How do I change the sequence of pages in the output PDF?',
      answer: 'You can easily reorder pages inside the "Active Image Compilation Queue" list. Either grab an image card to drag and drop it directly into another position, or click the Left and Right arrow buttons underneath any image card to step-move it.'
    },
    {
      question: 'What does the "Auto" page size option do?',
      answer: 'The "Auto" option dynamically adjusts the PDF paper size for each individual page to match the exact dimensions (aspect ratio) of the corresponding image. This ensures no margins, padding, or white spaces are introduced, and the PDF matches your original image dimensions perfectly.'
    },
    {
      question: 'How do margins and fitting options interact?',
      answer: 'When you set page margins (e.g., Small, Medium, or Large), it establishes a "printable boundary" on the paper. The Image Resize Fit options like "Fit Page" scale the image proportionally to match either the height or width of that printable boundary without stretching. "Fill Entire Page" stretches the image to fit the exact boundary box, which may distort the original image proportions.'
    },
    {
      question: 'Can I rotate images if they were uploaded upside-down?',
      answer: 'Yes! Below each image card in the active queue, there is a dedicated "Rotate" icon button. Clicking it rotates the image 90 degrees clockwise. This change is fully reflected in the interactive page layout preview and compiles perfectly into the final saved PDF.'
    },
    {
      question: 'Is there a limit on the number of images I can merge into a single PDF?',
      answer: 'There are no artificial limits enforced by Utilix. However, since the compilation processes entirely within your device’s local memory (RAM), compiling dozens of very large, high-resolution smartphone photographs might consume significant browser resources on older or lower-end devices.'
    },
    {
      question: 'Does this tool preserve the transparency of PNG or WEBP files?',
      answer: 'The PDF document container standard does not always natively support background transparency for raster images in the same way browsers do. Therefore, our rendering engine automatically fills any transparent areas with a solid, professional white color background.'
    }
  ],
  relatedTools: ['pdf-to-jpg', 'image-compressor', 'image-resizer', 'base64-codec']
};

export default jpgToPdf;
