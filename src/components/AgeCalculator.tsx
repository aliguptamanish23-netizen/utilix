/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Calendar as CalendarIcon,
  Download,
  Copy,
  Trash2,
  Clock,
  Sparkles,
  Info,
  Check,
  Award,
  BookOpen,
  CalendarDays,
  FileText,
  Share2,
  ArrowRight,
  Sparkle,
  RotateCcw,
  TrendingUp,
  HelpCircle
} from 'lucide-react';

interface AgeCalculatorProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

interface Zodiac {
  name: string;
  symbol: string;
  dateRange: string;
  description: string;
}

function getZodiac(month: number, day: number): Zodiac {
  const m = month + 1;
  const d = day;
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) {
    return { name: 'Aries', symbol: '♈', dateRange: 'March 21 - April 19', description: 'Energetic, adventurous, and courageous pioneer.' };
  }
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) {
    return { name: 'Taurus', symbol: '♉', dateRange: 'April 20 - May 20', description: 'Reliable, patient, practical, and devoted builder.' };
  }
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) {
    return { name: 'Gemini', symbol: '♊', dateRange: 'May 21 - June 20', description: 'Adaptable, versatile, intellectual, and witty communicator.' };
  }
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) {
    return { name: 'Cancer', symbol: '♋', dateRange: 'June 21 - July 22', description: 'Intuitive, emotional, protective, and deeply empathetic carer.' };
  }
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) {
    return { name: 'Leo', symbol: '♌', dateRange: 'July 23 - August 22', description: 'Generous, warmhearted, creative, and natural leader.' };
  }
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) {
    return { name: 'Virgo', symbol: '♍', dateRange: 'August 23 - September 22', description: 'Analytical, meticulous, practical, and highly organized helper.' };
  }
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) {
    return { name: 'Libra', symbol: '♎', dateRange: 'September 23 - October 22', description: 'Diplomatic, artistic, peace-loving, and harmony-seeking partner.' };
  }
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) {
    return { name: 'Scorpio', symbol: '♏', dateRange: 'October 23 - November 21', description: 'Passionate, resourceful, brave, and magnetically intense searcher.' };
  }
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) {
    return { name: 'Sagittarius', symbol: '♐', dateRange: 'November 22 - December 21', description: 'Optimistic, freedom-loving, philosophical, and honest traveler.' };
  }
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) {
    return { name: 'Capricorn', symbol: '♑', dateRange: 'December 22 - January 19', description: 'Disciplined, ambitious, patient, and highly structured strategist.' };
  }
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) {
    return { name: 'Aquarius', symbol: '♒', dateRange: 'January 20 - February 18', description: 'Original, independent, humanitarian, and forward-thinking visionary.' };
  }
  return { name: 'Pisces', symbol: '♓', dateRange: 'February 19 - March 20', description: 'Compassionate, artistic, gentle, and deeply intuitive dreamer.' };
}

export const AgeCalculator: React.FC<AgeCalculatorProps> = ({ tool, onSelectTool }) => {
  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // State Management
  const [birthDate, setBirthDate] = useState<string>('1995-06-15');
  const [calculationDate, setCalculationDate] = useState<string>(getTodayString());
  const [copied, setCopied] = useState<boolean>(false);
  const [calculationResult, setCalculationResult] = useState<any | null>(null);

  // Instant recalculation on state change
  useEffect(() => {
    if (!birthDate || !calculationDate) {
      setCalculationResult(null);
      return;
    }

    const d1 = new Date(birthDate + 'T00:00:00');
    const d2 = new Date(calculationDate + 'T00:00:00');

    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) {
      setCalculationResult(null);
      return;
    }

    if (d1 > d2) {
      setCalculationResult({ error: 'Date of Birth cannot be after the calculation date.' });
      return;
    }

    // Exact years, months, days calculation
    let years = d2.getFullYear() - d1.getFullYear();
    let months = d2.getMonth() - d1.getMonth();
    let days = d2.getDate() - d1.getDate();

    if (days < 0) {
      const prevMonth = new Date(d2.getFullYear(), d2.getMonth(), 0);
      days += prevMonth.getDate();
      months--;
    }

    if (months < 0) {
      months += 12;
      years--;
    }

    const diffMs = d2.getTime() - d1.getTime();
    const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const remainingDaysFromWeeks = totalDays % 7;
    const totalMonths = (years * 12) + months;
    const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
    const totalMinutes = Math.floor(diffMs / (1000 * 60));

    // Day of birth
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = daysOfWeek[d1.getDay()];

    // Zodiac Sign
    const zodiac = getZodiac(d1.getMonth(), d1.getDate());

    // Leap Year details
    const isLeapYear = (year: number) => (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    const isBirthLeap = isLeapYear(d1.getFullYear());

    let leapYearsCount = 0;
    for (let y = d1.getFullYear(); y <= d2.getFullYear(); y++) {
      if (isLeapYear(y)) {
        const feb29 = new Date(y, 1, 29);
        if (y === d1.getFullYear()) {
          if (d1 <= feb29) leapYearsCount++;
        } else if (y === d2.getFullYear()) {
          if (d2 >= feb29) leapYearsCount++;
        } else {
          leapYearsCount++;
        }
      }
    }

    // Next Birthday countdown
    let nextBdayYear = d2.getFullYear();
    let nextBday = new Date(nextBdayYear, d1.getMonth(), d1.getDate());

    let isToday = d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
    // Special leap baby celebrate on March 1 in non-leap years
    if (d1.getMonth() === 1 && d1.getDate() === 29 && !isLeapYear(d2.getFullYear())) {
      if (d2.getMonth() === 2 && d2.getDate() === 1) {
        isToday = true;
      }
    }

    if (nextBday < d2 && !isToday) {
      nextBdayYear++;
      nextBday = new Date(nextBdayYear, d1.getMonth(), d1.getDate());
    }

    const nextBdayDiffMs = nextBday.getTime() - d2.getTime();
    const bdayTotalDays = Math.ceil(nextBdayDiffMs / (1000 * 60 * 60 * 24));

    let bdayMonths = nextBday.getMonth() - d2.getMonth();
    let bdayDays = nextBday.getDate() - d2.getDate();

    if (bdayDays < 0) {
      const prev = new Date(nextBday.getFullYear(), nextBday.getMonth(), 0);
      bdayDays += prev.getDate();
      bdayMonths--;
    }
    if (bdayMonths < 0) {
      bdayMonths += 12;
    }

    setCalculationResult({
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      totalDays,
      totalHours,
      totalMinutes,
      dayOfWeek,
      zodiac,
      isBirthLeap,
      leapYearsCount,
      nextBdayCountdown: {
        months: bdayMonths,
        days: bdayDays,
        totalDays: bdayTotalDays,
        isToday
      },
      remainingDaysFromWeeks
    });

  }, [birthDate, calculationDate]);

  // Actions
  const handleReset = () => {
    setBirthDate('1995-06-15');
    setCalculationDate(getTodayString());
  };

  const getReportText = () => {
    if (!calculationResult || calculationResult.error) return '';
    return `=========================================
          AGE CALCULATION REPORT         
=========================================
Date of Birth:      ${birthDate}
Calculated Age At:  ${calculationDate}
-----------------------------------------
EXACT AGE:
- Years:  ${calculationResult.years}
- Months: ${calculationResult.months}
- Days:   ${calculationResult.days}

TOTAL TIME LIVED:
- Total Months:  ${calculationResult.totalMonths}
- Total Weeks:   ${calculationResult.totalWeeks} Weeks, ${calculationResult.remainingDaysFromWeeks} Days
- Total Days:    ${calculationResult.totalDays.toLocaleString()} Days
- Total Hours:   ${calculationResult.totalHours.toLocaleString()} Hours
- Total Minutes: ${calculationResult.totalMinutes.toLocaleString()} Minutes

BIRTHDAY METRICS:
- Day of Birth:  ${calculationResult.dayOfWeek}
- Zodiac Sign:   ${calculationResult.zodiac.name} (${calculationResult.zodiac.symbol})
- Next Birthday: ${calculationResult.nextBdayCountdown.isToday ? "It's Today! 🎉" : `${calculationResult.nextBdayCountdown.months} Months, ${calculationResult.nextBdayCountdown.days} Days (${calculationResult.nextBdayCountdown.totalDays} days left)`}

LEAP YEAR INFO:
- Was Birth Year Leap:     ${calculationResult.isBirthLeap ? 'Yes' : 'No'}
- Leap Years Lived Through: ${calculationResult.leapYearsCount}
=========================================
Generated by Utilix - 100% Client-Side Secure Utility`;
  };

  const handleCopyResult = () => {
    const report = getReportText();
    if (!report) return;
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadResult = () => {
    const report = getReportText();
    if (!report) return;
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Utilix-Age-Report-${birthDate}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full flex flex-col gap-10" id="age-calculator-workspace">
      
      {/* Workspace Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: DOB and Settings */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <CalendarIcon size={16} className="text-amber-500" />
                Select Dates
              </h3>
              <button
                onClick={handleReset}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 cursor-pointer py-1 px-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 transition-all focus:outline-none"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>

            <div className="flex flex-col gap-5">
              {/* DOB input */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-bold focus:outline-none focus:border-amber-500 dark:focus:border-amber-500 font-mono"
                />
              </div>

              {/* Target Age input */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Age at Date
                  </label>
                  <button
                    onClick={() => setCalculationDate(getTodayString())}
                    className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline uppercase"
                  >
                    Set to Today
                  </button>
                </div>
                <input
                  type="date"
                  value={calculationDate}
                  onChange={(e) => setCalculationDate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-bold focus:outline-none focus:border-amber-500 dark:focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/10 border border-amber-100/40 dark:border-amber-900/20 text-[11px] text-slate-500 dark:text-slate-400 font-normal leading-relaxed flex gap-2">
              <Info size={14} className="text-amber-500 shrink-0 mt-0.5" />
              <span>
                Calculations are performed 100% locally on your computer. Absolutely no personal identifiers or date entries are sent across servers or external APIs.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Calculations Outputs */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {calculationResult && calculationResult.error ? (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-400 p-6 rounded-3xl flex items-start gap-3">
              <Info size={20} className="shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Calculation Error</h4>
                <p className="text-xs mt-1 leading-relaxed">{calculationResult.error}</p>
              </div>
            </div>
          ) : calculationResult ? (
            <div className="flex flex-col gap-6">
              
              {/* PRIMARY AGE BANNER */}
              <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-950/20 dark:to-orange-950/20 border border-amber-200/30 dark:border-amber-900/30 rounded-[2rem] p-8 md:p-10 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <CalendarIcon size={120} className="text-amber-600" />
                </div>
                <span className="text-[10px] tracking-widest font-black uppercase text-amber-600 dark:text-amber-400 font-mono">
                  Calculated Precise Age
                </span>
                
                <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 mt-6">
                  <div className="flex flex-col items-center">
                    <span className="font-sans font-black text-5xl md:text-6xl text-slate-900 dark:text-white tracking-tight">
                      {calculationResult.years}
                    </span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Years</span>
                  </div>
                  <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 hidden md:block" />
                  <div className="flex flex-col items-center">
                    <span className="font-sans font-black text-5xl md:text-6xl text-slate-900 dark:text-white tracking-tight">
                      {calculationResult.months}
                    </span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Months</span>
                  </div>
                  <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 hidden md:block" />
                  <div className="flex flex-col items-center">
                    <span className="font-sans font-black text-5xl md:text-6xl text-slate-900 dark:text-white tracking-tight">
                      {calculationResult.days}
                    </span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Days</span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200/40 dark:border-slate-800/40 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={handleCopyResult}
                    className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                    <span>{copied ? 'Copied Report!' : 'Copy Summary'}</span>
                  </button>
                  <button
                    onClick={handleDownloadResult}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-amber-500/10"
                  >
                    <Download size={13} />
                    <span>Download TXT Report</span>
                  </button>
                </div>
              </div>

              {/* NEXT BIRTHDAY COUNTDOWN */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h4 className="font-sans font-extrabold text-slate-950 dark:text-white text-sm flex items-center gap-1.5">
                    <Sparkles size={15} className="text-amber-500" />
                    Next Birthday Countdown
                  </h4>
                  {calculationResult.nextBdayCountdown.isToday && (
                    <span className="px-2.5 py-1 text-[10px] bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-extrabold uppercase rounded-full tracking-wider animate-bounce">
                      Happy Birthday! 🎉
                    </span>
                  )}
                </div>

                {calculationResult.nextBdayCountdown.isToday ? (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-200/20 text-center flex flex-col gap-2 items-center">
                    <span className="text-2xl">🎁 🎉 ✨ 🎂</span>
                    <span className="font-sans font-black text-slate-900 dark:text-white text-base mt-2">
                      Happy Birthday! You reached a brand new milestone today!
                    </span>
                    <span className="text-xs text-slate-500">Celebrate and enjoy your special day!</span>
                  </div>
                ) : (
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex flex-col">
                      <span className="font-sans font-black text-2xl text-slate-900 dark:text-white leading-tight">
                        {calculationResult.nextBdayCountdown.months} Months, {calculationResult.nextBdayCountdown.days} Days
                      </span>
                      <span className="text-xs text-slate-400 mt-1">
                        Equivalent to exact {calculationResult.nextBdayCountdown.totalDays} days remaining
                      </span>
                    </div>

                    {/* Simple visualization progress bar */}
                    <div className="flex-1 max-w-xs flex flex-col gap-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <span>Countdown Progress</span>
                        <span>{Math.round(((365 - calculationResult.nextBdayCountdown.totalDays) / 365) * 100)}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                          style={{ width: `${Math.max(5, Math.round(((365 - calculationResult.nextBdayCountdown.totalDays) / 365) * 100))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* TOTAL TIME STATISTICS GRID */}
              <div className="flex flex-col gap-4">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">
                  Total Lifespan Metrology (Time Accumulations)
                </span>
                
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
                  <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl flex flex-col">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] font-mono">Total Months</span>
                    <span className="font-sans font-black text-slate-950 dark:text-white text-lg mt-2 leading-none font-mono">
                      {calculationResult.totalMonths.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl flex flex-col">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] font-mono">Total Weeks</span>
                    <span className="font-sans font-black text-slate-950 dark:text-white text-lg mt-2 leading-none font-mono">
                      {calculationResult.totalWeeks.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-1">+{calculationResult.remainingDaysFromWeeks} days</span>
                  </div>

                  <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl flex flex-col">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] font-mono">Total Days</span>
                    <span className="font-sans font-black text-slate-950 dark:text-white text-lg mt-2 leading-none font-mono">
                      {calculationResult.totalDays.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl col-span-1 md:col-span-1 flex flex-col">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] font-mono">Total Hours</span>
                    <span className="font-sans font-black text-slate-950 dark:text-white text-base mt-2 leading-none font-mono truncate" title={calculationResult.totalHours.toLocaleString()}>
                      {calculationResult.totalHours.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl col-span-1 md:col-span-1 flex flex-col">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] font-mono">Total Minutes</span>
                    <span className="font-sans font-black text-slate-950 dark:text-white text-base mt-2 leading-none font-mono truncate" title={calculationResult.totalMinutes.toLocaleString()}>
                      {calculationResult.totalMinutes.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* ASTROLOGY & CALENDRICS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Day of Birth Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 shrink-0 mt-0.5">
                    <CalendarDays size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Day of Birth</span>
                    <h5 className="font-sans font-black text-slate-950 dark:text-white text-base mt-1">
                      {calculationResult.dayOfWeek}
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                      You were welcomed into the world on a beautiful {calculationResult.dayOfWeek}.
                    </p>
                  </div>
                </div>

                {/* Zodiac Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 shrink-0 mt-0.5 text-lg font-bold flex items-center justify-center w-10 h-10">
                    {calculationResult.zodiac.symbol}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Zodiac Sign</span>
                    <h5 className="font-sans font-black text-slate-950 dark:text-white text-base mt-1">
                      {calculationResult.zodiac.name}
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                      {calculationResult.zodiac.description} ({calculationResult.zodiac.dateRange})
                    </p>
                  </div>
                </div>

                {/* Leap Year Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-500 shrink-0 mt-0.5">
                    <Award size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Leap Metrics</span>
                    <h5 className="font-sans font-black text-slate-950 dark:text-white text-sm mt-1">
                      {calculationResult.isBirthLeap ? 'Born in Leap Year' : 'Born in Standard Year'}
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                      Lived through exactly <span className="font-bold text-teal-600 dark:text-teal-400 font-mono">{calculationResult.leapYearsCount} leap years</span> containing a February 29.
                    </p>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-slate-500">
              <Info size={32} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
              <p className="font-sans">Enter dates to run local computations.</p>
            </div>
          )}
        </div>

      </div>

      {/* Educational Article Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8 mt-4" aria-labelledby="educational-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <h2 id="educational-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <BookOpen className="text-amber-500" />
            The Science and Mathematics of Age Calculation
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Unpack how calendars measure our journeys, the logic of astronomical solar syncs, historical date shifts, and cultural age variations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
              The Gregorian Calibrated Year
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Measuring age is deceptively complex due to non-uniform months (28 to 31 days) and solar cycles. Under the standard Gregorian calendar, a year contains 365 days, but the actual orbit of Earth around the Sun takes approximately 365.2422 days. The calendar adjusts for this fraction through the leap year mechanism, maintaining astronomical synchronization.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
              Leap Year 4-100-400 Rule
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed font-normal">
              To account for fractional solar orbits, we add an extra day (February 29) to years divisible by 4. However, to prevent over-correction, years divisible by 100 are NOT leap years unless they are also divisible by 400. For instance, the year 2000 was a leap year, but 1900 was not, and 2100 will not be.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
              Leap Day Celebrations (Feb 29)
            </h3>
            <p className="font-sans text-xs md:text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
              Babies born on a leap day (often nicknamed "leaplings" or "leapers") navigate unique scenarios during non-leap years. Legally and socially, some celebrate on February 28th, while others celebrate on March 1st. In many legal jurisdictions, a person born on February 29th officially gains legal adulthood on March 1st.
            </p>
          </div>
        </div>

        {/* FAQ LIST Section */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 flex flex-col gap-6">
          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg tracking-tight">
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

export default AgeCalculator;
