/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  FileText,
  Image,
  AlignLeft,
  Code,
  Calculator,
  RefreshCw,
  QrCode,
  Lock,
  Calendar,
  Palette,
  Search,
  Moon,
  Sun,
  Copy,
  Check,
  Share2,
  ArrowLeft,
  ArrowRight,
  Info,
  CheckCircle,
  Sparkles,
  Menu,
  X,
  Play,
  RotateCcw,
  BookOpen,
  ChevronRight,
  Monitor,
  Zap,
  ShieldCheck,
  Cpu,
  Scale,
  Percent,
  TrendingUp,
  DollarSign,
  Columns,
  ChevronsLeftRight
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<any>> = {
  FileText,
  Image,
  AlignLeft,
  Code,
  Calculator,
  RefreshCw,
  QrCode,
  Lock,
  Calendar,
  Palette,
  Search,
  Moon,
  Sun,
  Copy,
  Check,
  Share2,
  ArrowLeft,
  ArrowRight,
  Info,
  CheckCircle,
  Sparkles,
  Menu,
  X,
  Play,
  RotateCcw,
  BookOpen,
  ChevronRight,
  Monitor,
  Zap,
  ShieldCheck,
  Cpu,
  Scale,
  Percent,
  TrendingUp,
  DollarSign,
  Columns,
  ChevronsLeftRight
};

interface LucideIconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  className?: string;
  size?: number;
}

export const LucideIcon: React.FC<LucideIconProps> = ({ name, className = '', size, ...props }) => {
  const IconComponent = iconMap[name];
  
  if (!IconComponent) {
    // Fallback to Code icon if not found
    const Fallback = iconMap['Code'];
    return <Fallback className={className} size={size} {...props} />;
  }

  return <IconComponent className={className} size={size} {...props} />;
};

export default LucideIcon;
