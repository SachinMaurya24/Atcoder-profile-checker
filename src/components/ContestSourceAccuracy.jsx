import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { PieChart, CheckCircle2, XCircle, BarChart3 } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function ContestSourceAccuracy({ problemStats }) {
  const {
    contestTypeCounts = {},
    totalACSubmissions = 0,
    totalWASubmissions = 0,
    totalSubmissions = 0
  } = problemStats || {};

  const contestLabels = ['ABC Solved', 'ARC Solved', 'AGC Solved', 'Other Solved'];
  const contestValues = [
    contestTypeCounts.ABC || 0,
    contestTypeCounts.ARC || 0,
    contestTypeCounts.AGC || 0,
    contestTypeCounts.Other || 0
  ];

  const contestDoughnutData = {
    labels: contestLabels,
    datasets: [
      {
        data: contestValues,
        backgroundColor: ['#65aba6', '#e3a261', '#d4766a', '#a98fb8'],
        borderColor: '#161310',
        borderWidth: 3,
        hoverOffset: 5
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#d6c9b9',
          font: { family: "'JetBrains Mono', monospace", size: 11 },
          boxWidth: 10,
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 14
        }
      },
      tooltip: {
        backgroundColor: 'rgba(17, 15, 13, 0.96)',
        titleColor: '#faf6f0',
        bodyColor: '#d6c9b9',
        borderColor: 'rgba(240, 231, 220, 0.14)',
        borderWidth: 1,
        cornerRadius: 10,
        padding: 10
      }
    },
    cutout: '68%'
  };

  const acRateNum = totalSubmissions > 0 ? (totalACSubmissions / totalSubmissions) * 100 : 0;
  const waRateNum = totalSubmissions > 0 ? (totalWASubmissions / totalSubmissions) * 100 : 0;
  const otherRateNum = Math.max(0, 100 - acRateNum - waRateNum);
  const acRate = acRateNum.toFixed(1);

  return (
    <section className="cozy-card rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <PieChart className="w-4.5 h-4.5 text-amber-400" />
            <h3 className="text-base font-bold text-parchment-50 tracking-tight">
              Contest Solves &amp; Verdict Accuracy
            </h3>
          </div>
          <p className="text-xs text-parchment-400 mt-0.5">
            Problem origin share and lifetime submission verdict ratio
          </p>
        </div>

        <span className="text-[11px] font-mono font-semibold bg-moss-400/12 text-moss-300 border border-moss-400/25 px-3 py-1 rounded-full">
          {acRate}% Lifetime AC Rate
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Doughnut Chart inside recessed tray */}
        <div className="cozy-inset rounded-xl p-4 h-[210px] w-full flex items-center">
          <div className="h-full w-full">
            <Doughnut data={contestDoughnutData} options={doughnutOptions} />
          </div>
        </div>

        {/* Verdict Statistics & Ratio Bar */}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="cozy-inset rounded-xl p-4 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-moss-300 uppercase tracking-wider mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Accepted
              </div>
              <p className="text-2xl font-bold font-mono tabular-nums text-parchment-50">
                {totalACSubmissions.toLocaleString()}
              </p>
              <p className="text-[10px] text-parchment-400 font-mono mt-1">{acRate}%</p>
            </div>

            <div className="cozy-inset rounded-xl p-4 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-cinnabar-300 uppercase tracking-wider mb-1.5">
                <XCircle className="w-3.5 h-3.5" />
                Wrong Ans
              </div>
              <p className="text-2xl font-bold font-mono tabular-nums text-parchment-50">
                {totalWASubmissions.toLocaleString()}
              </p>
              <p className="text-[10px] text-parchment-400 font-mono mt-1">
                {waRateNum.toFixed(1)}%
              </p>
            </div>

            <div className="cozy-inset rounded-xl p-4 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-amber-300 uppercase tracking-wider mb-1.5">
                <BarChart3 className="w-3.5 h-3.5" />
                Total
              </div>
              <p className="text-2xl font-bold font-mono tabular-nums text-parchment-50">
                {totalSubmissions.toLocaleString()}
              </p>
              <p className="text-[10px] text-parchment-400 font-mono mt-1">Submissions</p>
            </div>
          </div>

          {/* Sleek Verdict Proportion Bar */}
          <div className="cozy-inset rounded-xl px-4 py-3">
            <div className="flex items-center justify-between text-[10px] font-mono text-parchment-400 mb-2">
              <span>Verdict Balance</span>
              <span className="tabular-nums">
                <span className="text-moss-300">{acRate}% AC</span>
                {' · '}
                <span className="text-cinnabar-300">{waRateNum.toFixed(1)}% WA</span>
                {otherRateNum > 0.1 && (
                  <>
                    {' · '}
                    <span className="text-brass-300">{otherRateNum.toFixed(1)}% Other</span>
                  </>
                )}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-hearth-950 overflow-hidden flex gap-0.5">
              <div
                className="h-full bg-moss-400 rounded-l-full"
                style={{ width: `${acRateNum}%` }}
              />
              <div
                className="h-full bg-cinnabar-400"
                style={{ width: `${waRateNum}%` }}
              />
              {otherRateNum > 0 && (
                <div
                  className="h-full bg-brass-400/80 rounded-r-full"
                  style={{ width: `${otherRateNum}%` }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
