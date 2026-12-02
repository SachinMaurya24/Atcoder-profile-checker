import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Hash, PieChart } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function ProblemIndexChart({ problemStats }) {
  const {
    problemIndexCounts = {},
    contestTypeCounts = {},
    totalACSubmissions = 0,
    totalWASubmissions = 0,
    totalSubmissions = 0
  } = problemStats || {};

  const targetIndices = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'Ex', 'Other'];
  const indexData = targetIndices.map(idx => problemIndexCounts[idx] || 0);

  const barChartData = {
    labels: targetIndices,
    datasets: [
      {
        label: 'Problems Solved',
        data: indexData,
        backgroundColor: [
          '#7fb382',
          '#65aba6',
          '#749cd0',
          '#948bc2',
          '#a98fb8',
          '#d1899a',
          '#e06c68',
          '#e3bf66',
          '#9e958b'
        ],
        borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
        borderSkipped: 'bottom',
        borderWidth: 0
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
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
    scales: {
      x: {
        grid: { display: false },
        border: { color: 'rgba(240, 231, 220, 0.08)' },
        ticks: {
          color: '#7d6f62',
          font: { family: "'JetBrains Mono', monospace", size: 11, weight: 'bold' }
        }
      },
      y: {
        grid: { color: 'rgba(240, 231, 220, 0.055)' },
        border: { display: false },
        ticks: {
          color: '#7d6f62',
          font: { family: "'JetBrains Mono', monospace", size: 10 }
        }
      }
    }
  };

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
          padding: 12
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

  const acRate = totalSubmissions > 0 ? ((totalACSubmissions / totalSubmissions) * 100).toFixed(1) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Solved by Problem Level */}
      <div className="cozy-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <Hash className="w-4.5 h-4.5 text-amber-400" />
            <h3 className="text-base font-bold text-parchment-50 tracking-tight">Solved by Problem Index</h3>
          </div>
          <span className="text-xs text-parchment-400 font-mono">Tasks A – Ex</span>
        </div>
        <p className="text-xs text-parchment-400 mb-4">
          Count of solved tasks categorized by contest problem position (A introductory, F/G advanced).
        </p>
        <div className="cozy-inset rounded-xl p-3.5 h-[220px] w-full">
          <Bar data={barChartData} options={barOptions} />
        </div>
      </div>

      {/* Contest Origin Distribution & AC Rate */}
      <div className="cozy-card rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <PieChart className="w-4.5 h-4.5 text-amber-400" />
              <h3 className="text-base font-bold text-parchment-50 tracking-tight">Contest Source &amp; Accuracy</h3>
            </div>
            <span className="text-[11px] font-mono font-semibold bg-moss-400/12 text-moss-300 border border-moss-400/25 px-2.5 py-0.5 rounded-full">
              {acRate}% AC Rate
            </span>
          </div>

          <div className="cozy-inset rounded-xl p-3 h-[175px] w-full mb-4">
            <Doughnut data={contestDoughnutData} options={doughnutOptions} />
          </div>
        </div>

        {/* Verdict stats bar */}
        <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-parchment-100/[0.06] text-center">
          <div className="cozy-inset rounded-lg p-2.5">
            <p className="text-[10px] text-moss-300 font-bold uppercase">Accepted</p>
            <p className="text-base font-bold font-mono tabular-nums text-parchment-50">{totalACSubmissions}</p>
          </div>
          <div className="cozy-inset rounded-lg p-2.5">
            <p className="text-[10px] text-cinnabar-300 font-bold uppercase">Wrong Answer</p>
            <p className="text-base font-bold font-mono tabular-nums text-parchment-50">{totalWASubmissions}</p>
          </div>
          <div className="cozy-inset rounded-lg p-2.5">
            <p className="text-[10px] text-amber-300 font-bold uppercase">Total Subs</p>
            <p className="text-base font-bold font-mono tabular-nums text-parchment-50">{totalSubmissions}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
