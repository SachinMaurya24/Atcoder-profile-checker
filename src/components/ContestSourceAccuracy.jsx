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
        backgroundColor: ['#68a8ad', '#df8b57', '#d96b6b', '#b497bd'],
        borderColor: '#211d19',
        borderWidth: 2,
        hoverOffset: 4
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
          color: '#dfd5c8',
          font: { family: "'JetBrains Mono', monospace", size: 11 },
          boxWidth: 12,
          padding: 14
        }
      },
      tooltip: {
        backgroundColor: '#1c1815',
        titleColor: '#f4ede4',
        bodyColor: '#dfd5c8',
        borderColor: '#3a322b',
        borderWidth: 1,
        padding: 10
      }
    },
    cutout: '65%'
  };

  const acRate = totalSubmissions > 0 ? ((totalACSubmissions / totalSubmissions) * 100).toFixed(1) : 0;

  return (
    <div className="bg-espresso-900 border border-espresso-700/80 rounded-2xl p-6 shadow-md shadow-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <PieChart className="w-5 h-5 text-terracotta-400" />
          <h3 className="text-lg font-bold text-linen-100 tracking-wide">Contest Solves & Verdict Accuracy</h3>
        </div>
        <span className="text-xs font-mono font-bold bg-sage-400/15 text-sage-300 border border-sage-400/30 px-3 py-1 rounded-full">
          {acRate}% Lifetime AC Rate
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Doughnut Chart */}
        <div className="h-[200px] w-full">
          <Doughnut data={contestDoughnutData} options={doughnutOptions} />
        </div>

        {/* Verdict Statistics Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-espresso-850 border border-espresso-700/80 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-sage-400 uppercase tracking-wider mb-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Accepted
            </div>
            <p className="text-2xl font-black font-mono text-linen-100">{totalACSubmissions}</p>
            <p className="text-[10px] text-linen-400 font-mono mt-0.5">{acRate}% of total</p>
          </div>

          <div className="bg-espresso-850 border border-espresso-700/80 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-clay-400 uppercase tracking-wider mb-1">
              <XCircle className="w-3.5 h-3.5" />
              Wrong Ans
            </div>
            <p className="text-2xl font-black font-mono text-linen-100">{totalWASubmissions}</p>
            <p className="text-[10px] text-linen-400 font-mono mt-0.5">
              {totalSubmissions > 0 ? ((totalWASubmissions / totalSubmissions) * 100).toFixed(1) : 0}% of total
            </p>
          </div>

          <div className="bg-espresso-850 border border-espresso-700/80 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-honey-400 uppercase tracking-wider mb-1">
              <BarChart3 className="w-3.5 h-3.5" />
              Total Subs
            </div>
            <p className="text-2xl font-black font-mono text-linen-100">{totalSubmissions}</p>
            <p className="text-[10px] text-linen-400 font-mono mt-0.5">All submissions</p>
          </div>
        </div>
      </div>
    </div>
  );
}
