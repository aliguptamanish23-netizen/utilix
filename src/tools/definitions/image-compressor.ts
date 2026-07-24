/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import ImageCompressor from '../../components/ImageCompressor';

export const imageCompressor: Tool = {
  id: 'image-compressor',
  name: 'Image Compressor & Optimizer',
  category: 'image',
  description: 'Compress, optimize, resize, and transcode JPG, PNG, and WEBP images completely in your browser. Scale files and view live side-by-side quality comparison.',
  iconName: 'Image',
  metaTitle: 'Free Client-Side Image Compressor & Converter | Utilix',
  metaDescription: 'Optimize JPEG, PNG, and WEBP files. Batch compress images, scale dimensions, and compare quality side-by-side in real-time. 100% local, safe, and private.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: ImageCompressor,
  faq: [
    {
      question: 'Is my data safe and private using the Utilix Image Compressor?',
      answer: 'Yes, absolutely. All calculations, compression, and format conversions happen 100% locally inside your web browser’s sandboxed environment. Your images are never uploaded, cached, or stored on external databases or cloud servers. There is zero risk of data exposure or privacy leaks.'
    },
    {
      question: 'How does client-side compression work without uploading files?',
      answer: 'The tool uses the standard HTML5 File Reader and Canvas APIs. When you select an image, your browser parses it into memory as an image element. We then render it onto an offscreen canvas at your desired scale and quality, allowing your browser’s V8 engine to compress and re-encode the pixels instantly.'
    },
    {
      question: 'What is the optimal setting for quality and performance?',
      answer: 'A compression quality setting between 75% and 85% is the universal sweet spot. This range achieves an ideal balance, removing up to 80% of redundant byte storage while preserving visual crispness. To humans, there is virtually no perceptible difference from the uncompressed original.'
    },
    {
      question: 'Why are my PNG files not shrinking as much as JPGs?',
      answer: 'PNG is a lossless compression format designed to preserve transparent layers and pixel-perfect clarity. Because lossless engines cannot delete pixel data, raw PNG compression yields smaller savings. To shrink PNGs significantly, we recommend adjusting the "Resize Scale" slider or converting them to WEBP or JPEG format.'
    },
    {
      question: 'What formats can I convert my images into?',
      answer: 'We support full multi-format transcoding. You can upload JPEG, PNG, or WEBP files and export them to your choice of Keep Original, JPEG, PNG, or WEBP. Converting bulky PNG screenshots to WEBP or JPEG will drastically reduce file sizes.'
    },
    {
      question: 'Can I upload and compress multiple images at the same time?',
      answer: 'Yes! Our optimizer supports full batch compression. You can drag and drop dozens of images simultaneously. Adjusting any control will instantly queue and apply the settings across all files in the background, allowing you to download them individually or sequentially.'
    },
    {
      question: 'Are image EXIF metadata and original orientations preserved?',
      answer: 'Yes. Modern web browsers automatically respect and apply standard EXIF orientation parameters when drawing loaded files to canvas. Our compression engine automatically maintains the native layout aspect ratio to prevent stretching, distortion, or rotation issues.'
    },
    {
      question: 'Does this Image Compressor tool work offline?',
      answer: 'Yes, 100%. Once you load the Utilix web portal, all tools—including the Image Compressor—can be run completely offline. This is possible because all code execution is serverless and happens entirely inside your local browser client.'
    }
  ],
  relatedTools: ['text-analyzer', 'password-generator', 'color-palette-generator', 'qrcode-generator']
};

export default imageCompressor;
