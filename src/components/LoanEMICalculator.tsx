/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { jsPDF } from 'jspdf';
import {
  DollarSign,
  Calendar,
  Percent,
  TrendingUp,
  Table,
  Printer,
  Download,
  RotateCcw,
  Info,
  Copy,
  Check,
  ArrowRight,
  TrendingDown,
  PieChart as PieIcon,
  Activity,
  FileText,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  BookOpen
} from 'lucide-react';

interface LoanEMICalculatorProps {
  tool: any;
  onSelectTool?: (toolId: string) => void;
}

export const LoanEMICalculator: React.FC<LoanEMICalculatorProps> = ({ tool, onSelectTool }) => {
  // Input parameters state
  const [loanAmount, setLoanAmount] = useState<string>('500000');
  const [interestRate, setInterestRate] = useState<string>('8.5');
  const [tenure, setTenure] = useState<string>('15');
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');

  // Interactive state
  const [copied, setCopied] = useState<boolean>(false);
  const [scheduleView, setScheduleView] = useState<'monthly' | 'yearly'>('yearly');
  const [monthlyPage, setMonthlyPage] = useState<number>(1);
  const [hoveredSlice, setHoveredSlice] = useState<'principal' | 'interest' | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<{ index: number; x: number; y: number; balance: number; month: number } | null>(null);

  // Reset inputs
  const handleReset = () => {
    setLoanAmount('500000');
    setInterestRate('8.5');
    setTenure('15');
    setTenureUnit('years');
    setMonthlyPage(1);
  };

  // Convert inputs to numbers safely
  const P = useMemo(() => {
    const val = parseFloat(loanAmount);
    return !isNaN(val) && val > 0 ? val : 0;
  }, [loanAmount]);

  const rAnnual = useMemo(() => {
    const val = parseFloat(interestRate);
    return !isNaN(val) && val >= 0 ? val : 0;
  }, [interestRate]);

  const nMonths = useMemo(() => {
    const val = parseFloat(tenure);
    if (isNaN(val) || val <= 0) return 0;
    return tenureUnit === 'years' ? Math.round(val * 12) : Math.round(val);
  }, [tenure, tenureUnit]);

  // Compute Loan Calculations
  const calculations = useMemo(() => {
    if (P <= 0 || nMonths <= 0) {
      return {
        emi: 0,
        totalPayment: 0,
        totalInterest: 0,
        schedule: []
      };
    }

    const rMonthly = rAnnual / 12 / 100;
    let emi = 0;

    if (rMonthly === 0) {
      emi = P / nMonths;
    } else {
      emi = P * rMonthly * Math.pow(1 + rMonthly, nMonths) / (Math.pow(1 + rMonthly, nMonths) - 1);
    }

    // Build Amortization Schedule
    const schedule = [];
    let balance = P;
    let accumulativeInterest = 0;
    let accumulativePrincipal = 0;

    for (let m = 1; m <= nMonths; m++) {
      const interestForMonth = rMonthly === 0 ? 0 : balance * rMonthly;
      let principalForMonth = emi - interestForMonth;

      if (principalForMonth > balance || m === nMonths) {
        principalForMonth = balance;
      }

      const endBalance = balance - principalForMonth;
      accumulativeInterest += interestForMonth;
      accumulativePrincipal += principalForMonth;

      schedule.push({
        month: m,
        beginningBalance: balance,
        emi: interestForMonth + principalForMonth,
        interest: interestForMonth,
        principal: principalForMonth,
        endingBalance: Math.max(0, endBalance),
        cumulativeInterest: accumulativeInterest,
        cumulativePrincipal: accumulativePrincipal
      });

      balance = Math.max(0, endBalance);
    }

    const totalPayment = emi * nMonths;
    const totalInterest = Math.max(0, totalPayment - P);

    return {
      emi,
      totalPayment,
      totalInterest,
      schedule
    };
  }, [P, rAnnual, nMonths]);

  // Consolidated Yearly Schedule
  const yearlySchedule = useMemo(() => {
    const { schedule } = calculations;
    if (schedule.length === 0) return [];

    const yearsList = [];
    let yearInterest = 0;
    let yearPrincipal = 0;
    let startBal = schedule[0].beginningBalance;

    for (let i = 0; i < schedule.length; i++) {
      const row = schedule[i];
      yearInterest += row.interest;
      yearPrincipal += row.principal;

      if ((i + 1) % 12 === 0 || i === schedule.length - 1) {
        const yearNum = Math.ceil((i + 1) / 12);
        yearsList.push({
          year: yearNum,
          beginningBalance: startBal,
          emi: yearInterest + yearPrincipal,
          interest: yearInterest,
          principal: yearPrincipal,
          endingBalance: row.endingBalance
        });
        // reset counters
        if (i < schedule.length - 1) {
          startBal = schedule[i + 1].beginningBalance;
        }
        yearInterest = 0;
        yearPrincipal = 0;
      }
    }

    return yearsList;
  }, [calculations]);

  // Pagination for Monthly Schedule Table
  const itemsPerPage = 12;
  const totalPages = Math.ceil(calculations.schedule.length / itemsPerPage);
  const paginatedMonthlySchedule = useMemo(() => {
    const startIndex = (monthlyPage - 1) * itemsPerPage;
    return calculations.schedule.slice(startIndex, startIndex + itemsPerPage);
  }, [calculations.schedule, monthlyPage]);

  // Copy Summary Report
  const handleCopy = () => {
    if (calculations.emi === 0) return;
    const formattedEmi = formatCurrency(calculations.emi);
    const formattedAmt = formatCurrency(P);
    const formattedInterest = formatCurrency(calculations.totalInterest);
    const formattedTotal = formatCurrency(calculations.totalPayment);
    const tenureStr = tenureUnit === 'years' ? `${tenure} Years` : `${tenure} Months`;

    const summary = `Utilix Loan EMI Report
--------------------------------------
Loan Principal: ${formattedAmt}
Annual Interest Rate: ${interestRate}%
Loan Tenure: ${tenureStr}
--------------------------------------
Equated Monthly Installment (EMI): ${formattedEmi}
Total Interest Payable: ${formattedInterest}
Total Cost of Loan (Principal + Interest): ${formattedTotal}
--------------------------------------
Calculated 100% securely offline with Utilix.`;

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper formats
  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(num);
  };

  // SVG Chart Computations (Pie Chart)
  const pieData = useMemo(() => {
    const total = calculations.totalPayment;
    if (total === 0) return { principalDeg: 0, interestDeg: 0, principalPct: 0, interestPct: 0 };
    const principalPct = (P / total) * 100;
    const interestPct = (calculations.totalInterest / total) * 100;
    return { principalPct, interestPct };
  }, [P, calculations]);

  // Dynamic coordinates for SVG Line Chart (Repayment balance trajectory over months)
  const lineChartPoints = useMemo(() => {
    const { schedule } = calculations;
    if (schedule.length === 0) return [];
    
    // Sample max 30 points to keep SVG paths clean and super high-performance
    const samplingInterval = Math.max(1, Math.ceil(schedule.length / 30));
    const points = [];

    // Always include starting point
    points.push({ index: 0, month: 0, balance: P });

    for (let i = 0; i < schedule.length; i += samplingInterval) {
      if (i > 0) {
        points.push({
          index: i,
          month: schedule[i].month,
          balance: schedule[i].endingBalance
        });
      }
    }

    // Always include exact last point if not already added
    const lastIndex = schedule.length - 1;
    if (points[points.length - 1].month !== schedule[lastIndex].month) {
      points.push({
        index: lastIndex,
        month: schedule[lastIndex].month,
        balance: schedule[lastIndex].endingBalance
      });
    }

    return points;
  }, [calculations, P]);

  // Compute SVG dimensions for Outstanding Balance Area Chart
  const svgWidth = 500;
  const svgHeight = 200;
  const paddingX = 45;
  const paddingY = 20;

  const chartPaths = useMemo(() => {
    if (lineChartPoints.length === 0) return { linePath: '', areaPath: '', coordinates: [] };

    const maxBal = P;
    const maxMonths = nMonths;

    const coordinates = lineChartPoints.map((pt) => {
      const x = paddingX + ((pt.month / maxMonths) * (svgWidth - paddingX * 2));
      const y = svgHeight - paddingY - ((pt.balance / maxBal) * (svgHeight - paddingY * 2));
      return { ...pt, x, y };
    });

    // Create SVG path strings
    let linePath = `M ${coordinates[0].x} ${coordinates[0].y}`;
    for (let i = 1; i < coordinates.length; i++) {
      linePath += ` L ${coordinates[i].x} ${coordinates[i].y}`;
    }

    const areaPath = `${linePath} L ${coordinates[coordinates.length - 1].x} ${svgHeight - paddingY} L ${coordinates[0].x} ${svgHeight - paddingY} Z`;

    return { linePath, areaPath, coordinates };
  }, [lineChartPoints, P, nMonths]);

  // Handle Outstanding Balance Line Chart Interactive Hover
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const scaleFactor = svgWidth / rect.width;
    const xCoord = clientX * scaleFactor;

    // Find nearest data coordinate point along x-axis
    let nearest = chartPaths.coordinates[0];
    let minDistance = Math.abs(nearest.x - xCoord);

    for (let i = 1; i < chartPaths.coordinates.length; i++) {
      const dist = Math.abs(chartPaths.coordinates[i].x - xCoord);
      if (dist < minDistance) {
        minDistance = dist;
        nearest = chartPaths.coordinates[i];
      }
    }

    if (nearest && Math.abs(nearest.x - xCoord) < 40) {
      setHoveredPoint(nearest);
    } else {
      setHoveredPoint(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
  };

  // Direct Browser Standard Print Mode
  const handlePrint = () => {
    window.print();
  };

  // Professional PDF report download using jsPDF (100% offline & client-side)
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const formattedAmt = formatCurrency(P);
    const formattedEmi = formatCurrency(calculations.emi);
    const formattedInterest = formatCurrency(calculations.totalInterest);
    const formattedTotal = formatCurrency(calculations.totalPayment);
    const tenureStr = tenureUnit === 'years' ? `${tenure} Years` : `${tenure} Months`;

    // Visual background shapes
    doc.setFillColor(16, 185, 129); // emerald accent
    doc.rect(0, 0, 210, 35, 'F');

    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('UTILIX BIOMETRIC & LOAN REPORT', 15, 22);

    // Metadata
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${new Date().toLocaleString()} | Security: 100% Offline Local Sandbox`, 15, 29);

    // Section 1: Parameters Setup
    doc.setTextColor(15, 23, 42); // slate-900
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Loan Configuration Parameters', 15, 50);

    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.5);
    doc.line(15, 53, 195, 53);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(`Principal Loan Amount:`, 15, 62);
    doc.setFont('helvetica', 'bold');
    doc.text(`${formattedAmt}`, 70, 62);

    doc.setFont('helvetica', 'normal');
    doc.text(`Annual Interest Rate:`, 15, 70);
    doc.setFont('helvetica', 'bold');
    doc.text(`${interestRate}% per year`, 70, 70);

    doc.setFont('helvetica', 'normal');
    doc.text(`Loan Repayment Tenure:`, 15, 78);
    doc.setFont('helvetica', 'bold');
    doc.text(`${tenureStr} (${nMonths} Payments)`, 70, 78);

    // Section 2: Calculated Financial Metrics
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Repayment Cost Analysis', 15, 95);
    doc.line(15, 98, 195, 98);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text('Equated Monthly Installment (EMI):', 15, 107);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 185, 129); // emerald-500
    doc.text(`${formattedEmi} / month`, 85, 107);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.text('Total Interest Cost:', 15, 115);
    doc.setFont('helvetica', 'bold');
    doc.text(`${formattedInterest}`, 85, 115);

    doc.setFont('helvetica', 'normal');
    doc.text('Total Repayment Amount:', 15, 123);
    doc.setFont('helvetica', 'bold');
    doc.text(`${formattedTotal}`, 85, 123);

    doc.setFont('helvetica', 'normal');
    doc.text('Interest-to-Principal Proportion:', 15, 131);
    doc.setFont('helvetica', 'bold');
    doc.text(`${pieData.interestPct.toFixed(1)}% Interest / ${pieData.principalPct.toFixed(1)}% Principal`, 85, 131);

    // Section 3: Repayment Outline Overview
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Repayment Summary Schedule', 15, 148);
    doc.line(15, 151, 195, 151);

    // Mini Schedule Table Header
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(15, 157, 180, 8, 'F');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Period', 18, 162);
    doc.text('Beginning Balance', 45, 162);
    doc.text('Interest Paid', 90, 162);
    doc.text('Principal Paid', 130, 162);
    doc.text('Ending Balance', 165, 162);

    // Fill first 6 periods / years
    doc.setFont('helvetica', 'normal');
    let currentY = 171;
    const listToDraw = scheduleView === 'yearly' ? yearlySchedule.slice(0, 10) : calculations.schedule.slice(0, 10);
    const labelPrefix = scheduleView === 'yearly' ? 'Year' : 'Month';

    for (let k = 0; k < Math.min(listToDraw.length, 8); k++) {
      const row = listToDraw[k];
      const periodLabel = `${labelPrefix} ${scheduleView === 'yearly' ? row.year : row.month}`;
      doc.text(periodLabel, 18, currentY);
      doc.text(formatCurrency(row.beginningBalance), 45, currentY);
      doc.text(formatCurrency(row.interest), 90, currentY);
      doc.text(formatCurrency(row.principal), 130, currentY);
      doc.text(formatCurrency(row.endingBalance), 165, currentY);
      currentY += 8;
    }

    if (listToDraw.length > 8) {
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      doc.text('* Schedule truncated. View complete amortized timelines in-app.', 15, currentY + 4);
    }

    // Disclaimer footer
    doc.setTextColor(148, 163, 184); // slate-400
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Disclaimer: This is an estimated biological/financial representation. Real bank lending structures may adjust fractions according to localized compound practices.', 15, 285);

    doc.save(`utilix-loan-emi-report.pdf`);
  };

  return (
    <div className="w-full flex flex-col gap-10 animate-fade-in print:p-0 print:bg-white print:text-black" id="loan-emi-calculator-workspace">
      
      {/* Parameters Panel & Visual Graphs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Loan Input Controls (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs">
            
            {/* Form Header */}
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  <DollarSign size={18} className="text-emerald-500" />
                  Loan Parameters
                </h3>
                <p className="font-sans text-[11px] text-slate-400 mt-1">
                  Adjust metrics to recalculate loan metrics.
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

            {/* Input: Loan Amount */}
            <div className="flex flex-col gap-2.5">
              <label htmlFor="input-loan-amount" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Loan Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-sm font-bold">$</span>
                <input
                  id="input-loan-amount"
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  placeholder="e.g. 500000"
                  className="w-full pl-8 pr-4 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              {/* Range quick slider */}
              <input
                type="range"
                min="5000"
                max="2000000"
                step="5000"
                value={P || 5000}
                onChange={(e) => setLoanAmount(e.target.value)}
                className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-100 dark:bg-slate-950 rounded-lg appearance-none mt-1"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-0.5">
                <span>$5K</span>
                <span>$1M</span>
                <span>$2M</span>
              </div>
            </div>

            {/* Input: Interest Rate */}
            <div className="flex flex-col gap-2.5">
              <label htmlFor="input-interest-rate" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Interest Rate (% per year)
              </label>
              <div className="relative">
                <input
                  id="input-interest-rate"
                  type="number"
                  step="0.05"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  placeholder="e.g. 8.5"
                  className="w-full pl-4 pr-12 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-sm font-bold">%</span>
              </div>
              {/* Range quick slider */}
              <input
                type="range"
                min="0.5"
                max="20"
                step="0.1"
                value={rAnnual || 0.5}
                onChange={(e) => setInterestRate(e.target.value)}
                className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-100 dark:bg-slate-950 rounded-lg appearance-none mt-1"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-0.5">
                <span>0.5%</span>
                <span>10%</span>
                <span>20%</span>
              </div>
            </div>

            {/* Input: Tenure Selection */}
            <div className="flex flex-col gap-2.5">
              <div className="flex justify-between items-center">
                <label htmlFor="input-loan-tenure" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Loan Tenure
                </label>
                <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                  <button
                    onClick={() => setTenureUnit('years')}
                    className={`px-3 py-1 rounded-lg text-[9px] font-bold uppercase font-mono transition-all cursor-pointer ${
                      tenureUnit === 'years' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Years
                  </button>
                  <button
                    onClick={() => setTenureUnit('months')}
                    className={`px-3 py-1 rounded-lg text-[9px] font-bold uppercase font-mono transition-all cursor-pointer ${
                      tenureUnit === 'months' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Months
                  </button>
                </div>
              </div>

              <div className="relative">
                <input
                  id="input-loan-tenure"
                  type="number"
                  value={tenure}
                  onChange={(e) => setTenure(e.target.value)}
                  placeholder="e.g. 15"
                  className="w-full pl-4 pr-16 py-3 bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 text-sm font-extrabold focus:outline-none focus:border-emerald-500 font-mono"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-xs font-bold capitalize">
                  {tenureUnit}
                </span>
              </div>

              {/* Range quick slider */}
              <input
                type="range"
                min="1"
                max={tenureUnit === 'years' ? '30' : '360'}
                step="1"
                value={parseFloat(tenure) || 1}
                onChange={(e) => setTenure(e.target.value)}
                className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-100 dark:bg-slate-950 rounded-lg appearance-none mt-1"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-0.5">
                <span>1 {tenureUnit}</span>
                <span>{tenureUnit === 'years' ? '15y' : '180m'}</span>
                <span>{tenureUnit === 'years' ? '30y' : '360m'}</span>
              </div>
            </div>

          </div>
        </div>

        {/* Right Column: Calculations Breakdown & Charts (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Numeric Results Display Container */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 flex flex-col gap-6 shadow-xs relative overflow-hidden">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Activity size={16} className="text-emerald-500" />
                EMI Diagnostic Overview
              </h3>
              <div className="flex items-center gap-2 print:hidden">
                <button
                  onClick={handlePrint}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 cursor-pointer transition-all"
                  title="Print breakdown"
                >
                  <Printer size={13} />
                </button>
              </div>
            </div>

            {/* Metrics Breakdown Grid */}
            {calculations.emi > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Monthly Installment Showcase (Big Number Card) */}
                <div className="md:col-span-5 flex flex-col items-center justify-center p-6 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-[1.75rem] text-center gap-1">
                  <span className="text-[10px] tracking-widest font-black uppercase text-slate-400 font-mono">
                    Monthly Loan Installment
                  </span>
                  <h4 className="font-sans font-black text-3xl md:text-4xl text-emerald-600 dark:text-emerald-400 tracking-tight py-2 font-mono">
                    {formatCurrency(calculations.emi)}
                  </h4>
                  <span className="text-[9px] text-slate-400 font-mono">
                    Estimated payment rate / mo
                  </span>
                </div>

                {/* Sub-costs display columns */}
                <div className="md:col-span-7 flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] tracking-wider font-extrabold text-slate-400 uppercase font-mono">
                        Principal Amount
                      </span>
                      <span className="font-sans font-black text-slate-800 dark:text-slate-200 text-lg font-mono">
                        {formatCurrency(P)}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] tracking-wider font-extrabold text-slate-400 uppercase font-mono">
                        Total Interest
                      </span>
                      <span className="font-sans font-black text-amber-500 text-lg font-mono">
                        {formatCurrency(calculations.totalInterest)}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800/60 pt-3 flex flex-col gap-1">
                    <span className="text-[10px] tracking-wider font-extrabold text-slate-400 uppercase font-mono">
                      Total Cost of Loan (Principal + Interest)
                    </span>
                    <span className="font-sans font-black text-slate-900 dark:text-white text-xl font-mono">
                      {formatCurrency(calculations.totalPayment)}
                    </span>
                  </div>
                </div>

              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="font-sans font-bold text-slate-400 animate-pulse text-sm">
                  Please configure positive loan parameters to display repayments analysis.
                </p>
              </div>
            )}

            {/* Bottom Actions Row */}
            {calculations.emi > 0 && (
              <div className="flex flex-wrap gap-3 border-t border-slate-100 dark:border-slate-850 pt-5 justify-end print:hidden">
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                  <span>{copied ? 'Copied Summary!' : 'Copy Summary'}</span>
                </button>
                <button
                  onClick={handleDownloadPDF}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-500/10"
                >
                  <Download size={13} />
                  <span>Download PDF Certificate</span>
                </button>
              </div>
            )}

          </div>

          {/* Interactive Dual-Charts Visualizers Grid */}
          {calculations.emi > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
              
              {/* Chart 1: Interactive Pie Proportion Chart */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 flex flex-col gap-4 shadow-xs relative">
                <h4 className="font-sans font-extrabold text-slate-800 dark:text-white text-xs flex items-center gap-2">
                  <PieIcon size={14} className="text-emerald-500" />
                  Loan Proportion Breakdown
                </h4>

                <div className="h-44 flex items-center justify-center relative">
                  {/* Custom SVG Pie Chart */}
                  <svg width="150" height="150" className="transform -rotate-90">
                    {/* Circle representing background */}
                    <circle cx="75" cy="75" r="55" fill="none" className="stroke-slate-100 dark:stroke-slate-950" strokeWidth="24" />
                    
                    {/* Principal Segment */}
                    <circle
                      cx="75"
                      cy="75"
                      r="55"
                      fill="none"
                      className="stroke-emerald-500 hover:stroke-emerald-600 transition-all duration-300 cursor-pointer"
                      strokeWidth={hoveredSlice === 'principal' ? '28' : '24'}
                      strokeDasharray={`${(pieData.principalPct / 100) * (2 * Math.PI * 55)} ${2 * Math.PI * 55}`}
                      onMouseEnter={() => setHoveredSlice('principal')}
                      onMouseLeave={() => setHoveredSlice(null)}
                    />

                    {/* Interest Segment */}
                    <circle
                      cx="75"
                      cy="75"
                      r="55"
                      fill="none"
                      className="stroke-amber-400 hover:stroke-amber-500 transition-all duration-300 cursor-pointer"
                      strokeWidth={hoveredSlice === 'interest' ? '28' : '24'}
                      strokeDasharray={`${(pieData.interestPct / 100) * (2 * Math.PI * 55)} ${2 * Math.PI * 55}`}
                      strokeDashoffset={`-${(pieData.principalPct / 100) * (2 * Math.PI * 55)}`}
                      onMouseEnter={() => setHoveredSlice('interest')}
                      onMouseLeave={() => setHoveredSlice(null)}
                    />
                  </svg>

                  {/* Centered text showing ratio detail */}
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-bold">Principal Share</span>
                    <span className="text-sm font-sans font-black text-slate-800 dark:text-slate-100 font-mono">
                      {pieData.principalPct.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Key indicators list */}
                <div className="flex justify-around text-[10px] border-t border-slate-100 dark:border-slate-800/60 pt-3">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>
                    <span className="text-slate-500 dark:text-slate-400 font-bold">Principal Amount ({pieData.principalPct.toFixed(1)}%)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 bg-amber-400 rounded-full"></div>
                    <span className="text-slate-500 dark:text-slate-400 font-bold">Interest Cost ({pieData.interestPct.toFixed(1)}%)</span>
                  </div>
                </div>
              </div>

              {/* Chart 2: Interactive Declining Outstanding Balance Trendline */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 flex flex-col gap-4 shadow-xs relative">
                <h4 className="font-sans font-extrabold text-slate-800 dark:text-white text-xs flex items-center gap-2">
                  <TrendingDown size={14} className="text-emerald-500" />
                  Repayment Declining Curve
                </h4>

                <div className="relative">
                  {/* SVG Area Chart */}
                  <svg
                    width="100%"
                    height="176"
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    className="overflow-visible select-none"
                  >
                    {/* Horizontal grid guide lines */}
                    <line x1={paddingX} y1={paddingY} x2={svgWidth - paddingX} y2={paddingY} className="stroke-slate-100 dark:stroke-slate-850" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1={paddingX} y1={(svgHeight - paddingY - paddingY) / 2 + paddingY} x2={svgWidth - paddingX} y2={(svgHeight - paddingY - paddingY) / 2 + paddingY} className="stroke-slate-100 dark:stroke-slate-850" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1={paddingX} y1={svgHeight - paddingY} x2={svgWidth - paddingX} y2={svgHeight - paddingY} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.5" />

                    {/* Area fill */}
                    <path d={chartPaths.areaPath} className="fill-emerald-50/15 dark:fill-emerald-950/5" />

                    {/* Main Line path */}
                    <path d={chartPaths.linePath} className="stroke-emerald-500" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />

                    {/* Chart Labels */}
                    <text x={paddingX - 8} y={paddingY + 4} className="fill-slate-400 text-[9px] font-mono" textAnchor="end">{formatCurrency(P)}</text>
                    <text x={paddingX - 8} y={svgHeight - paddingY + 3} className="fill-slate-400 text-[9px] font-mono" textAnchor="end">$0</text>

                    <text x={paddingX} y={svgHeight - paddingY + 12} className="fill-slate-400 text-[8px] font-mono" textAnchor="middle">Start</text>
                    <text x={svgWidth - paddingX} y={svgHeight - paddingY + 12} className="fill-slate-400 text-[8px] font-mono" textAnchor="middle">End</text>

                    {/* Hover Pointer Line and tooltip circle */}
                    {hoveredPoint && (
                      <>
                        <line
                          x1={hoveredPoint.x}
                          y1={paddingY}
                          x2={hoveredPoint.x}
                          y2={svgHeight - paddingY}
                          className="stroke-emerald-300 dark:stroke-emerald-800"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                        <circle
                          cx={hoveredPoint.x}
                          cy={hoveredPoint.y}
                          r="5"
                          className="fill-white dark:fill-slate-900 stroke-emerald-500"
                          strokeWidth="2.5"
                        />
                      </>
                    )}
                  </svg>

                  {/* HTML Overlay Tooltip inside card layout */}
                  {hoveredPoint && (
                    <div className="absolute top-2 right-2 bg-slate-950 text-white dark:bg-white dark:text-slate-950 rounded-lg p-2 text-[9px] font-sans shadow-lg border border-slate-800/10 flex flex-col gap-0.5 z-10">
                      <span className="font-bold">Month {hoveredPoint.month}</span>
                      <span className="font-mono text-emerald-400 dark:text-emerald-600 font-extrabold">{formatCurrency(hoveredPoint.balance)}</span>
                      <span className="text-[8px] text-slate-400 font-bold">Outstanding Balance</span>
                    </div>
                  )}
                </div>

                <div className="text-[9px] text-slate-400 text-center font-sans font-medium mt-1">
                  * Hover cursor along the curve to track outstanding principal values monthly.
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Amortization Timeline Schedule Table */}
      {calculations.emi > 0 && calculations.schedule.length > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-8 shadow-xs flex flex-col gap-6" aria-labelledby="amortization-table-title">
          
          {/* Table Toolbar Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div>
              <h3 id="amortization-table-title" className="font-sans font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Table size={16} className="text-emerald-500" />
                Amortization Breakdown Schedule
              </h3>
              <p className="font-sans text-[11px] text-slate-400 mt-1">
                Analyse exactly how each payment decreases your principal debt over the loan lifetime.
              </p>
            </div>

            {/* Toggle view between Year consolidated and Month by Month */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40 self-start md:self-auto print:hidden">
              <button
                onClick={() => {
                  setScheduleView('yearly');
                  setMonthlyPage(1);
                }}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase font-sans transition-all cursor-pointer ${
                  scheduleView === 'yearly' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                Yearly Schedule
              </button>
              <button
                onClick={() => {
                  setScheduleView('monthly');
                  setMonthlyPage(1);
                }}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase font-sans transition-all cursor-pointer ${
                  scheduleView === 'monthly' ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-800 dark:text-white' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                Monthly Schedule
              </button>
            </div>
          </div>

          {/* Timelines Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  <th className="py-3 px-4 font-mono">Period</th>
                  <th className="py-3 px-4">Beginning Balance</th>
                  <th className="py-3 px-4">Monthly Payment</th>
                  <th className="py-3 px-4 text-amber-500">Interest Portion</th>
                  <th className="py-3 px-4 text-emerald-500">Principal Portion</th>
                  <th className="py-3 px-4">Ending Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 dark:divide-slate-850/50 text-xs text-slate-700 dark:text-slate-300 font-mono">
                {scheduleView === 'yearly' ? (
                  yearlySchedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-all">
                      <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">Year {row.year}</td>
                      <td className="py-3.5 px-4">{formatCurrency(row.beginningBalance)}</td>
                      <td className="py-3.5 px-4">{formatCurrency(row.emi)}</td>
                      <td className="py-3.5 px-4 font-bold text-amber-500/90">{formatCurrency(row.interest)}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-500/90">{formatCurrency(row.principal)}</td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">{formatCurrency(row.endingBalance)}</td>
                    </tr>
                  ))
                ) : (
                  paginatedMonthlySchedule.map((row) => (
                    <tr key={row.month} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-all">
                      <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">Month {row.month}</td>
                      <td className="py-3.5 px-4">{formatCurrency(row.beginningBalance)}</td>
                      <td className="py-3.5 px-4">{formatCurrency(row.emi)}</td>
                      <td className="py-3.5 px-4 font-bold text-amber-500/95">{formatCurrency(row.interest)}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-500/95">{formatCurrency(row.principal)}</td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">{formatCurrency(row.endingBalance)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Monthly detailed view Pagination Row */}
          {scheduleView === 'monthly' && totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-850 pt-5 print:hidden">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-sans">
                Page {monthlyPage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={monthlyPage === 1}
                  onClick={() => setMonthlyPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-black uppercase text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-sans"
                >
                  Previous
                </button>
                <button
                  disabled={monthlyPage === totalPages}
                  onClick={() => setMonthlyPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-black uppercase text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-sans"
                >
                  Next
                </button>
              </div>
            </div>
          )}

        </section>
      )}

      {/* Practical Guide & Repayment Planning Educational Panel */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[2rem] p-6 md:p-10 shadow-xs flex flex-col gap-8" aria-labelledby="repayment-guide-heading">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
          <h2 id="repayment-guide-heading" className="font-sans font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight leading-snug flex items-center gap-2">
            <BookOpen className="text-emerald-500" />
            Comprehensive Guide to Equated Monthly Installments (EMI)
          </h2>
          <p className="font-sans text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Equated Monthly Installment (EMI) represents a consistent, structured payment stream made to a lending institution on a set calendar day each month. This amortization system ensures your loan is completely recovered by the final tenure endpoint.
          </p>
        </div>

        {/* 3-column analysis grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded self-start">
              Repayment Formula
            </span>
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
              Mathematical Compounding
            </h4>
            <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
              EMIs are computed using compound mathematics: <strong className="font-mono">P * r * (1+r)^n / ((1+r)^n - 1)</strong>. Under this structure, interest charges are front-loaded, meaning your initial payments primarily service outstanding interest margins.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded self-start">
              Planning Strategy
            </span>
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
              Tenure Optimization
            </h4>
            <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
              Opting for a longer tenure decreases your monthly liability but increases your total compound interest liability significantly. Choosing a shorter tenure raises your monthly EMI but minimizes long-term financing interest.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 flex flex-col gap-3">
            <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded self-start">
              Repayment Tips
            </span>
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
              Prepayment Incentives
            </h4>
            <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
              Making periodic prepayments directly reduces the underlying loan principal. Since compounding calculations map to the outstanding balance, minor periodic principal additions yield significant long-term compound savings.
            </p>
          </div>

        </div>

        {/* Repayment tips text panel */}
        <div className="bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-850 rounded-[1.75rem] p-6 md:p-8 flex flex-col gap-5">
          <h4 className="font-sans font-black text-slate-900 dark:text-white text-sm uppercase tracking-wider">
            Important Metric Screening Indicators
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div className="flex flex-col gap-2">
              <h5 className="font-sans font-bold text-slate-800 dark:text-white text-xs">
                Debt-to-Income (DTI) Thresholds
              </h5>
              <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
                Most premier banking institutions advise keeping your total monthly debt obligations (including home mortgages, student lines, and car financing EMIs) under 35% to 40% of your gross monthly income to avoid localized cashflow squeezes.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h5 className="font-sans font-bold text-slate-800 dark:text-white text-xs">
                The Compound Interest Multiplier
              </h5>
              <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
                High annual interest rates or long amortizations can result in total interest payments that far exceed the original principal loan amount. Always examine the Total Repayment metric to understand the true capital multiplier of your debt.
              </p>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
};

export default LoanEMICalculator;
