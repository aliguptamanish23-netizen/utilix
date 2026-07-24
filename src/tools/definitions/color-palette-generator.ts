/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tool } from '../../types';

export const colorPaletteGenerator: Tool = {
  id: 'color-palette-generator',
  name: 'Color Palette & Harmony Generator',
  category: 'color',
  description: 'Generate beautiful harmonious color schemes and design palettes from a base color.',
  iconName: 'Palette',
  metaTitle: 'Harmonious Color Palette Generator | Free Design Tool | Utilix',
  metaDescription: 'Generate dynamic analogous, monochromatic, complementary, and triad color schemes instantly in hex and rgb formatting.',
  inputs: [
    {
      id: 'baseColor',
      label: 'Base Hex Color',
      type: 'color',
      defaultValue: '#2563EB'
    },
    {
      id: 'harmonyType',
      label: 'Harmony Scheme',
      type: 'select',
      defaultValue: 'monochromatic',
      options: [
        { label: 'Monochromatic (Clean)', value: 'monochromatic' },
        { label: 'Analogous (Warm)', value: 'analogous' },
        { label: 'Complementary (High Contrast)', value: 'complementary' },
        { label: 'Triadic (Vibrant)', value: 'triadic' }
      ]
    }
  ],
  outputs: [
    {
      id: 'swatches',
      label: 'Generated Palette Swatches',
      type: 'color-box'
    },
    {
      id: 'rgbAndHsl',
      label: 'Color Value Declarations (JSON)',
      type: 'code',
      language: 'json'
    }
  ],
  execute: (inputs) => {
    const hex = inputs.baseColor || '#2563EB';
    
    // Hex to HSL helpers
    const hexToRgb = (hexStr: string) => {
      const clean = hexStr.replace('#', '');
      const r = parseInt(clean.substring(0, 2), 16) || 0;
      const g = parseInt(clean.substring(2, 4), 16) || 0;
      const b = parseInt(clean.substring(4, 6), 16) || 0;
      return { r, g, b };
    };

    const rgbToHsl = (r: number, g: number, b: number) => {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;

      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    };

    const hslToHex = (h: number, s: number, l: number) => {
      l /= 100;
      const a = (s * Math.min(l, 1 - l)) / 100;
      const f = (n: number) => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
      };
      return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
    };

    const { r, g, b } = hexToRgb(hex);
    const { h, s, l } = rgbToHsl(r, g, b);

    const palette: string[] = [];
    const harmony = inputs.harmonyType || 'monochromatic';

    if (harmony === 'monochromatic') {
      palette.push(hslToHex(h, s, Math.max(15, l - 30)));
      palette.push(hslToHex(h, s, Math.max(25, l - 15)));
      palette.push(hex.toUpperCase());
      palette.push(hslToHex(h, s, Math.min(90, l + 15)));
      palette.push(hslToHex(h, s, Math.min(95, l + 30)));
    } else if (harmony === 'analogous') {
      palette.push(hslToHex((h + 330) % 360, s, l));
      palette.push(hslToHex((h + 345) % 360, s, l));
      palette.push(hex.toUpperCase());
      palette.push(hslToHex((h + 15) % 360, s, l));
      palette.push(hslToHex((h + 30) % 360, s, l));
    } else if (harmony === 'complementary') {
      palette.push(hslToHex(h, s, Math.max(20, l - 20)));
      palette.push(hex.toUpperCase());
      palette.push(hslToHex(h, Math.max(10, s - 30), Math.min(90, l + 20)));
      palette.push(hslToHex((h + 180) % 360, s, l));
      palette.push(hslToHex((h + 180) % 360, s, Math.max(20, l - 20)));
    } else if (harmony === 'triadic') {
      palette.push(hex.toUpperCase());
      palette.push(hslToHex((h + 120) % 360, s, l));
      palette.push(hslToHex((h + 120) % 360, s, Math.max(20, l - 20)));
      palette.push(hslToHex((h + 240) % 360, s, l));
      palette.push(hslToHex((h + 240) % 360, s, Math.max(20, l - 20)));
    }

    const swatchesDetails = palette.map(colorHex => {
      const rgbVals = hexToRgb(colorHex);
      const hslVals = rgbToHsl(rgbVals.r, rgbVals.g, rgbVals.b);
      return {
        hex: colorHex,
        rgb: `rgb(${rgbVals.r}, ${rgbVals.g}, ${rgbVals.b})`,
        hsl: `hsl(${hslVals.h}, ${hslVals.s}%, ${hslVals.l}%)`
      };
    });

    return {
      swatches: palette, // Array of hex colors for rendering
      rgbAndHsl: JSON.stringify(swatchesDetails, null, 2)
    };
  },
  faq: [
    {
      question: 'How do I use these color palettes in my CSS?',
      answer: 'You can easily copy any HEX code by clicking directly on the color swatch. The JSON output also provides ready-to-paste HEX, RGB, and HSL formats for Tailwind, CSS, or CSS-in-JS configurations.'
    },
    {
      question: 'What harmony rules does the tool support?',
      answer: 'It supports Monochromatic (varied lightness), Analogous (adjacent hues on the color wheel), Complementary (colors directly opposite each other), and Triadic (three colors spaced equally around the wheel).'
    }
  ],
  relatedTools: ['text-analyzer', 'password-generator', 'json-formatter-validator']
};

export default colorPaletteGenerator;
