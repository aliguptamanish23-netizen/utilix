/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Percent,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Info,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  HelpCircle,
  BookOpen,
  Calculator,
  History,
  Trash2,
  Share2,
  Sparkle
} from 'lucide-react';

interface PercentageCalculatorProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

interface HistoryItem {
  id: string;
  timestamp: string;
  mode: string;
  expression: string;
  result: string;
}

type ModeType = 'of' | 'is-what' | 'increase' | 'decrease' | 'difference' | 'reverse' | 'change';

export const PercentageCalculator: React.FC<PercentageCalculatorProps> = ({ tool, onSelectTool }) => {
  // Mode selection state
  const [activeMode, setActiveMode] = useState<ModeType>('of');
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedHistoryId, setCopiedHistoryId] = useState<string | null>(null);

  // Mode 1: What is X% of Y?
  const [m1X, setM1X] = useState<string>('15');
  const [m1Y, setM1Y] = useState<string>('120');

  // Mode 2: X is what percentage of Y?
  const [m2X, setM2X] = useState<string>('42');
  const [m2Y, setM2Y] = useState<string>('50');

  // Mode 3: Percentage Increase
  const [m3X, setM3X] = useState<string>('80');
  const [m3Y, setM3Y] = useState<string>('25');

  // Mode 4: Percentage Decrease
  const [m4X, setM4X] = useState<string>('200');
  const [m4Y, setM4Y] = useState<string>('30');

  // Mode 5: Percentage Difference
  const [m5X, setM5X] = useState<string>('120');
  const [m5Y, setM5Y] = useState<string>('100');

  // Mode 6: Reverse Percentage
  const [m6Type, setM6Type] = useState<'of-what' | 'after-inc' | 'after-dec'>('of-what');
  const [m6X, setM6X] = useState<string>('15');
  const [m6Y, setM6Y] = useState<string>('20');

  // Mode 7: Percentage Change (from X to Y)
  const [m7X, setM7X] = useState<string>('50');
  const [m7Y, setM7Y] = useState<string>('65');

  // Calculation outputs
  const [resultText, setResultText] = useState<string>('');
  const [resultNumber, setResultNumber] = useState<number | null>(null);
  const [formulaText, setFormulaText] = useState<string>('');
  const [stepsText, setStepsText] = useState<string>('');

  // History state (current session only)
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Format helper to display clean numbers
  const formatNum = (num: number, decimals: number = 4): string => {
    if (isNaN(num) || !isFinite(num)) return '0';
    // If it is integer, return as is
    if (num % 1 === 0) return num.toString();
    // Otherwise limit decimals but slice trailing zeros
    const fixed = num.toFixed(decimals);
    return parseFloat(fixed).toString();
  };

  // Run calculation instantly based on active inputs
  useEffect(() => {
    let resVal: number | null = null;
    let resStr = '';
    let formulaStr = '';
    let stepsStr = '';

    const x1 = parseFloat(m1X);
    const y1 = parseFloat(m1Y);

    const x2 = parseFloat(m2X);
    const y2 = parseFloat(m2Y);

    const x3 = parseFloat(m3X);
    const y3 = parseFloat(m3Y);

    const x4 = parseFloat(m4X);
    const y4 = parseFloat(m4Y);

    const x5 = parseFloat(m5X);
    const y5 = parseFloat(m5Y);

    const x6 = parseFloat(m6X);
    const y6 = parseFloat(m6Y);

    const x7 = parseFloat(m7X);
    const y7 = parseFloat(m7Y);

    switch (activeMode) {
      case 'of':
        formulaStr = 'Result = (X / 100) * Y';
        if (!isNaN(x1) && !isNaN(y1)) {
          resVal = (x1 / 100) * y1;
          resStr = `${formatNum(x1)}% of ${formatNum(y1)} is ${formatNum(resVal)}`;
          stepsStr = `1. Convert percentage to decimal: ${formatNum(x1)} / 100 = ${formatNum(x1 / 100)}\n` +
                     `2. Multiply by value: ${formatNum(x1 / 100)} × ${formatNum(y1)} = ${formatNum(resVal)}`;
        } else {
          resStr = 'Please enter valid inputs.';
        }
        break;

      case 'is-what':
        formulaStr = 'Percentage (%) = (X / Y) * 100';
        if (!isNaN(x2) && !isNaN(y2)) {
          if (y2 === 0) {
            resStr = 'Error: Division by zero is undefined.';
          } else {
            resVal = (x2 / y2) * 100;
            resStr = `${formatNum(x2)} is ${formatNum(resVal)}% of ${formatNum(y2)}`;
            stepsStr = `1. Divide part by total: ${formatNum(x2)} / ${formatNum(y2)} = ${formatNum(x2 / y2, 6)}\n` +
                       `2. Convert to percentage: ${formatNum(x2 / y2, 6)} × 100 = ${formatNum(resVal)}%`;
          }
        } else {
          resStr = 'Please enter valid inputs.';
        }
        break;

      case 'increase':
        formulaStr = 'New Value = X * (1 + Y / 100)';
        if (!isNaN(x3) && !isNaN(y3)) {
          const increaseAmt = x3 * (y3 / 100);
          resVal = x3 + increaseAmt;
          resStr = `Increasing ${formatNum(x3)} by ${formatNum(y3)}% results in ${formatNum(resVal)} (Increase: +${formatNum(increaseAmt)})`;
          stepsStr = `1. Calculate increase amount: ${formatNum(x3)} × (${formatNum(y3)} / 100) = ${formatNum(increaseAmt)}\n` +
                     `2. Add increase to original: ${formatNum(x3)} + ${formatNum(increaseAmt)} = ${formatNum(resVal)}`;
        } else {
          resStr = 'Please enter valid inputs.';
        }
        break;

      case 'decrease':
        formulaStr = 'New Value = X * (1 - Y / 100)';
        if (!isNaN(x4) && !isNaN(y4)) {
          const decreaseAmt = x4 * (y4 / 100);
          resVal = x4 - decreaseAmt;
          resStr = `Decreasing ${formatNum(x4)} by ${formatNum(y4)}% results in ${formatNum(resVal)} (Decrease: -${formatNum(decreaseAmt)})`;
          stepsStr = `1. Calculate decrease amount: ${formatNum(x4)} × (${formatNum(y4)} / 100) = ${formatNum(decreaseAmt)}\n` +
                     `2. Subtract decrease from original: ${formatNum(x4)} - ${formatNum(decreaseAmt)} = ${formatNum(resVal)}`;
        } else {
          resStr = 'Please enter valid inputs.';
        }
        break;

      case 'difference':
        formulaStr = 'Difference (%) = (|X - Y| / ((X + Y) / 2)) * 100';
        if (!isNaN(x5) && !isNaN(y5)) {
          const absDiff = Math.abs(x5 - y5);
          const average = (x5 + y5) / 2;
          if (average === 0) {
            resStr = 'Error: The average of both inputs is zero (division by zero).';
          } else {
            resVal = (absDiff / average) * 100;
            resStr = `The percentage difference between ${formatNum(x5)} and ${formatNum(y5)} is ${formatNum(resVal)}%`;
            stepsStr = `1. Find absolute difference: |${formatNum(x5)} - ${formatNum(y5)}| = ${formatNum(absDiff)}\n` +
                       `2. Find average of numbers: (${formatNum(x5)} + ${formatNum(y5)}) / 2 = ${formatNum(average)}\n` +
                       `3. Divide difference by average: ${formatNum(absDiff)} / ${formatNum(average)} = ${formatNum(absDiff / average, 6)}\n` +
                       `4. Convert to percentage: ${formatNum(absDiff / average, 6)} × 100 = ${formatNum(resVal)}%`;
          }
        } else {
          resStr = 'Please enter valid inputs.';
        }
        break;

      case 'reverse':
        if (m6Type === 'of-what') {
          formulaStr = 'Original Value = X / (Y / 100)';
          if (!isNaN(x6) && !isNaN(y6)) {
            if (y6 === 0) {
              resStr = 'Error: Percentage cannot be 0%.';
            } else {
              resVal = x6 / (y6 / 100);
              resStr = `If ${formatNum(x6)} is ${formatNum(y6)}% of a total, the total is ${formatNum(resVal)}`;
              stepsStr = `1. Convert percent to decimal: ${formatNum(y6)} / 100 = ${formatNum(y6 / 100)}\n` +
                         `2. Divide value by decimal: ${formatNum(x6)} / ${formatNum(y6 / 100)} = ${formatNum(resVal)}`;
            }
          } else {
            resStr = 'Please enter valid inputs.';
          }
        } else if (m6Type === 'after-inc') {
          formulaStr = 'Original Value = X / (1 + Y / 100)';
          if (!isNaN(x6) && !isNaN(y6)) {
            const factor = 1 + (y6 / 100);
            if (factor === 0) {
              resStr = 'Error: Invalid calculation factors.';
            } else {
              resVal = x6 / factor;
              const markup = x6 - resVal;
              resStr = `If ${formatNum(x6)} is after a ${formatNum(y6)}% increase, the original value was ${formatNum(resVal)} (Markup: +${formatNum(markup)})`;
              stepsStr = `1. Calculate growth factor: 1 + (${formatNum(y6)} / 100) = ${formatNum(factor)}\n` +
                         `2. Divide final value by growth factor: ${formatNum(x6)} / ${formatNum(factor)} = ${formatNum(resVal)}`;
            }
          } else {
            resStr = 'Please enter valid inputs.';
          }
        } else {
          formulaStr = 'Original Value = X / (1 - Y / 100)';
          if (!isNaN(x6) && !isNaN(y6)) {
            const factor = 1 - (y6 / 100);
            if (factor === 0) {
              resStr = 'Error: Percentage decrease cannot be 100% (original value is infinite).';
            } else {
              resVal = x6 / factor;
              const markdown = resVal - x6;
              resStr = `If ${formatNum(x6)} is after a ${formatNum(y6)}% decrease, the original value was ${formatNum(resVal)} (Saved: ${formatNum(markdown)})`;
              stepsStr = `1. Calculate reduction factor: 1 - (${formatNum(y6)} / 100) = ${formatNum(factor)}\n` +
                         `2. Divide final value by reduction factor: ${formatNum(x6)} / ${formatNum(factor)} = ${formatNum(resVal)}`;
            }
          } else {
            resStr = 'Please enter valid inputs.';
          }
        }
        break;

      case 'change':
        formulaStr = 'Percentage Change (%) = ((Y - X) / X) * 100';
        if (!isNaN(x7) && !isNaN(y7)) {
          if (x7 === 0) {
            resStr = 'Error: Original starting value cannot be 0.';
          } else {
            const diff = y7 - x7;
            resVal = (diff / x7) * 100;
            const direction = resVal >= 0 ? 'increase' : 'decrease';
            resStr = `Changing from ${formatNum(x7)} to ${formatNum(y7)} is a ${formatNum(Math.abs(resVal))}% ${direction} (Difference: ${formatNum(diff)})`;
            stepsStr = `1. Calculate difference: ${formatNum(y7)} - ${formatNum(x7)} = ${formatNum(diff)}\n` +
                       `2. Divide difference by starting value: ${formatNum(diff)} / ${formatNum(x7)} = ${formatNum(diff / x7, 6)}\n` +
                       `3. Multiply by 100 to get percentage: ${formatNum(diff / x7, 6)} × 100 = ${formatNum(resVal)}%`;
          }
        } else {
          resStr = 'Please enter valid inputs.';
        }
        break;
    }

    setResultText(resStr);
    setResultNumber(resVal);
    setFormulaText(formulaStr);
    setStepsText(stepsStr);
  }, [activeMode, m1X, m1Y, m2X, m2Y, m3X, m3Y, m4X, m4Y, m5X, m5Y, m6Type, m6X, m6Y, m7X, m7Y]);

  // Push to history when user explicitly logs or saves, or auto-log on valid calculations with small debounce
  const logToHistory = () => {
    if (!resultText || resultText.startsWith('Please') || resultText.startsWith('Error')) return;

    // Check if duplicate of last item
    if (history.length > 0 && history[0].result === resultText) return;

    let expr = '';
    switch (activeMode) {
      case 'of':
        expr = `${m1X}% of ${m1Y}`;
        break;
      case 'is-what':
        expr = `${m2X} is what % of ${m2Y}`;
        break;
      case 'increase':
        expr = `${m3X} + ${m3Y}%`;
        break;
      case 'decrease':
        expr = `${m4X} - ${m4Y}%`;
        break;
      case 'difference':
        expr = `Diff between ${m5X} and ${m5Y}`;
        break;
      case 'reverse':
        if (m6Type === 'of-what') {
          expr = `${m6X} is ${m6Y}% of X`;
        } else if (m6Type === 'after-inc') {
          expr = `${m6X} after ${m6Y}% inc`;
        } else {
          expr = `${m6X} after ${m6Y}% dec`;
        }
        break;
      case 'change':
        expr = `Change from ${m7X} to ${m7Y}`;
        break;
    }

    const newItem: HistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      mode: activeMode.toUpperCase(),
      expression: expr,
      result: resultText
    };

    setHistory((prev) => [newItem, ...prev.slice(0, 19)]); // Keep last 20
  };

  const handleClear = () => {
    switch (activeMode) {
      case 'of':
        setM1X('');
        setM1Y('');
        break;
      case 'is-what':
        setM2X('');
        setM2Y('');
        break;
      case 'increase':
        setM3X('');
        setM3Y('');
        break;
      case 'decrease':
        setM4X('');
        setM4Y('');
        break;
      case 'difference':
        setM5X('');
        setM5Y('');
        break;
      case 'reverse':
        setM6X('');
        setM6Y('');
        break;
      case 'change':
        setM7X('');
        setM7Y('');
        break;
    }
  };

  const handleCopyResult = () => {
    if (!resultText) return;
    navigator.clipboard.writeText(resultText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyHistory = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHistoryId(id);
    setTimeout(() => setCopiedHistoryId(null), 1500);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const loadFromHistoryItem = (item: HistoryItem) => {
    // Attempt to parse state parameters back if desired, or simply set active mode and result
    const lowerMode = item.mode.toLowerCase() as ModeType;
    if (['of', 'is-what', 'increase', 'decrease', 'difference', 'reverse', 'change'].includes(lowerMode)) {
      setActiveMode(lowerMode);
    }
  };

  return (
    <div className="w-full flex flex-col gap-10 animate-fade-in" id="percentage-calculator-workspace">
      
      {/* Workspace Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Mode Selector Tabs (4 Columns) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 flex flex-col gap-5 shadow-xs">
            
            {/* Header Title */}
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Percent size={18} className="text-emerald-500" />
                Calculation Modes
              </h3>
              <p className="font-sans text-[11px] text-slate-400 mt-1">
                Select your mathematical model from the list below.
              </p>
            </div>

            {/* Selection Buttons */}
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setActiveMode('of')}
                className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                  activeMode === 'of'
                    ? 'border-emerald-500 bg-emerald-50/15 dark:bg-emerald-950/10 text-slate-900 dark:text-white ring-2 ring-emerald-500/10'
                    : 'border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/5 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${activeMode === 'of' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  <Calculator size={14} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-extrabold text-xs">What is X% of Y?</span>
                  <span className="text-[10px] text-slate-400">Calculate values, sales taxes, or shares.</span>
                </div>
              </button>

              <button
                onClick={() => setActiveMode('is-what')}
                className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                  activeMode === 'is-what'
                    ? 'border-emerald-500 bg-emerald-50/15 dark:bg-emerald-950/10 text-slate-900 dark:text-white ring-2 ring-emerald-500/10'
                    : 'border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/5 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${activeMode === 'is-what' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  <Percent size={14} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-extrabold text-xs">X is what % of Y?</span>
                  <span className="text-[10px] text-slate-400">Find grade scores, mark ratios, or proportions.</span>
                </div>
              </button>

              <button
                onClick={() => setActiveMode('increase')}
                className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                  activeMode === 'increase'
                    ? 'border-emerald-500 bg-emerald-50/15 dark:bg-emerald-950/10 text-slate-900 dark:text-white ring-2 ring-emerald-500/10'
                    : 'border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/5 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${activeMode === 'increase' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  <TrendingUp size={14} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-extrabold text-xs">Percentage Increase</span>
                  <span className="text-[10px] text-slate-400">Increase values by a percentage (e.g. markups).</span>
                </div>
              </button>

              <button
                onClick={() => setActiveMode('decrease')}
                className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                  activeMode === 'decrease'
                    ? 'border-emerald-500 bg-emerald-50/15 dark:bg-emerald-950/10 text-slate-900 dark:text-white ring-2 ring-emerald-500/10'
                    : 'border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/5 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${activeMode === 'decrease' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  <TrendingDown size={14} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-extrabold text-xs">Percentage Decrease</span>
                  <span className="text-[10px] text-slate-400">Apply discounts, markdowns, or resource drops.</span>
                </div>
              </button>

              <button
                onClick={() => setActiveMode('difference')}
                className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                  activeMode === 'difference'
                    ? 'border-emerald-500 bg-emerald-50/15 dark:bg-emerald-950/10 text-slate-900 dark:text-white ring-2 ring-emerald-500/10'
                    : 'border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/5 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${activeMode === 'difference' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  <ArrowRight size={14} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-extrabold text-xs">Percentage Difference</span>
                  <span className="text-[10px] text-slate-400">Calculate percentage spread between two values.</span>
                </div>
              </button>

              <button
                onClick={() => setActiveMode('reverse')}
                className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                  activeMode === 'reverse'
                    ? 'border-emerald-500 bg-emerald-50/15 dark:bg-emerald-950/10 text-slate-900 dark:text-white ring-2 ring-emerald-500/10'
                    : 'border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/5 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${activeMode === 'reverse' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  <RotateCcw size={14} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-extrabold text-xs">Reverse Percentage</span>
                  <span className="text-[10px] text-slate-400">Recover original pre-discount or pre-tax values.</span>
                </div>
              </button>

              <button
                onClick={() => setActiveMode('change')}
                className={`p-3.5 rounded-xl border text-left font-sans flex items-start gap-3 transition-all cursor-pointer ${
                  activeMode === 'change'
                    ? 'border-emerald-500 bg-emerald-50/15 dark:bg-emerald-950/10 text-slate-900 dark:text-white ring-2 ring-emerald-500/10'
                    : 'border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/5 text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${activeMode === 'change' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  <TrendingUp size={14} className="transform rotate-45" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-extrabold text-xs">Percentage Change</span>
                  <span className="text-[10px] text-slate-400">Calculate increase/decrease rates from start to end.</span>
                </div>
              </button>
            </div>

          </div>
        </div>

        {/* Right Column: Calculations & Results Pane (8 Columns) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Main Interactive Form Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs relative">
            
            {/* Form Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Calculator size={16} className="text-emerald-500" />
                {activeMode === 'of' && 'Calculate X% of Y'}
                {activeMode === 'is-what' && 'Find what percentage X is of Y'}
                {activeMode === 'increase' && 'Calculate Percentage Increase'}
                {activeMode === 'decrease' && 'Calculate Percentage Decrease'}
                {activeMode === 'difference' && 'Find Percentage Difference'}
                {activeMode === 'reverse' && 'Reverse Percentage Engine'}
                {activeMode === 'change' && 'Percentage Change Calculator'}
              </h3>
              
              <div className="flex gap-2">
                <button
                  onClick={handleClear}
                  className="p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all border border-slate-100 dark:border-slate-850"
                  title="Clear current inputs"
                >
                  <Trash2 size={13} />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Inputs Group depending on mode */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 py-2">
              
              {/* MODE 1 inputs */}
              {activeMode === 'of' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Percentage (X)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={m1X}
                        onChange={(e) => setM1X(e.target.value)}
                        placeholder="e.g. 15"
                        className="w-full pl-4 pr-10 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 font-black text-sm">%</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Total Value (Y)
                    </label>
                    <input
                      type="number"
                      value={m1Y}
                      onChange={(e) => setM1Y(e.target.value)}
                      placeholder="e.g. 120"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                </>
              )}

              {/* MODE 2 inputs */}
              {activeMode === 'is-what' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Value Part (X)
                    </label>
                    <input
                      type="number"
                      value={m2X}
                      onChange={(e) => setM2X(e.target.value)}
                      placeholder="e.g. 42"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Whole Total (Y)
                    </label>
                    <input
                      type="number"
                      value={m2Y}
                      onChange={(e) => setM2Y(e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                </>
              )}

              {/* MODE 3 inputs */}
              {activeMode === 'increase' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Initial Value (X)
                    </label>
                    <input
                      type="number"
                      value={m3X}
                      onChange={(e) => setM3X(e.target.value)}
                      placeholder="e.g. 80"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Percentage Increase (Y)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={m3Y}
                        onChange={(e) => setM3Y(e.target.value)}
                        placeholder="e.g. 25"
                        className="w-full pl-4 pr-10 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 font-black text-sm">%</span>
                    </div>
                  </div>
                </>
              )}

              {/* MODE 4 inputs */}
              {activeMode === 'decrease' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Initial Value (X)
                    </label>
                    <input
                      type="number"
                      value={m4X}
                      onChange={(e) => setM4X(e.target.value)}
                      placeholder="e.g. 200"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Percentage Decrease (Y)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={m4Y}
                        onChange={(e) => setM4Y(e.target.value)}
                        placeholder="e.g. 30"
                        className="w-full pl-4 pr-10 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 font-black text-sm">%</span>
                    </div>
                  </div>
                </>
              )}

              {/* MODE 5 inputs */}
              {activeMode === 'difference' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      First Value (X)
                    </label>
                    <input
                      type="number"
                      value={m5X}
                      onChange={(e) => setM5X(e.target.value)}
                      placeholder="e.g. 120"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Second Value (Y)
                    </label>
                    <input
                      type="number"
                      value={m5Y}
                      onChange={(e) => setM5Y(e.target.value)}
                      placeholder="e.g. 100"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                </>
              )}

              {/* MODE 6 inputs */}
              {activeMode === 'reverse' && (
                <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-12 gap-5">
                  <div className="md:col-span-12 flex flex-wrap gap-2 mb-1">
                    <button
                      onClick={() => setM6Type('of-what')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono uppercase tracking-wider border transition-all cursor-pointer ${
                        m6Type === 'of-what'
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'border-slate-100 dark:border-slate-850 text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      X is Y% of what?
                    </button>
                    <button
                      onClick={() => setM6Type('after-inc')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono uppercase tracking-wider border transition-all cursor-pointer ${
                        m6Type === 'after-inc'
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'border-slate-100 dark:border-slate-850 text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      X is after Y% Increase
                    </button>
                    <button
                      onClick={() => setM6Type('after-dec')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono uppercase tracking-wider border transition-all cursor-pointer ${
                        m6Type === 'after-dec'
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'border-slate-100 dark:border-slate-850 text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      X is after Y% Decrease
                    </button>
                  </div>
                  
                  <div className="md:col-span-6 flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Result Value (X)
                    </label>
                    <input
                      type="number"
                      value={m6X}
                      onChange={(e) => setM6X(e.target.value)}
                      placeholder="e.g. 15"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  
                  <div className="md:col-span-6 flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Percentage (Y)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={m6Y}
                        onChange={(e) => setM6Y(e.target.value)}
                        placeholder="e.g. 20"
                        className="w-full pl-4 pr-10 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 font-black text-sm">%</span>
                    </div>
                  </div>
                </div>
              )}

              {/* MODE 7 inputs */}
              {activeMode === 'change' && (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      From Starting Value (X)
                    </label>
                    <input
                      type="number"
                      value={m7X}
                      onChange={(e) => setM7X(e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      To Ending Value (Y)
                    </label>
                    <input
                      type="number"
                      value={m7Y}
                      onChange={(e) => setM7Y(e.target.value)}
                      placeholder="e.g. 65"
                      className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                </>
              )}

            </div>

            {/* Dynamic Real-time Calculations Output Banner */}
            <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-200/30 dark:border-emerald-900/30 rounded-[2rem] p-8 text-center relative overflow-hidden flex flex-col gap-4">
              <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                <Percent size={120} className="text-emerald-600" />
              </div>
              
              <span className="text-[10px] tracking-widest font-black uppercase text-emerald-600 dark:text-emerald-400 font-mono">
                Calculated Precise Result
              </span>

              {/* Large visually impressive numbers */}
              <div className="min-h-[50px] flex items-center justify-center py-2 px-4">
                {resultNumber !== null ? (
                  <h4 className="font-sans font-black text-3xl md:text-4xl text-slate-900 dark:text-white tracking-tight break-all max-w-full">
                    {formatNum(resultNumber, 6)}
                  </h4>
                ) : (
                  <h4 className="font-sans font-black text-xl text-slate-400 animate-pulse">
                    Awaiting values...
                  </h4>
                )}
              </div>

              {/* Verbal Result string */}
              <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-normal max-w-md mx-auto font-medium">
                {resultText}
              </p>

              {/* Copy / Save Buttons */}
              {resultNumber !== null && (
                <div className="flex flex-wrap justify-center gap-3 mt-4 border-t border-slate-200/40 dark:border-slate-800/40 pt-5">
                  <button
                    onClick={handleCopyResult}
                    className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                    <span>{copied ? 'Copied Result!' : 'Copy Result'}</span>
                  </button>
                  <button
                    onClick={logToHistory}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-500/10"
                  >
                    <History size={13} />
                    <span>Log to Session History</span>
                  </button>
                </div>
              )}
            </div>

            {/* Formula Explanation inside calculation card */}
            {formulaText && (
              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-850 rounded-2xl flex flex-col gap-2.5">
                <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono block">
                  Step-by-Step Formula explanation
                </span>
                <div className="flex items-start gap-2.5">
                  <div className="p-1 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 rounded mt-0.5 font-mono text-xs font-bold shrink-0">
                    Formula
                  </div>
                  <code className="text-xs font-mono text-slate-700 dark:text-slate-300 select-all font-bold mt-1 break-all">
                    {formulaText}
                  </code>
                </div>
                {stepsText && (
                  <div className="border-t border-slate-200/40 dark:border-slate-800/40 pt-2 flex flex-col gap-1 text-[11px] font-mono leading-relaxed text-slate-500 dark:text-slate-400 whitespace-pre-line">
                    {stepsText}
                  </div>
                )}
              </div>
            )}

          </div>

          {/* History logging panel (Session only) */}
          {history.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-5 shadow-xs animate-fade-in" id="history-results-panel">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="text-emerald-500 animate-pulse" size={18} />
                  <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                    Session Calculation History ({history.length})
                  </h3>
                </div>
                <button
                  onClick={clearHistory}
                  className="px-2.5 py-1 text-[10px] font-bold text-slate-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 border border-slate-100 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-950/20 rounded-lg cursor-pointer transition-all"
                >
                  <Trash2 size={12} />
                  <span>Clear History</span>
                </button>
              </div>

              {/* History list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[300px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => loadFromHistoryItem(item)}
                    className="p-3.5 bg-slate-50/60 dark:bg-slate-950 border border-slate-100 dark:border-slate-850/60 rounded-xl flex items-start justify-between gap-3 hover:border-emerald-500/20 dark:hover:border-emerald-500/20 hover:shadow-2xs transition-all cursor-pointer group"
                  >
                    <div className="flex-1 min-w-0 flex flex-col gap-1 text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-[8px] font-black font-mono tracking-widest px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100/30 dark:border-emerald-900/10 rounded">
                          {item.mode}
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">
                          {item.timestamp}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] font-extrabold text-slate-700 dark:text-slate-300 mt-1">
                        {item.expression}
                      </span>
                      <p className="font-sans text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug font-medium line-clamp-2">
                        {item.result}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyHistory(item.result, item.id);
                      }}
                      className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400 rounded-lg transition-all"
                      title="Copy calculation statement"
                    >
                      {copiedHistoryId === item.id ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Practical Guide & Original Content Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="practical-usecases-guide">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
          <h2 id="practical-usecases-guide" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <BookOpen className="text-emerald-500" />
            Applying Percentage Calculations in Real-world Scenarios
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Percentages represent ratios as a fraction of 100. From simple retail markdowns to sophisticated cash-flow analysis, understanding percentage logic makes mathematical problem-solving highly intuitive.
          </p>
        </div>

        {/* Real World Case study Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded self-start">
              Retail & Discounts
            </span>
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
              Flash Markdown and Savings Recovery
            </h3>
            <p className="font-sans text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              When a store advertises an item at 30% off, you can calculate the final price by multiplying the original cost by (1 - 0.30), or 0.70. Conversely, if you only know the sale price of $70 after a 30% discount, the "Reverse Percentage" formula retrieves the original price ($70 / 0.70 = $100).
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-2 py-0.5 rounded self-start">
              Tax & Regulations
            </span>
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
              GST/VAT Additions and Extraction
            </h3>
            <p className="font-sans text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Adding a standard 15% Goods & Services Tax (GST) is computed using "Percentage Increase" (Price × 1.15). If you want to extract the pre-tax price from a total inclusive bill of $115, you must run a "Reverse Increase" calculation ($115 / 1.15 = $100). Subtracting the pre-tax value from the bill gives the exact tax paid ($15).
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 px-2 py-0.5 rounded self-start">
              Academia & Exams
            </span>
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
              Standard Mark Scoring and Weighting
            </h3>
            <p className="font-sans text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Exam performance is standardized using "X is what percent of Y". Scoring 42 correct answers out of 50 total questions yields an 84% score ((42 / 50) × 100 = 84%). Weighting multiple assignments involves multiplying each percentage score by its assignment fraction to get a unified final grade.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 px-2 py-0.5 rounded self-start">
              Corporate Trade
            </span>
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
              Profit & Loss Markup Ratios
            </h3>
            <p className="font-sans text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Merchants calculate markups to ensure healthy gross margins. Buying inventory for $80 and aiming for a 25% markup is a "Percentage Increase" calculation: $80 × (1 + 0.25) = $100, generating a $20 gross profit. Checking profit margins represents gross profit as a percentage of the *sale* price ($20 / $100 = 20%).
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/30 px-2 py-0.5 rounded self-start">
              Finance & Stocks
            </span>
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
              Portfolio Growth and Yield Change
            </h3>
            <p className="font-sans text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              To measure stock performance, the "Percentage Change" formula calculates return on investment (ROI). If a stock value rises from $50 to $65, the change is ((65 - 50) / 50) × 100 = +30% growth. If the stock falls from $50 to $40, the return rate represents a -20% percentage loss.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/30 px-2 py-0.5 rounded self-start">
              Statistics & Audits
            </span>
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
              Evaluating Percentage Difference
            </h3>
            <p className="font-sans text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Unlike change which implies progression over time, "Percentage Difference" compares two peer values in context. If factory A produces 120 units and factory B produces 100, the difference percentage is absolute difference divided by average: |120 - 100| / 110 = 18.18% difference between the two systems.
            </p>
          </div>

        </div>

        {/* FAQ list for the tool */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-8 flex flex-col gap-6">
          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg tracking-tight flex items-center gap-2">
            <HelpCircle className="text-emerald-500" />
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="percentage-calculator-faq-grid">
            {tool.faq.map((faqItem: any, index: number) => (
              <div
                key={index}
                className="p-5 rounded-2xl bg-slate-50/60 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-2.5 hover:shadow-md transition-all"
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

export default PercentageCalculator;
