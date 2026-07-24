/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Scale,
  Compass,
  Thermometer,
  Gauge,
  Clock,
  HardDrive,
  Activity,
  Zap,
  Info,
  Copy,
  RotateCcw,
  BookOpen,
  CornerDownRight,
  Sparkles,
  Layers,
  ArrowRight,
  ArrowLeftRight,
  Check
} from 'lucide-react';

interface UnitConverterProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

// Full unit conversion category structures
interface Unit {
  id: string;
  name: string;
  symbol: string;
  ratio: number; // relative to base unit
}

interface ConversionCategory {
  id: string;
  name: string;
  icon: any;
  color: string;
  baseUnit: string;
  units: Unit[];
}

const CATEGORIES_DATA: ConversionCategory[] = [
  {
    id: 'length',
    name: 'Length',
    icon: Compass,
    color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20',
    baseUnit: 'm',
    units: [
      { id: 'm', name: 'Meters', symbol: 'm', ratio: 1 },
      { id: 'km', name: 'Kilometers', symbol: 'km', ratio: 1000 },
      { id: 'cm', name: 'Centimeters', symbol: 'cm', ratio: 0.01 },
      { id: 'mm', name: 'Millimeters', symbol: 'mm', ratio: 0.001 },
      { id: 'in', name: 'Inches', symbol: 'in', ratio: 0.0254 },
      { id: 'ft', name: 'Feet', symbol: 'ft', ratio: 0.3048 },
      { id: 'yd', name: 'Yards', symbol: 'yd', ratio: 0.9144 },
      { id: 'mi', name: 'Miles', symbol: 'mi', ratio: 1609.344 }
    ]
  },
  {
    id: 'weight',
    name: 'Weight / Mass',
    icon: Scale,
    color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20',
    baseUnit: 'kg',
    units: [
      { id: 'kg', name: 'Kilograms', symbol: 'kg', ratio: 1 },
      { id: 'g', name: 'Grams', symbol: 'g', ratio: 0.001 },
      { id: 'mg', name: 'Milligrams', symbol: 'mg', ratio: 0.000001 },
      { id: 'lb', name: 'Pounds', symbol: 'lb', ratio: 0.45359237 },
      { id: 'oz', name: 'Ounces', symbol: 'oz', ratio: 0.028349523125 },
      { id: 'st', name: 'Stones', symbol: 'st', ratio: 6.35029318 },
      { id: 't', name: 'Metric Tons', symbol: 't', ratio: 1000 }
    ]
  },
  {
    id: 'area',
    name: 'Area',
    icon: Layers,
    color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/20',
    baseUnit: 'm2',
    units: [
      { id: 'm2', name: 'Square Meters', symbol: 'm²', ratio: 1 },
      { id: 'km2', name: 'Square Kilometers', symbol: 'km²', ratio: 1000000 },
      { id: 'cm2', name: 'Square Centimeters', symbol: 'cm²', ratio: 0.0001 },
      { id: 'in2', name: 'Square Inches', symbol: 'in²', ratio: 0.00064516 },
      { id: 'ft2', name: 'Square Feet', symbol: 'ft²', ratio: 0.09290304 },
      { id: 'yd2', name: 'Square Yards', symbol: 'yd²', ratio: 0.83612736 },
      { id: 'ac', name: 'Acres', symbol: 'ac', ratio: 4046.8564224 },
      { id: 'ha', name: 'Hectares', symbol: 'ha', ratio: 10000 }
    ]
  },
  {
    id: 'volume',
    name: 'Volume',
    icon: RefreshCw,
    color: 'text-cyan-500 bg-cyan-50 dark:bg-cyan-950/20',
    baseUnit: 'L',
    units: [
      { id: 'L', name: 'Liters', symbol: 'L', ratio: 1 },
      { id: 'mL', name: 'Milliliters', symbol: 'mL', ratio: 0.001 },
      { id: 'm3', name: 'Cubic Meters', symbol: 'm³', ratio: 1000 },
      { id: 'gal', name: 'Gallons (US)', symbol: 'gal', ratio: 3.785411784 },
      { id: 'qt', name: 'Quarts (US)', symbol: 'qt', ratio: 0.946352946 },
      { id: 'pt', name: 'Pints (US)', symbol: 'pt', ratio: 0.473176473 },
      { id: 'cup', name: 'Cups (US)', symbol: 'cup', ratio: 0.236588236 },
      { id: 'floz', name: 'Fluid Ounces (US)', symbol: 'fl oz', ratio: 0.02957353 }
    ]
  },
  {
    id: 'temperature',
    name: 'Temperature',
    icon: Thermometer,
    color: 'text-red-500 bg-red-50 dark:bg-red-950/20',
    baseUnit: 'C',
    units: [
      { id: 'C', name: 'Celsius', symbol: '°C', ratio: 1 },
      { id: 'F', name: 'Fahrenheit', symbol: '°F', ratio: 1 },
      { id: 'K', name: 'Kelvin', symbol: 'K', ratio: 1 }
    ]
  },
  {
    id: 'speed',
    name: 'Speed',
    icon: Gauge,
    color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20',
    baseUnit: 'ms',
    units: [
      { id: 'ms', name: 'Meters / Second', symbol: 'm/s', ratio: 1 },
      { id: 'kmh', name: 'Kilometers / Hour', symbol: 'km/h', ratio: 1 / 3.6 },
      { id: 'mph', name: 'Miles / Hour', symbol: 'mph', ratio: 0.44704 },
      { id: 'kn', name: 'Knots', symbol: 'kt', ratio: 0.514444 }
    ]
  },
  {
    id: 'time',
    name: 'Time',
    icon: Clock,
    color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/20',
    baseUnit: 's',
    units: [
      { id: 's', name: 'Seconds', symbol: 's', ratio: 1 },
      { id: 'ms', name: 'Milliseconds', symbol: 'ms', ratio: 0.001 },
      { id: 'min', name: 'Minutes', symbol: 'min', ratio: 60 },
      { id: 'h', name: 'Hours', symbol: 'h', ratio: 3600 },
      { id: 'd', name: 'Days', symbol: 'd', ratio: 86400 },
      { id: 'wk', name: 'Weeks', symbol: 'wk', ratio: 604800 },
      { id: 'mo', name: 'Months (Avg)', symbol: 'mo', ratio: 2629746 },
      { id: 'yr', name: 'Years (Avg)', symbol: 'yr', ratio: 31556952 }
    ]
  },
  {
    id: 'datastorage',
    name: 'Data Storage',
    icon: HardDrive,
    color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/20',
    baseUnit: 'B',
    units: [
      { id: 'B', name: 'Bytes', symbol: 'B', ratio: 1 },
      { id: 'KB', name: 'Kilobytes', symbol: 'KB', ratio: 1000 },
      { id: 'MB', name: 'Megabytes', symbol: 'MB', ratio: 1000000 },
      { id: 'GB', name: 'Gigabytes', symbol: 'GB', ratio: 1000000000 },
      { id: 'TB', name: 'Terabytes', symbol: 'TB', ratio: 1000000000000 },
      { id: 'KiB', name: 'Kibibytes', symbol: 'KiB', ratio: 1024 },
      { id: 'MiB', name: 'Mebibytes', symbol: 'MiB', ratio: 1048576 },
      { id: 'GiB', name: 'Gibibytes', symbol: 'GiB', ratio: 1073741824 },
      { id: 'TiB', name: 'Tebibytes', symbol: 'TiB', ratio: 1099511627776 }
    ]
  },
  {
    id: 'energy',
    name: 'Energy',
    icon: Zap,
    color: 'text-yellow-500 bg-yellow-50 dark:bg-yellow-950/20',
    baseUnit: 'J',
    units: [
      { id: 'J', name: 'Joules', symbol: 'J', ratio: 1 },
      { id: 'kJ', name: 'Kilojoules', symbol: 'kJ', ratio: 1000 },
      { id: 'cal', name: 'Calories', symbol: 'cal', ratio: 4.184 },
      { id: 'kcal', name: 'Kilocalories', symbol: 'kcal', ratio: 4184 },
      { id: 'Wh', name: 'Watt-hours', symbol: 'Wh', ratio: 3600 },
      { id: 'kWh', name: 'Kilowatt-hours', symbol: 'kWh', ratio: 3600000 },
      { id: 'BTU', name: 'British Thermal Units', symbol: 'BTU', ratio: 1055.056 }
    ]
  },
  {
    id: 'pressure',
    name: 'Pressure',
    icon: Activity,
    color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20',
    baseUnit: 'Pa',
    units: [
      { id: 'Pa', name: 'Pascals', symbol: 'Pa', ratio: 1 },
      { id: 'kPa', name: 'Kilopascals', symbol: 'kPa', ratio: 1000 },
      { id: 'bar', name: 'Bar', symbol: 'bar', ratio: 100000 },
      { id: 'mbar', name: 'Millibar', symbol: 'mbar', ratio: 100 },
      { id: 'atm', name: 'Atmospheres', symbol: 'atm', ratio: 101325 },
      { id: 'Torr', name: 'Torr / mmHg', symbol: 'Torr', ratio: 133.3224 },
      { id: 'psi', name: 'Pounds / Sq Inch', symbol: 'psi', ratio: 6894.757 }
    ]
  }
];

// 10 frequently used presets
interface ConversionPreset {
  name: string;
  category: string;
  from: string;
  to: string;
}

const POPULAR_PRESETS: ConversionPreset[] = [
  { name: 'Celsius to Fahrenheit', category: 'temperature', from: 'C', to: 'F' },
  { name: 'Fahrenheit to Celsius', category: 'temperature', from: 'F', to: 'C' },
  { name: 'Meters to Feet', category: 'length', from: 'm', to: 'ft' },
  { name: 'Kilograms to Pounds', category: 'weight', from: 'kg', to: 'lb' },
  { name: 'Kilometers to Miles', category: 'length', from: 'km', to: 'mi' },
  { name: 'Gigabytes to Megabytes', category: 'datastorage', from: 'GB', to: 'MB' },
  { name: 'Miles / Hour to km / Hour', category: 'speed', from: 'mph', to: 'kmh' },
  { name: 'Litres to Gallons (US)', category: 'volume', from: 'L', to: 'gal' },
  { name: 'Joules to Calories', category: 'energy', from: 'J', to: 'cal' },
  { name: 'Atmospheres to PSI', category: 'pressure', from: 'atm', to: 'psi' }
];

export const UnitConverter: React.FC<UnitConverterProps> = ({ tool, onSelectTool }) => {
  // Core States
  const [activeCategory, setActiveCategory] = useState<ConversionCategory>(CATEGORIES_DATA[0]);
  const [inputValue, setInputValue] = useState<string>('1');
  const [fromUnitId, setFromUnitId] = useState<string>('');
  const [toUnitId, setToUnitId] = useState<string>('');
  const [precision, setPrecision] = useState<number>(4);
  const [result, setResult] = useState<number | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Initialize from/to units when active category changes
  useEffect(() => {
    if (activeCategory.units.length >= 2) {
      setFromUnitId(activeCategory.units[0].id);
      setToUnitId(activeCategory.units[1].id);
    }
  }, [activeCategory]);

  // Live conversion engine
  useEffect(() => {
    const val = parseFloat(inputValue);
    if (isNaN(val)) {
      setResult(null);
      return;
    }

    const fromUnit = activeCategory.units.find((u) => u.id === fromUnitId);
    const toUnit = activeCategory.units.find((u) => u.id === toUnitId);

    if (!fromUnit || !toUnit) {
      setResult(null);
      return;
    }

    if (activeCategory.id === 'temperature') {
      // Temperature uses specialized formulas instead of scalar ratios
      let celsiusVal = val;
      // Convert standard to Celsius base
      if (fromUnit.id === 'F') {
        celsiusVal = (val - 32) * 5 / 9;
      } else if (fromUnit.id === 'K') {
        celsiusVal = val - 273.15;
      }

      // Convert Celsius base to output unit
      if (toUnit.id === 'C') {
        setResult(celsiusVal);
      } else if (toUnit.id === 'F') {
        setResult(celsiusVal * 9 / 5 + 32);
      } else if (toUnit.id === 'K') {
        setResult(celsiusVal + 273.15);
      }
    } else {
      // General converter: value * (fromUnit.ratio / toUnit.ratio)
      const converted = val * (fromUnit.ratio / toUnit.ratio);
      setResult(converted);
    }
  }, [inputValue, fromUnitId, toUnitId, activeCategory]);

  // Actions
  const handleSwap = () => {
    const prevFrom = fromUnitId;
    setFromUnitId(toUnitId);
    setToUnitId(prevFrom);
  };

  const handleReset = () => {
    setInputValue('1');
    if (activeCategory.units.length >= 2) {
      setFromUnitId(activeCategory.units[0].id);
      setToUnitId(activeCategory.units[1].id);
    }
    setPrecision(4);
  };

  const handleCopy = () => {
    if (result === null) return;
    const formattedResult = result.toFixed(precision);
    const fromUnit = activeCategory.units.find((u) => u.id === fromUnitId);
    const toUnit = activeCategory.units.find((u) => u.id === toUnitId);
    const text = `${inputValue} ${fromUnit?.symbol || ''} = ${formattedResult} ${toUnit?.symbol || ''}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const applyPreset = (preset: ConversionPreset) => {
    const category = CATEGORIES_DATA.find((c) => c.id === preset.category);
    if (category) {
      setActiveCategory(category);
      // Wait for states to initialize
      setFromUnitId(preset.from);
      setToUnitId(preset.to);
    }
  };

  // Build formula text for display
  const getFormulaText = (): string => {
    const fromUnit = activeCategory.units.find((u) => u.id === fromUnitId);
    const toUnit = activeCategory.units.find((u) => u.id === toUnitId);
    if (!fromUnit || !toUnit) return '';

    if (activeCategory.id === 'temperature') {
      if (fromUnit.id === 'C' && toUnit.id === 'F') return 'Formula: (°C × 9/5) + 32 = °F';
      if (fromUnit.id === 'F' && toUnit.id === 'C') return 'Formula: (°F − 32) × 5/9 = °C';
      if (fromUnit.id === 'C' && toUnit.id === 'K') return 'Formula: °C + 273.15 = K';
      if (fromUnit.id === 'K' && toUnit.id === 'C') return 'Formula: K − 273.15 = °C';
      if (fromUnit.id === 'F' && toUnit.id === 'K') return 'Formula: (°F − 32) × 5/9 + 273.15 = K';
      if (fromUnit.id === 'K' && toUnit.id === 'F') return 'Formula: (K − 273.15) × 9/5 + 32 = °F';
      return 'Same temperature scales';
    }

    // Standard scaling formulas
    const ratioMultiplier = fromUnit.ratio / toUnit.ratio;
    return `Formula: Multiply the value in ${fromUnit.name} by ${ratioMultiplier.toExponential(6).replace(/e\+0/i, 'e').replace(/e\-0/i, 'e-')} to get the value in ${toUnit.name}.`;
  };

  const currentFromUnitObj = activeCategory.units.find((u) => u.id === fromUnitId);
  const currentToUnitObj = activeCategory.units.find((u) => u.id === toUnitId);

  return (
    <div className="w-full flex flex-col gap-10" id="unit-converter-workspace">
      
      {/* Category selector strip */}
      <div className="w-full overflow-x-auto flex pb-3 gap-2.5 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800" id="category-selector-strip">
        {CATEGORIES_DATA.map((cat) => {
          const Icon = cat.icon;
          const isSelected = activeCategory.id === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2.5 rounded-2xl font-bold font-sans text-xs md:text-sm flex items-center gap-2 border cursor-pointer shrink-0 transition-all ${
                isSelected
                  ? 'bg-indigo-600 border-transparent text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850'
              }`}
            >
              <Icon size={16} className={isSelected ? 'text-white' : 'text-slate-400 dark:text-slate-500'} />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main interactive cards layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Workspace Conversion Card (8 columns) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs relative">
            
            {/* Header section with category indicators */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-5">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${activeCategory.color}`}>
                  <activeCategory.icon size={18} />
                </div>
                <div>
                  <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                    Active Category: {activeCategory.name}
                  </h3>
                  <p className="font-sans text-[11px] text-slate-400 mt-0.5">
                    Live client-side precision mathematical computation.
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-all"
                title="Reset converter parameters"
              >
                <RotateCcw size={14} />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>

            {/* Inputs Group */}
            <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
              
              {/* Input Value */}
              <div className="md:col-span-3 flex flex-col gap-2">
                <label htmlFor="unit-input-value" className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                  Input Value
                </label>
                <input
                  id="unit-input-value"
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="e.g. 100"
                  className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-base font-bold focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                />
              </div>

              {/* From Unit Select */}
              <div className="md:col-span-3 flex flex-col gap-2">
                <label htmlFor="unit-from-select" className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                  From Unit
                </label>
                <select
                  id="unit-from-select"
                  value={fromUnitId}
                  onChange={(e) => setFromUnitId(e.target.value)}
                  className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-base font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {activeCategory.units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name} ({unit.symbol})
                    </option>
                  ))}
                </select>
              </div>

              {/* Swap Button Column */}
              <div className="md:col-span-1 flex justify-center pt-5">
                <button
                  onClick={handleSwap}
                  className="p-3 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-500/30 shadow-xs hover:shadow-md transition-all cursor-pointer"
                  title="Swap units"
                >
                  <ArrowLeftRight size={16} />
                </button>
              </div>

              {/* To Unit Select */}
              <div className="md:col-span-3 flex flex-col gap-2">
                <label htmlFor="unit-to-select" className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                  To Unit
                </label>
                <select
                  id="unit-to-select"
                  value={toUnitId}
                  onChange={(e) => setToUnitId(e.target.value)}
                  className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-base font-semibold focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {activeCategory.units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name} ({unit.symbol})
                    </option>
                  ))}
                </select>
              </div>

              {/* Precision selector */}
              <div className="md:col-span-1 flex flex-col gap-2">
                <label htmlFor="unit-precision-select" className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                  Decimals
                </label>
                <select
                  id="unit-precision-select"
                  value={precision}
                  onChange={(e) => setPrecision(parseInt(e.target.value))}
                  className="w-full px-2 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-base font-semibold focus:outline-none focus:border-indigo-500 text-center cursor-pointer"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Results Presentation Container */}
            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col gap-1 max-w-full">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
                  Conversion Result
                </span>
                <div className="flex items-baseline flex-wrap gap-2 text-slate-900 dark:text-white mt-1">
                  <span className="font-sans font-extrabold text-2xl md:text-3xl tracking-tight break-all">
                    {result !== null ? result.toFixed(precision) : '0'}
                  </span>
                  <span className="font-sans font-black text-base md:text-lg text-indigo-500 dark:text-indigo-400 uppercase tracking-wider">
                    {currentToUnitObj?.symbol || ''}
                  </span>
                </div>
                <div className="font-sans text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
                  {inputValue || '0'} {currentFromUnitObj?.name} is equivalent to {result !== null ? result.toFixed(precision) : '0'} {currentToUnitObj?.name}.
                </div>
              </div>

              {/* Action columns */}
              <div className="flex items-center gap-3 self-end md:self-center">
                {copied && (
                  <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-lg font-extrabold uppercase tracking-wider flex items-center gap-1 animate-fade-in">
                    <Check size={12} />
                    Copied!
                  </span>
                )}
                <button
                  disabled={result === null}
                  onClick={handleCopy}
                  className={`px-4 py-3 border text-xs font-bold flex items-center gap-1.5 rounded-xl cursor-pointer transition-all ${
                    result !== null
                      ? 'bg-indigo-600 hover:bg-indigo-700 border-transparent text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Copy size={14} />
                  Copy Value
                </button>
              </div>
            </div>

            {/* Formula display box */}
            <div className="flex items-start gap-3 bg-indigo-50/20 dark:bg-indigo-950/10 border border-indigo-100/30 dark:border-indigo-950/20 rounded-xl p-4 mt-2">
              <Info size={16} className="text-indigo-500 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="font-sans font-bold text-slate-850 dark:text-slate-200 text-xs md:text-sm">
                  Active Formula
                </span>
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 select-all leading-normal">
                  {getFormulaText()}
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Quick Presets Menu (4 columns) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-5 h-full shadow-xs">
            
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Sparkles size={16} className="text-indigo-500" />
                Conversion Presets
              </h3>
              <p className="font-sans text-xs text-slate-400 mt-1">
                Frequently used metric transitions for fast calculations.
              </p>
            </div>

            {/* Presets List */}
            <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[420px] pr-1">
              {POPULAR_PRESETS.map((preset, index) => {
                const categoryMeta = CATEGORIES_DATA.find((c) => c.id === preset.category);
                const fromUnitObj = categoryMeta?.units.find((u) => u.id === preset.from);
                const toUnitObj = categoryMeta?.units.find((u) => u.id === preset.to);

                return (
                  <button
                    key={index}
                    onClick={() => applyPreset(preset)}
                    className="w-full text-left p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/20 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 hover:border-indigo-500/20 flex items-center justify-between group transition-all cursor-pointer"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-sans font-bold text-slate-800 dark:text-slate-200 text-xs group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {preset.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {categoryMeta?.name} • {fromUnitObj?.symbol} &rarr; {toUnitObj?.symbol}
                      </span>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all" />
                  </button>
                );
              })}
            </div>

          </div>
        </div>

      </div>

      {/* Educational Article Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="educational-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <h2 id="educational-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <BookOpen className="text-indigo-500" />
            The Mathematics of Unit Conversion and Systems of Measurement
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Delve into the science of measurement, the structural history of SI vs. Imperial metrics, and how mathematically sound multipliers maintain conversion integrity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <CornerDownRight size={14} className="text-indigo-500" />
              SI vs. Imperial Systems
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Modern science and global commerce rely on two major measurement frameworks: the **International System of Units (SI)**—commonly referred to as the Metric System—and the **Imperial or US Customary System**. The Metric System is decimal-based (utilizing standard powers of 10), while the Imperial system is historical, relying on division ratios like 12 (inches to a foot) or 16 (ounces to a pound).
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <CornerDownRight size={14} className="text-indigo-500" />
              Dimensional Analysis Logic
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed font-normal">
              To guarantee that convertibility remains constant, our calculator employs **dimensional analysis** through a unified "base unit" translation mapping. Every registered physical unit features a constant scaling multiplier relative to its category's base unit. Converting from unit A to unit B is computed strictly as: 
              <code className="block mt-2 p-2 bg-slate-50 dark:bg-slate-950 text-[11px] rounded-lg font-mono text-slate-500 dark:text-slate-400">
                ValueB = ValueA * (RatioA / RatioB)
              </code>
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
              <CornerDownRight size={14} className="text-indigo-500" />
              Thermal and Digital Anomalies
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Not all metrics follow simple multipliers. Temperature calculations utilize algebraic equations to offset thermodynamic zeros (Fahrenheit offsets by 32, Kelvin offsets by 273.15). Similarly, Data Storage requires dual representation: decimal storage (KB = 1000 Bytes) for consumer storage, and binary storage (KiB = 1024 Bytes) for exact operating system addressing.
            </p>
          </div>
        </div>

        {/* FAQ LIST Section */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 flex flex-col gap-6">
          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg tracking-tight">
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="converter-faq-grid">
            {tool.faq.map((faqItem: any, index: number) => (
              <div
                key={index}
                className="p-5 rounded-2xl bg-slate-50/60 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-2.5 hover:shadow-md transition-shadow"
              >
                <h4 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
                  {faqItem.question}
                </h4>
                <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {faqItem.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default UnitConverter;
