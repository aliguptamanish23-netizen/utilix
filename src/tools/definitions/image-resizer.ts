/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';
import ImageResizer from '../../components/ImageResizer';

export const imageResizer: Tool = {
  id: 'image-resizer',
  name: 'Image Resizer & Dimensional Scaler',
  category: 'image',
  description: 'Resize, scale, crop, and convert images by custom width/height, percentage, or social media presets. Works 100% locally and securely in your browser.',
  iconName: 'Maximize2',
  metaTitle: 'Free Client-Side Image Resizer & Scaler | Utilix',
  metaDescription: 'Quickly resize images by custom pixel width, height, scale percentage, or preset templates for Instagram, YouTube, X, and Facebook. Safe, fast, 100% local.',
  inputs: [],
  outputs: [],
  execute: () => ({}),
  customComponent: ImageResizer,
  faq: [
    {
      question: 'Is my uploaded image secure on Utilix?',
      answer: 'Yes, absolutely. Utilix processes your assets entirely inside your browser’s sandboxed local memory. We do not upload your images, store them in databases, or trigger cloud API routes. Your private photographs never leave your device.'
    },
    {
      question: 'What is the purpose of maintaining aspect ratio when resizing?',
      answer: 'The aspect ratio is the ratio of an image’s width to its height. Locking the aspect ratio guarantees that when you change the width, the height scales proportionally (and vice versa). This keeps your subjects, text, and logos from becoming stretched, distorted, or squished.'
    },
    {
      question: 'Which image file formats are supported by the Resizer?',
      answer: 'The tool supports ingestion and output scaling for standard web formats, including JPG, JPEG, PNG, and WEBP. You can also transcode formats on export, converting bulky PNG logos to lightweight WEBP or JPEG on download.'
    },
    {
      question: 'What happens when I resize an image using a social media preset?',
      answer: 'Selecting a preset like "Instagram Story" or "YouTube Thumbnail" automatically updates the target dimensions to the official recommended pixel values. This ensures your profile icons, feed posts, or channel graphics fit their slots without triggering unpredictable auto-crops.'
    },
    {
      question: 'How does percentage-based resizing differ from pixel resizing?',
      answer: 'Percentage resizing scales your image relative to its original dimensions (e.g., shrinking it to 50% of its size). Pixel resizing allows you to specify exact width or height dimensions, giving you fine-grained layout control over your web design or blog assets.'
    },
    {
      question: 'Will resizing reduce the visual quality or crispness of my photo?',
      answer: 'Downscaling an image (shrinking its size) makes it more compact, which usually preserves or even improves perceived crispness. However, upscaling (making a small thumbnail much larger) will stretch pixels, which can lead to blurring or pixelation since canvas calculations cannot invent missing details.'
    },
    {
      question: 'Can I use this Image Resizer tool completely offline?',
      answer: 'Yes, 100%. Once you load the Utilix web application, all scripts—including the canvas scaling, aspect ratio calculations, and file generation—execute locally on your computer’s CPU. You can disconnect your internet and continue resizing files without interruption.'
    },
    {
      question: 'Why does my resized file size sometimes change drastically?',
      answer: 'File size is directly determined by the total pixel grid volume and file format compression efficiency. Downscaling dimensions removes thousands of pixels, naturally shrinking the file. Additionally, exporting to WEBP can save an extra 30-80% of byte volume compared to PNG or JPEG.'
    }
  ],
  relatedTools: ['image-compressor', 'color-palette-generator', 'qrcode-generator', 'text-analyzer']
};

export default imageResizer;
