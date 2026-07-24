/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Weight,
  Scale,
  Copy,
  Check,
  Download,
  RotateCcw,
  Info,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  HelpCircle,
  BookOpen,
  Calculator,
  ShieldAlert,
  Apple,
  Dumbbell,
  Heart
} from 'lucide-react';

interface BMICalculatorProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

export const BMICalculator: React.FC<BMICalculatorProps> = ({ tool, onSelectTool }) => {
  // Unit Toggles
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft-in' | 'm'>('cm');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [gender, setGender] = useState<'male' | 'female'>('male');

  // Input states
  const [cm, setCm] = useState<string>('175');
  const [ft, setFt] = useState<string>('5');
  const [inVal, setInVal] = useState<string>('9');
  const [m, setM] = useState<string>('1.75');
  const [kg, setKg] = useState<string>('70');
  const [lbs, setLbs] = useState<string>('154');

  // Visual/Feedback states
  const [copied, setCopied] = useState<boolean>(false);

  // Calculation outputs
  const [bmi, setBmi] = useState<number | null>(null);
  const [category, setCategory] = useState<string>('');
  const [categoryColor, setCategoryColor] = useState<string>('');
  const [categoryBg, setCategoryBg] = useState<string>('');
  const [categoryBorder, setCategoryBorder] = useState<string>('');
  const [healthyMin, setHealthyMin] = useState<{ kg: number; lbs: number } | null>(null);
  const [healthyMax, setHealthyMax] = useState<{ kg: number; lbs: number } | null>(null);

  // Ideal weight estimations
  const [idealRobinson, setIdealRobinson] = useState<number | null>(null);
  const [idealDevine, setIdealDevine] = useState<number | null>(null);
  const [idealMiller, setIdealMiller] = useState<number | null>(null);
  const [idealMidpoint, setIdealMidpoint] = useState<number | null>(null);

  // Reset function
  const handleReset = () => {
    setCm('175');
    setFt('5');
    setInVal('9');
    setM('1.75');
    setKg('70');
    setLbs('154');
    setGender('male');
  };

  // Run BMI calculations in real-time
  useEffect(() => {
    // 1. Determine height in meters and inches
    let hMeters = 0;
    let hInches = 0;

    if (heightUnit === 'cm') {
      const val = parseFloat(cm);
      if (!isNaN(val) && val > 0) {
        hMeters = val / 100;
        hInches = val / 2.54;
      }
    } else if (heightUnit === 'm') {
      const val = parseFloat(m);
      if (!isNaN(val) && val > 0) {
        hMeters = val;
        hInches = (val * 100) / 2.54;
      }
    } else {
      const feet = parseFloat(ft);
      const inches = parseFloat(inVal);
      const validFeet = !isNaN(feet) ? feet : 0;
      const validInches = !isNaN(inches) ? inches : 0;
      const totalInches = (validFeet * 12) + validInches;
      if (totalInches > 0) {
        hInches = totalInches;
        hMeters = totalInches * 0.0254;
      }
    }

    // 2. Determine weight in kilograms and pounds
    let wKg = 0;
    let wLbs = 0;

    if (weightUnit === 'kg') {
      const val = parseFloat(kg);
      if (!isNaN(val) && val > 0) {
        wKg = val;
        wLbs = val * 2.20462262;
      }
    } else {
      const val = parseFloat(lbs);
      if (!isNaN(val) && val > 0) {
        wLbs = val;
        wKg = val * 0.45359237;
      }
    }

    // 3. Compute outputs
    if (hMeters > 0 && wKg > 0) {
      const calculatedBmi = wKg / (hMeters * hMeters);
      setBmi(calculatedBmi);

      // Category classification
      if (calculatedBmi < 18.5) {
        setCategory('Underweight');
        setCategoryColor('text-blue-600 dark:text-blue-400');
        setCategoryBg('bg-blue-50/80 dark:bg-blue-950/20');
        setCategoryBorder('border-blue-200/50 dark:border-blue-900/30');
      } else if (calculatedBmi >= 18.5 && calculatedBmi < 25.0) {
        setCategory('Normal Weight');
        setCategoryColor('text-emerald-600 dark:text-emerald-400');
        setCategoryBg('bg-emerald-50/80 dark:bg-emerald-950/20');
        setCategoryBorder('border-emerald-200/50 dark:border-emerald-900/30');
      } else if (calculatedBmi >= 25.0 && calculatedBmi < 30.0) {
        setCategory('Overweight');
        setCategoryColor('text-amber-600 dark:text-amber-400');
        setCategoryBg('bg-amber-50/80 dark:bg-amber-950/20');
        setCategoryBorder('border-amber-200/50 dark:border-amber-900/30');
      } else {
        setCategory('Obese');
        setCategoryColor('text-red-600 dark:text-red-400');
        setCategoryBg('bg-red-50/80 dark:bg-red-950/20');
        setCategoryBorder('border-red-200/50 dark:border-red-900/30');
      }

      // Healthy Weight Range calculations
      const minKg = 18.5 * (hMeters * hMeters);
      const maxKg = 24.9 * (hMeters * hMeters);
      setHealthyMin({ kg: minKg, lbs: minKg * 2.20462262 });
      setHealthyMax({ kg: maxKg, lbs: maxKg * 2.20462262 });

      // Ideal Body Weight Formulations (Standard formulas are calculated for heights above 5 feet / 60 inches)
      const inchesOver50 = hInches - 60;
      const baseRobinson = gender === 'male' ? 52.0 : 49.0;
      const RobinsonInc = gender === 'male' ? 1.9 : 1.7;
      const baseDevine = gender === 'male' ? 50.0 : 45.5;
      const DevineInc = gender === 'male' ? 2.3 : 2.3;
      const baseMiller = gender === 'male' ? 56.2 : 53.1;
      const MillerInc = gender === 'male' ? 1.41 : 1.36;

      if (inchesOver50 > 0) {
        setIdealRobinson(baseRobinson + RobinsonInc * inchesOver50);
        setIdealDevine(baseDevine + DevineInc * inchesOver50);
        setIdealMiller(baseMiller + MillerInc * inchesOver50);
      } else {
        // Fallback or adjusted formulas for shorter individuals
        setIdealRobinson(baseRobinson);
        setIdealDevine(baseDevine);
        setIdealMiller(baseMiller);
      }

      // Midpoint standard weight (BMI of 21.7 is considered the exact aesthetic midrange)
      setIdealMidpoint(21.7 * (hMeters * hMeters));
    } else {
      setBmi(null);
      setCategory('');
      setCategoryColor('');
      setCategoryBg('');
      setCategoryBorder('');
      setHealthyMin(null);
      setHealthyMax(null);
      setIdealRobinson(null);
      setIdealDevine(null);
      setIdealMiller(null);
      setIdealMidpoint(null);
    }
  }, [heightUnit, weightUnit, gender, cm, ft, inVal, m, kg, lbs]);

  // Format Helper
  const formatNum = (num: number, decimals: number = 1): string => {
    if (isNaN(num) || !isFinite(num)) return '0';
    return num.toFixed(decimals);
  };

  const handleCopy = () => {
    if (bmi === null) return;
    
    let heightStr = '';
    if (heightUnit === 'cm') heightStr = `${cm} cm`;
    else if (heightUnit === 'm') heightStr = `${m} m`;
    else heightStr = `${ft} ft ${inVal} in`;

    let weightStr = weightUnit === 'kg' ? `${kg} kg` : `${lbs} lbs`;

    const report = 
`Utilix BMI Report
------------------------
Gender: ${gender === 'male' ? 'Male' : 'Female'}
Height: ${heightStr}
Weight: ${weightStr}
BMI Score: ${formatNum(bmi, 2)}
Classification: ${category}
Healthy Weight Range: ${formatNum(healthyMin?.kg || 0)} kg - ${formatNum(healthyMax?.kg || 0)} kg (${formatNum(healthyMin?.lbs || 0)} lbs - ${formatNum(healthyMax?.lbs || 0)} lbs)
Ideal Midpoint Estimation: ${formatNum(idealMidpoint || 0)} kg (${formatNum((idealMidpoint || 0) * 2.20462)} lbs)`;

    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (bmi === null) return;

    let heightStr = '';
    if (heightUnit === 'cm') heightStr = `${cm} cm`;
    else if (heightUnit === 'm') heightStr = `${m} m`;
    else heightStr = `${ft} ft ${inVal} in`;

    let weightStr = weightUnit === 'kg' ? `${kg} kg` : `${lbs} lbs`;

    const report = 
`==================================================
              UTILIX BIOMETRIC REPORT
                  BMI CALCULATOR
==================================================
Generated on: ${new Date().toLocaleString()}
Processor: Secure 100% Offline Local Sandbox

CLIENT PARAMETERS:
- Gender: ${gender === 'male' ? 'Male' : 'Female'}
- Input Height: ${heightStr}
- Input Weight: ${weightStr}

CALCULATION METRICS:
- Body Mass Index (BMI): ${formatNum(bmi, 2)} kg/m²
- Health Classification: ${category.toUpperCase()}

UNDERSTANDING YOUR HEALTH RATING:
- Underweight:  BMI under 18.5
- Normal Range: BMI between 18.5 and 24.9
- Overweight:   BMI between 25.0 and 29.9
- Obese:        BMI of 30.0 or higher

HEALTHY WEIGHT LIMITS (For your height):
- Lower Boundary (BMI 18.5): ${formatNum(healthyMin?.kg || 0)} kg / ${formatNum(healthyMin?.lbs || 0)} lbs
- Upper Boundary (BMI 24.9): ${formatNum(healthyMax?.kg || 0)} kg / ${formatNum(healthyMax?.lbs || 0)} lbs

IDEAL WEIGHT ESTIMATIONS (Standard clinical formulas):
- Robinson Formula (1983): ${formatNum(idealRobinson || 0)} kg / ${formatNum((idealRobinson || 0) * 2.20462)} lbs
- Devine Formula (1974):   ${formatNum(idealDevine || 0)} kg / ${formatNum((idealDevine || 0) * 2.20462)} lbs
- Miller Formula (1983):   ${formatNum(idealMiller || 0)} kg / ${formatNum((idealMiller || 0) * 2.20462)} lbs
- Aesthetic BMI Midpoint:  ${formatNum(idealMidpoint || 0)} kg / ${formatNum((idealMidpoint || 0) * 2.20462)} lbs

==================================================
              FORMULA INTERPRETATION
==================================================
The standard clinical metric is computed using the algebraic formula:
BMI = Weight (kg) / [Height (m)]²

Your calculation:
1. Weight converted: ${formatNum(weightUnit === 'kg' ? parseFloat(kg) : parseFloat(lbs) * 0.45359237)} kg
2. Height squared: [${formatNum(heightUnit === 'cm' ? parseFloat(cm)/100 : heightUnit === 'm' ? parseFloat(m) : ((parseFloat(ft)*12)+parseFloat(inVal))*0.0254, 4)} m]² = ${formatNum(Math.pow(heightUnit === 'cm' ? parseFloat(cm)/100 : heightUnit === 'm' ? parseFloat(m) : ((parseFloat(ft)*12)+parseFloat(inVal))*0.0254, 2), 4)} m²
3. Final evaluation: ${formatNum(weightUnit === 'kg' ? parseFloat(kg) : parseFloat(lbs) * 0.45359237)} / ${formatNum(Math.pow(heightUnit === 'cm' ? parseFloat(cm)/100 : heightUnit === 'm' ? parseFloat(m) : ((parseFloat(ft)*12)+parseFloat(inVal))*0.0254, 2), 4)} = ${formatNum(bmi, 2)}

This report has been compiled dynamically in-memory on your device.
Utilix guarantees 100% offline security. Zero data transmission occurred.
==================================================`;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `utilix-bmi-report-${formatNum(bmi, 1)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full flex flex-col gap-10 animate-fade-in" id="bmi-calculator-workspace">
      
      {/* Workspace Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Biometric Inputs Parameter Settings (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs">
            
            {/* Input Header */}
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  <Scale size={18} className="text-emerald-500" />
                  Biometric Parameters
                </h3>
                <p className="font-sans text-[11px] text-slate-400 mt-1">
                  Adjust measurements to compute your metrics.
                </p>
              </div>
              <button
                onClick={handleReset}
                className="p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all border border-slate-100 dark:border-slate-850"
                title="Reset biological inputs"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            </div>

            {/* Parameter Selection: Gender */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Assigned Gender at Birth (For Ideal Estimations)
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setGender('male')}
                  className={`py-2.5 rounded-xl border font-sans text-xs font-bold uppercase tracking-wider transition-all cursor-pointer text-center ${
                    gender === 'male'
                      ? 'border-emerald-500 bg-emerald-50/15 dark:bg-emerald-950/10 text-slate-900 dark:text-white ring-2 ring-emerald-500/10'
                      : 'border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  Male
                </button>
                <button
                  onClick={() => setGender('female')}
                  className={`py-2.5 rounded-xl border font-sans text-xs font-bold uppercase tracking-wider transition-all cursor-pointer text-center ${
                    gender === 'female'
                      ? 'border-emerald-500 bg-emerald-50/15 dark:bg-emerald-950/10 text-slate-900 dark:text-white ring-2 ring-emerald-500/10'
                      : 'border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Height Unit Selection and Fields */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Height Metric
                </span>
                <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                  <button
                    onClick={() => setHeightUnit('cm')}
                    className={`px-2 py-1 rounded-lg text-[9px] font-bold uppercase font-mono transition-all cursor-pointer ${
                      heightUnit === 'cm' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    cm
                  </button>
                  <button
                    onClick={() => setHeightUnit('ft-in')}
                    className={`px-2 py-1 rounded-lg text-[9px] font-bold uppercase font-mono transition-all cursor-pointer ${
                      heightUnit === 'ft-in' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    ft + in
                  </button>
                  <button
                    onClick={() => setHeightUnit('m')}
                    className={`px-2 py-1 rounded-lg text-[9px] font-bold uppercase font-mono transition-all cursor-pointer ${
                      heightUnit === 'm' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    m
                  </button>
                </div>
              </div>

              {/* Height Inputs */}
              {heightUnit === 'cm' && (
                <div className="relative">
                  <input
                    type="number"
                    value={cm}
                    onChange={(e) => setCm(e.target.value)}
                    placeholder="e.g. 175"
                    className="w-full pl-4 pr-12 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-xs font-bold">cm</span>
                </div>
              )}

              {heightUnit === 'm' && (
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    value={m}
                    onChange={(e) => setM(e.target.value)}
                    placeholder="e.g. 1.75"
                    className="w-full pl-4 pr-12 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-xs font-bold">meters</span>
                </div>
              )}

              {heightUnit === 'ft-in' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <input
                      type="number"
                      value={ft}
                      onChange={(e) => setFt(e.target.value)}
                      placeholder="Feet"
                      className="w-full pl-4 pr-10 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-xs font-bold">ft</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      value={inVal}
                      onChange={(e) => setInVal(e.target.value)}
                      placeholder="Inches"
                      className="w-full pl-4 pr-10 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-xs font-bold">in</span>
                  </div>
                </div>
              )}
            </div>

            {/* Weight Unit Selection and Fields */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Weight Metric
                </span>
                <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                  <button
                    onClick={() => setWeightUnit('kg')}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase font-mono transition-all cursor-pointer ${
                      weightUnit === 'kg' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    kg
                  </button>
                  <button
                    onClick={() => setWeightUnit('lbs')}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase font-mono transition-all cursor-pointer ${
                      weightUnit === 'lbs' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    lbs
                  </button>
                </div>
              </div>

              {/* Weight Inputs */}
              {weightUnit === 'kg' ? (
                <div className="relative">
                  <input
                    type="number"
                    value={kg}
                    onChange={(e) => setKg(e.target.value)}
                    placeholder="e.g. 70"
                    className="w-full pl-4 pr-12 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-xs font-bold">kg</span>
                </div>
              ) : (
                <div className="relative">
                  <input
                    type="number"
                    value={lbs}
                    onChange={(e) => setLbs(e.target.value)}
                    placeholder="e.g. 154"
                    className="w-full pl-4 pr-12 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-xs font-bold">lbs</span>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Right Column: Diagnostic Output Banner, Ranges & Estimates (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Main Scoring Dynamic Banner */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs relative overflow-hidden">
            
            {/* Visual Indicator Background Glows */}
            {bmi !== null && (
              <div className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none">
                <Weight size={180} className="text-emerald-500" />
              </div>
            )}

            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Calculator size={16} className="text-emerald-500" />
                Diagnostic Biometric Output
              </h3>
            </div>

            {/* Score Showcase */}
            {bmi !== null ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Large Display Value */}
                <div className="md:col-span-5 flex flex-col items-center justify-center p-6 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-[1.75rem] text-center gap-1">
                  <span className="text-[10px] tracking-widest font-black uppercase text-slate-400 font-mono">
                    Your BMI Score
                  </span>
                  <h4 className="font-sans font-black text-4xl md:text-5xl text-slate-900 dark:text-white tracking-tight py-2 font-mono">
                    {formatNum(bmi, 1)}
                  </h4>
                  <div className={`px-3.5 py-1 text-[11px] font-extrabold rounded-full border uppercase tracking-wider ${categoryColor} ${categoryBg} ${categoryBorder}`}>
                    {category}
                  </div>
                </div>

                {/* Meter gauge representation */}
                <div className="md:col-span-7 flex flex-col gap-4">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Biological Spectrum
                  </span>

                  {/* Gradient Meter Bar */}
                  <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>15.0</span>
                      <span>18.5</span>
                      <span>25.0</span>
                      <span>30.0</span>
                      <span>40.0</span>
                    </div>
                    <div className="overflow-hidden h-3 text-xs flex rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/20 relative">
                      {/* Underweight band */}
                      <div className="w-[18%] bg-blue-300 dark:bg-blue-800/60 border-r border-white/20"></div>
                      {/* Normal band */}
                      <div className="w-[26%] bg-emerald-400 dark:bg-emerald-800/60 border-r border-white/20"></div>
                      {/* Overweight band */}
                      <div className="w-[20%] bg-amber-400 dark:bg-amber-800/60 border-r border-white/20"></div>
                      {/* Obese band */}
                      <div className="w-[36%] bg-red-400 dark:bg-red-800/60"></div>

                      {/* Sliding thumb pointer */}
                      {(() => {
                        // Clamp BMI representation between 15 and 40 for percentage slider
                        const minScale = 15;
                        const maxScale = 40;
                        const clamped = Math.max(minScale, Math.min(maxScale, bmi));
                        const percentage = ((clamped - minScale) / (maxScale - minScale)) * 100;
                        return (
                          <div
                            style={{ left: `${percentage}%` }}
                            className="absolute top-1/2 -translate-y-1/2 -ml-2.5 w-5 h-5 rounded-full bg-white dark:bg-slate-900 border-4 border-emerald-500 shadow-md transition-all duration-500"
                            title={`BMI Pointer: ${formatNum(bmi, 1)}`}
                          ></div>
                        );
                      })()}
                    </div>
                  </div>

                  <p className="font-sans text-[11px] text-slate-400 leading-normal">
                    A Body Mass Index of <strong className="text-slate-700 dark:text-slate-300">{formatNum(bmi, 1)}</strong> puts your biological weight category as <strong className="text-slate-700 dark:text-slate-300">{category}</strong>.
                  </p>
                </div>

              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="font-sans font-bold text-slate-400 animate-pulse text-sm">
                  Please enter a valid height and weight in the biometric parameters panel to view results.
                </p>
              </div>
            )}

            {/* Healthy Range limits */}
            {bmi !== null && healthyMin && healthyMax && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-5">
                <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-850 rounded-2xl flex flex-col gap-1 text-left">
                  <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase font-mono block">
                    Ideal Biological Range
                  </span>
                  <span className="text-sm font-sans font-black text-slate-800 dark:text-slate-200 mt-1">
                    {formatNum(healthyMin.kg)} kg - {formatNum(healthyMax.kg)} kg
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {formatNum(healthyMin.lbs)} lbs - {formatNum(healthyMax.lbs)} lbs
                  </span>
                  <p className="text-[9px] text-slate-400 leading-snug mt-1 font-sans">
                    Computed standard healthy limits mapped to BMI values between 18.5 and 24.9 for your height.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-850 rounded-2xl flex flex-col gap-1 text-left">
                  <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase font-mono block">
                    Ideal Weight Estimates
                  </span>
                  <span className="text-sm font-sans font-black text-slate-800 dark:text-slate-200 mt-1">
                    {formatNum(idealMidpoint || 0)} kg
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {formatNum((idealMidpoint || 0) * 2.20462)} lbs
                  </span>
                  <p className="text-[9px] text-slate-400 leading-snug mt-1 font-sans">
                    Estimated using a central metabolic target BMI of 21.7. Clinical estimations listed below.
                  </p>
                </div>
              </div>
            )}

            {/* Action buttons */}
            {bmi !== null && (
              <div className="flex flex-wrap gap-3 border-t border-slate-100 dark:border-slate-850 pt-5 justify-end">
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                  <span>{copied ? 'Copied Report!' : 'Copy Summary'}</span>
                </button>
                <button
                  onClick={handleDownload}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-500/10"
                >
                  <Download size={13} />
                  <span>Download txt Report</span>
                </button>
              </div>
            )}

          </div>

          {/* Clinical Estimations Breakdowns */}
          {bmi !== null && idealRobinson !== null && idealDevine !== null && idealMiller !== null && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-4 shadow-xs">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="font-sans font-extrabold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                  <Info size={14} className="text-emerald-500" />
                  Clinical Formula Comparisons
                </h4>
                <p className="text-[10px] text-slate-400 mt-1 font-sans">
                  Standard clinical estimations of Ideal Body Weight (IBW) based on height-increment metrics.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-1">
                
                <div className="p-3.5 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl flex flex-col gap-1">
                  <span className="text-[9px] font-black tracking-wider text-slate-400 uppercase font-mono">
                    Robinson (1983)
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 mt-1">
                    {formatNum(idealRobinson)} kg
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono">
                    {formatNum(idealRobinson * 2.20462)} lbs
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl flex flex-col gap-1">
                  <span className="text-[9px] font-black tracking-wider text-slate-400 uppercase font-mono">
                    Devine (1974)
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 mt-1">
                    {formatNum(idealDevine)} kg
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono">
                    {formatNum(idealDevine * 2.20462)} lbs
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl flex flex-col gap-1">
                  <span className="text-[9px] font-black tracking-wider text-slate-400 uppercase font-mono">
                    Miller (1983)
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 mt-1">
                    {formatNum(idealMiller)} kg
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono">
                    {formatNum(idealMiller * 2.20462)} lbs
                  </span>
                </div>

              </div>
              
              <p className="text-[10px] text-slate-400 font-sans leading-relaxed italic">
                *Clinical formulas compute ideal weights for heights starting from 5 feet. For shorter statures, baseline offsets are applied in accordance with medical standards.
              </p>
            </div>
          )}

        </div>

      </div>

      {/* Practical Guide & Original Biometric Content Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="practical-bmi-guide">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
          <h2 id="practical-bmi-guide" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <BookOpen className="text-emerald-500" />
            Clinical Insights & Guidelines for Body Mass Index (BMI)
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Body Mass Index (BMI) is a clinical screening proxy used globally by physicians to evaluate human weight status relative to stature. It is calculated by dividing body mass by the square of stature, representing structural distribution ratios in-memory.
          </p>
        </div>

        {/* Real World Case study Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded self-start">
              Diagnostic Scale
            </span>
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
              The Medical Spectrum
            </h4>
            <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
              Standard clinical divisions are classified as: Underweight (&lt; 18.5), Healthy Range (18.5 to 24.9), Overweight (25.0 to 29.9), and Obese (&gt;= 30.0). These markers correlate with potential metabolic risks.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded self-start">
              Key Limitations
            </span>
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
              Muscle Mass & Structure
            </h4>
            <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
              BMI cannot distinguish between adipose lipid tissue and dense skeletal muscle mass. Athletes or bodybuilders with high muscle density are often classified as Overweight/Obese despite having extremely low body fat percentages.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded self-start">
              Clinical Advice
            </span>
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
              Holistic Biometrics
            </h4>
            <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
              To obtain a complete diagnostic evaluation, physicians look at multiple concurrent metrics, including waist circumference, blood pressure profiles, body fat compositions, and lifestyle activity indices.
            </p>
          </div>

        </div>

        {/* Dynamic educational tabs */}
        <div className="bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-850 rounded-[1.75rem] p-6 md:p-8 flex flex-col gap-5">
          <h4 className="font-sans font-black text-slate-900 dark:text-white text-sm uppercase tracking-wider flex items-center gap-2">
            <Apple size={16} className="text-emerald-500" />
            Healthy Lifestyle & Biometric Optimization Tips
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div className="flex flex-col gap-2">
              <h5 className="font-sans font-bold text-slate-800 dark:text-white text-xs flex items-center gap-1.5">
                <Dumbbell size={13} className="text-emerald-500" />
                Physical Habits
              </h5>
              <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
                Combine regular cardiovascular workouts with active weight bearing strength training. This ensures your body composition shifts towards supporting healthy lean muscle tissue, which directly regulates metabolic health.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h5 className="font-sans font-bold text-slate-800 dark:text-white text-xs flex items-center gap-1.5">
                <Heart size={13} className="text-emerald-500" />
                Nutritional Balance
              </h5>
              <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
                Focus on nutrient-dense dietary habits. Prioritize clean complex carbohydrates, essential lean proteins, and organic minerals over highly processed sugar inputs. Portion control ensures safe long-term weight maintenance.
              </p>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
};

export default BMICalculator;
