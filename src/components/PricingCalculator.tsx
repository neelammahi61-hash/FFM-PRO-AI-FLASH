/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { DollarSign, Percent, Briefcase, Calculator, Layers, AlertCircle, RefreshCw } from "lucide-react";
import { PricingCalculatorState } from "../types";

export default function PricingCalculator() {
  const [inputs, setInputs] = useState<PricingCalculatorState>({
    targetMonthlyIncome: 3000,
    monthlyExpenses: 200,
    availableDaysPerMonth: 22,
    billableHoursPerDay: 4,
    taxBufferPercentage: 20,
    platformFeePercentage: 10,
  });

  const [projectScopingHours, setProjectScopingHours] = useState<number>(20);

  // Recalculating metrics
  const totalTargetNeeded = inputs.targetMonthlyIncome + inputs.monthlyExpenses;
  
  // Adjusted for Platform Fees & Taxes
  // Gross target amount so that after platform fee and tax they take home what is targeted.
  // Formula: Net / (1 - platforms_fee - tax)
  const lossRatio = (inputs.taxBufferPercentage + inputs.platformFeePercentage) / 100;
  const grossNeededPerMonth = lossRatio < 1 ? totalTargetNeeded / (1 - lossRatio) : totalTargetNeeded * (1 + lossRatio);

  const totalBillableHoursPerMonth = inputs.availableDaysPerMonth * inputs.billableHoursPerDay;
  const calculatedHourlyRate = totalBillableHoursPerMonth > 0 ? Math.ceil(grossNeededPerMonth / totalBillableHoursPerMonth) : 0;

  const breakEvenMonthly = totalTargetNeeded;
  const breakEvenHourly = totalBillableHoursPerMonth > 0 ? Math.ceil(breakEvenMonthly / totalBillableHoursPerMonth) : 0;

  const estimatedProjectFee = calculatedHourlyRate * projectScopingHours;

  const resetCalculator = () => {
    setInputs({
      targetMonthlyIncome: 3000,
      monthlyExpenses: 200,
      availableDaysPerMonth: 22,
      billableHoursPerDay: 4,
      taxBufferPercentage: 20,
      platformFeePercentage: 10,
    });
    setProjectScopingHours(20);
  };

  return (
    <div id="pricing-calculator-block" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Parameters Panel */}
      <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-indigo-400" />
            <h3 className="font-heading font-bold text-slate-100">FFM Pricing Calculator</h3>
          </div>
          <button
            id="reset-calc"
            onClick={resetCalculator}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition bg-slate-800 p-1.5 rounded-lg border border-slate-700 cursor-pointer"
            title="Reset to default settings"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-4 text-sm">
          {/* Target net home income monthly */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="font-medium text-slate-300">Target Monthly Net Income (Take-Home)</span>
              <span className="font-mono text-indigo-400 font-bold">${inputs.targetMonthlyIncome.toLocaleString()}</span>
            </div>
            <input
              id="slider-target-income"
              type="range"
              min="500"
              max="25000"
              step="250"
              value={inputs.targetMonthlyIncome}
              onChange={(e) => setInputs({ ...inputs, targetMonthlyIncome: Number(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          {/* Monthly Business Expenses */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="font-medium text-slate-300">Monthly Business Expenses (SaaS, VPN, Laptop etc.)</span>
              <span className="font-mono text-indigo-100 font-bold">${inputs.monthlyExpenses}</span>
            </div>
            <input
              id="slider-expenses"
              type="range"
              min="0"
              max="2000"
              step="50"
              value={inputs.monthlyExpenses}
              onChange={(e) => setInputs({ ...inputs, monthlyExpenses: Number(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Billable days */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="font-medium text-xs text-slate-300">Workdays / Month</span>
                <span className="font-mono text-slate-300 text-xs font-semibold">{inputs.availableDaysPerMonth} days</span>
              </div>
              <input
                id="slider-workdays"
                type="range"
                min="5"
                max="30"
                step="1"
                value={inputs.availableDaysPerMonth}
                onChange={(e) => setInputs({ ...inputs, availableDaysPerMonth: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            {/* Billable hours */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="font-medium text-xs text-slate-300">Billable Client Hours / Day</span>
                <span className="font-mono text-slate-300 text-xs font-semibold">{inputs.billableHoursPerDay} hrs</span>
              </div>
              <input
                id="slider-hours"
                type="range"
                min="1"
                max="12"
                step="0.5"
                value={inputs.billableHoursPerDay}
                onChange={(e) => setInputs({ ...inputs, billableHoursPerDay: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Taxes */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="font-medium text-xs text-slate-300">Save for Taxes / Reserves</span>
                <span className="font-mono text-slate-300 text-xs font-semibold">{inputs.taxBufferPercentage}%</span>
              </div>
              <input
                id="slider-tax"
                type="range"
                min="0"
                max="50"
                step="5"
                value={inputs.taxBufferPercentage}
                onChange={(e) => setInputs({ ...inputs, taxBufferPercentage: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            {/* Platform Fees */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="font-medium text-xs text-slate-300">Platform/Payout Commission Fees</span>
                <span className="font-mono text-slate-300 text-xs font-semibold">{inputs.platformFeePercentage}%</span>
              </div>
              <input
                id="slider-platform"
                type="range"
                min="0"
                max="30"
                step="2"
                value={inputs.platformFeePercentage}
                onChange={(e) => setInputs({ ...inputs, platformFeePercentage: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Milestone Project Scoping Section */}
        <div className="pt-5 border-t border-slate-800 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-indigo-400 tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            <span>Milestone Project Scoping Estimator</span>
          </div>
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-300 font-medium">Estimated project timeline scoping hours:</span>
              <span className="font-mono font-bold text-slate-200">{projectScopingHours} target hours</span>
            </div>
            <input
              id="slider-scope-hours"
              type="range"
              min="2"
              max="160"
              step="2"
              value={projectScopingHours}
              onChange={(e) => setProjectScopingHours(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <p className="text-[11px] text-slate-500">
              * (Recommended fixed price depends directly on your hourly goals. Scoping helps align both parts of the FFM proposal!)
            </p>
          </div>
        </div>
      </div>

      {/* Target Outputs Panel */}
      <div className="lg:col-span-5 h-full flex flex-col justify-between space-y-4">
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-6">
          <h4 className="font-heading font-bold text-slate-200 text-sm tracking-uppercase border-b border-slate-800 pb-2 flex items-center gap-2">
            <span>🎯 FFM Live Smart Target Calculations</span>
          </h4>

          <div className="space-y-4">
            {/* Target hourly rate */}
            <div className="p-4 rounded-2xl bg-indigo-950/15 border border-indigo-500/20 shadow-inner flex justify-between items-center relative overflow-hidden group">
              <div className="relative z-10">
                <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider block">Recommended Hourly Rate</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Apply to your Upwork & profile page</span>
              </div>
              <div className="text-right relative z-10">
                <span className="text-3xl font-mono font-bold text-slate-100">${calculatedHourlyRate}</span>
                <span className="text-xs text-slate-400 block font-semibold">/ hour</span>
              </div>
              <div className="absolute top-0 right-0 h-full w-24 bg-gradient-to-l from-indigo-500/5 to-transparent blur-lg rounded-full group-hover:scale-110 duration-500 transition" />
            </div>

            {/* Estimated Project Fee */}
            <div className="p-4 rounded-2xl bg-indigo-950/5 border border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-xs text-indigo-300 font-bold uppercase tracking-wider block">Est. Fixed Milestone Fee</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">For a {projectScopingHours} hour contract scope</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-mono font-bold text-emerald-400">${estimatedProjectFee.toLocaleString()}</span>
                <span className="text-xs text-slate-400 block font-semibold">Fixed Cost</span>
              </div>
            </div>

            {/* Platform Gross Target needed monthly */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-350">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Gross Monthly Income Need</span>
                <span className="text-lg font-mono font-bold text-slate-200 block mt-1">${Math.ceil(grossNeededPerMonth).toLocaleString()}</span>
                <span className="text-[10px] text-slate-500 block">Covers taxes & fee</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-350">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Break-even Hourly</span>
                <span className="text-lg font-mono font-bold text-slate-200 block mt-1">${breakEvenHourly}/hr</span>
                <span className="text-[10px] text-slate-500 block">Only expenses + target income</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pro Tip Card */}
        <div className="bg-slate-900 border border-slate-850 p-4.5 rounded-xl flex items-start gap-3">
          <div className="p-2 rounded-lg bg-indigo-950/50 text-indigo-300 border border-indigo-800/10 shrink-0">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-slate-200 font-semibold text-xs font-heading">Yash Sir's Scoping Guideline:</h5>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              "Never sell just hourly rate. Use that hourly goal inside your head to construct fixed price packages. Fixed pricing lets you deliver faster with software templates, keeping 2x profit margins!"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
