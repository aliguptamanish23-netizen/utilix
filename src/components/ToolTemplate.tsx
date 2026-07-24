/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Tool, CategoryId } from '../types';
import { CATEGORIES, TOOLS } from '../tools/registry';
import LucideIcon from './LucideIcon';
import Breadcrumb from './Breadcrumb';
import FAQ from './FAQ';
import RelatedTools from './RelatedTools';
import SEO from './SEO';

interface ToolTemplateProps {
  tool: Tool;
  onSelectTool: (toolId: string) => void;
  onNavigateHome: () => void;
  onSelectCategory: (categoryId: CategoryId | null) => void;
}

export const ToolTemplate: React.FC<ToolTemplateProps> = ({
  tool,
  onSelectTool,
  onNavigateHome,
  onSelectCategory
}) => {
  // Generate initial state from tool inputs
  const [inputsState, setInputsState] = useState<Record<string, any>>(() => {
    const initialState: Record<string, any> = {};
    tool.inputs.forEach((field) => {
      initialState[field.id] = field.defaultValue;
    });
    return initialState;
  });

  const [outputsState, setOutputsState] = useState<Record<string, any>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [openFAQIndex, setOpenFAQIndex] = useState<number | null>(null);

  // Execute the tool logic whenever inputs change or on load
  const runTool = async (currentInputs: Record<string, any>) => {
    try {
      const results = await tool.execute(currentInputs);
      setOutputsState(results);
    } catch (err) {
      console.error('Error executing tool:', err);
    }
  };

  useEffect(() => {
    runTool(inputsState);
    // Reset FAQ and sharing states when switching tools
    setOpenFAQIndex(null);
    setCopiedField(null);
    setShareSuccess(false);
  }, [tool, inputsState]);

  const handleInputChange = (fieldId: string, value: any) => {
    setInputsState((prev) => {
      const updated = { ...prev, [fieldId]: value };
      return updated;
    });
  };

  const handleReset = () => {
    const defaultState: Record<string, any> = {};
    tool.inputs.forEach((field) => {
      defaultState[field.id] = field.defaultValue;
    });
    setInputsState(defaultState);
    setCopiedField(null);
  };

  const handleCopy = (fieldId: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleShare = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl);
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2500);
  };

  // Find category metadata
  const currentCategoryMeta = CATEGORIES.find((cat) => cat.id === tool.category);

  // Fetch related tools objects
  const relatedToolsObjects = TOOLS.filter((t) => tool.relatedTools?.includes(t.id));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in" id="tool-template-container">
      {/* Reusable SEO component */}
      <SEO 
        title={tool.metaTitle || `${tool.name} | Utilix`} 
        description={tool.metaDescription || tool.description} 
      />

      {/* Reusable Breadcrumb Component */}
      <Breadcrumb 
        items={[
          { label: 'Home', onClick: onNavigateHome },
          { 
            label: currentCategoryMeta?.name || tool.category, 
            onClick: () => currentCategoryMeta && onSelectCategory(currentCategoryMeta.id) 
          },
          { label: tool.name, active: true }
        ]}
        className="mb-6"
      />

      {/* Tool Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6 mb-8">
        <div className="flex items-start md:items-center gap-4">
          <div className={`p-3 rounded-2xl ${currentCategoryMeta?.color || 'bg-blue-50 dark:bg-blue-950/20'} shrink-0`}>
            <LucideIcon name={tool.iconName} className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-sans font-extrabold text-slate-900 dark:text-white tracking-tight">
              {tool.name}
            </h1>
            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mt-1 max-w-2xl font-sans leading-relaxed">
              {tool.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleShare}
            className="w-full md:w-auto px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            aria-label="Share tool link"
          >
            {shareSuccess ? (
              <>
                <LucideIcon name="Check" className="w-4 h-4 text-green-500" />
                <span className="text-green-600 dark:text-green-400">Copied Link!</span>
              </>
            ) : (
              <>
                <LucideIcon name="Share2" className="w-4 h-4 text-slate-400" />
                <span>Share Tool</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Workspace Area */}
      {tool.customComponent ? (
        <tool.customComponent
          tool={tool}
          onSelectTool={onSelectTool}
          onNavigateHome={onNavigateHome}
          onSelectCategory={onSelectCategory}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Inputs Form */}
          <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col gap-6" aria-label="Tool Inputs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="font-sans font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-1.5 h-5 bg-blue-600 dark:bg-blue-500 rounded-full" />
                Configuration
              </h2>
              <button
                onClick={handleReset}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 cursor-pointer py-1 px-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 transition-all focus:outline-none"
                aria-label="Reset configurations"
              >
                <LucideIcon name="RotateCcw" className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <div className="space-y-5">
              {tool.inputs.map((input) => (
                <div key={input.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor={`input-${input.id}`} className="font-sans font-semibold text-sm text-slate-800 dark:text-slate-200">
                      {input.label}
                    </label>
                    {input.helpText && (
                      <div className="group relative">
                        <button className="text-slate-400 hover:text-slate-500 focus:outline-none" aria-label={`Help info for ${input.label}`}>
                          <LucideIcon name="Info" className="w-4 h-4" />
                        </button>
                        <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block w-64 p-3 bg-slate-900 dark:bg-slate-950 text-white text-xs rounded-xl shadow-lg border border-slate-800 z-50 leading-relaxed font-sans font-normal">
                          {input.helpText}
                        </div>
                      </div>
                    )}
                  </div>

                  {input.type === 'textarea' && (
                    <textarea
                      id={`input-${input.id}`}
                      value={inputsState[input.id] || ''}
                      onChange={(e) => handleInputChange(input.id, e.target.value)}
                      placeholder={input.placeholder}
                      rows={6}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all font-sans text-sm md:text-base resize-y"
                    />
                  )}

                  {input.type === 'text' && (
                    <input
                      id={`input-${input.id}`}
                      type="text"
                      value={inputsState[input.id] || ''}
                      onChange={(e) => handleInputChange(input.id, e.target.value)}
                      placeholder={input.placeholder}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all font-sans text-sm md:text-base"
                    />
                  )}

                  {input.type === 'number' && (
                    <input
                      id={`input-${input.id}`}
                      type="number"
                      value={inputsState[input.id] ?? ''}
                      onChange={(e) => handleInputChange(input.id, Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all font-mono text-sm md:text-base"
                    />
                  )}

                  {input.type === 'select' && (
                    <div className="relative">
                      <select
                        id={`input-${input.id}`}
                        value={inputsState[input.id] || ''}
                        onChange={(e) => handleInputChange(input.id, e.target.value)}
                        className="w-full pl-4 pr-10 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all font-sans text-sm md:text-base appearance-none cursor-pointer"
                      >
                        {input.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                        <LucideIcon name="ChevronRight" className="w-4 h-4 rotate-90" />
                      </div>
                    </div>
                  )}

                  {input.type === 'color' && (
                    <div className="flex gap-3 items-center">
                      <input
                        id={`input-${input.id}`}
                        type="color"
                        value={inputsState[input.id] || '#2563EB'}
                        onChange={(e) => handleInputChange(input.id, e.target.value)}
                        className="w-14 h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-1 cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={inputsState[input.id] || ''}
                        onChange={(e) => handleInputChange(input.id, e.target.value)}
                        placeholder="#FFFFFF"
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all font-mono text-sm md:text-base"
                      />
                    </div>
                  )}

                  {input.type === 'toggle' && (
                    <div className="flex items-center justify-between py-1">
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-sans">
                        Enable this preference
                      </span>
                      <button
                        type="button"
                        id={`input-${input.id}`}
                        role="switch"
                        aria-checked={!!inputsState[input.id]}
                        onClick={() => handleInputChange(input.id, !inputsState[input.id])}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                          inputsState[input.id] ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            inputsState[input.id] ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
              <button
                onClick={() => runTool(inputsState)}
                className="w-full py-4.5 rounded-2xl bg-blue-600 dark:bg-blue-500 text-white font-bold tracking-wide hover:bg-blue-700 dark:hover:bg-blue-600 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/15 hover:shadow-blue-500/20 hover:-translate-y-0.5 transition-all cursor-pointer focus:outline-none focus:ring-4 focus:ring-blue-500/20"
                id="execute-tool-button"
              >
                <LucideIcon name="Play" className="w-5 h-5 fill-current" />
                Calculate & Generate
              </button>
            </div>
          </section>

          {/* Right Column: Outputs Area */}
          <section className="lg:col-span-7 space-y-6" aria-label="Tool Outputs">
            {tool.outputs.map((output) => {
              const outValue = outputsState[output.id];

              return (
                <div
                  key={output.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col gap-4 relative group/output"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-base">
                      {output.label}
                    </h3>
                    {outValue && output.type !== 'stats' && output.type !== 'color-box' && (
                      <button
                        onClick={() => handleCopy(output.id, String(outValue))}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center gap-1.5 transition-all cursor-pointer focus:outline-none"
                        aria-label={`Copy ${output.label}`}
                      >
                        {copiedField === output.id ? (
                          <>
                            <LucideIcon name="Check" className="w-3.5 h-3.5 text-green-500" />
                            <span className="text-green-600 dark:text-green-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <LucideIcon name="Copy" className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Stats Specific Output */}
                  {output.type === 'stats' && outValue && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" id="stats-output-grid">
                      {Object.entries(outValue).map(([label, val]: [string, any]) => (
                        <div
                          key={label}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800/50 rounded-2xl p-4 flex flex-col gap-1 transition-all hover:scale-[1.02] hover:border-slate-200 dark:hover:border-slate-700"
                        >
                          <span className="text-xs font-bold tracking-wide uppercase text-slate-400 dark:text-slate-500 font-sans">
                            {label}
                          </span>
                          <span className="text-2xl font-extrabold font-sans text-slate-800 dark:text-slate-100">
                            {val}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Color Palette/Swatches Specific Output */}
                  {output.type === 'color-box' && Array.isArray(outValue) && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4" id="swatches-output-grid">
                      {outValue.map((hexVal: string, idx) => (
                        <div
                          key={`${hexVal}-${idx}`}
                          onClick={() => handleCopy(`color-${idx}`, hexVal)}
                          className="flex flex-col gap-2 cursor-pointer group/swatch focus:outline-none"
                          role="button"
                          aria-label={`Copy hex code ${hexVal}`}
                        >
                          <div
                            className="h-24 w-full rounded-2xl shadow-inner border border-black/5 dark:border-white/5 flex items-center justify-center transition-all group-hover/swatch:scale-105 active:scale-95"
                            style={{ backgroundColor: hexVal }}
                          >
                            <div className="opacity-0 group-hover/swatch:opacity-100 bg-black/40 backdrop-blur-xs text-white text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 font-semibold transition-all">
                              {copiedField === `color-${idx}` ? (
                                <LucideIcon name="Check" className="w-3 h-3 text-green-400" />
                              ) : (
                                <LucideIcon name="Copy" className="w-3 h-3" />
                              )}
                              {copiedField === `color-${idx}` ? 'Copied' : 'Copy'}
                            </div>
                          </div>
                          <div className="text-center">
                            <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 block">
                              {hexVal}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Textarea View */}
                  {output.type === 'textarea' && (
                    <textarea
                      readOnly
                      placeholder="Result will appear here..."
                      value={outValue || ''}
                      rows={4}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none font-sans text-sm md:text-base resize-none"
                    />
                  )}

                  {/* Code / JSON View */}
                  {(output.type === 'code' || output.type === 'json') && (
                    <div className="relative">
                      <pre className="w-full p-4 rounded-2xl bg-slate-950 text-emerald-400 dark:text-emerald-300 font-mono text-xs md:text-sm overflow-x-auto max-h-72 border border-slate-800/80 leading-relaxed shadow-inner">
                        <code>{outValue || 'Waiting for configuration...'}</code>
                      </pre>
                    </div>
                  )}

                  {/* Normal Text Output */}
                  {output.type === 'text' && (
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 font-sans text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {outValue || 'Waiting for inputs...'}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </div>
      )}

      {/* Reusable FAQ Component */}
      <FAQ faqList={tool.faq} className="mt-12 border-t border-slate-100 dark:border-slate-800 pt-12" />

      {/* Reusable Related Tools Component */}
      <RelatedTools 
        relatedTools={relatedToolsObjects} 
        onSelectTool={onSelectTool} 
        className="mt-12 border-t border-slate-100 dark:border-slate-800 pt-12" 
      />

    </main>
  );
};

export default ToolTemplate;
