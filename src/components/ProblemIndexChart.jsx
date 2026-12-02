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
          '#7fb084', // A (Sage)
          '#68a8ad', // B (Seafoam)
          '#7599c8', // C (Denim)
          '#948bc2', // D (Dusty Indigo)
          '#b497bd', // E (Plum)
          '#d1899a', // F (Dusty Rose)
          '#d96b6b', // G (Clay Coral)
          '#dfb867', // Ex (Honey)
          '#9c948c'  // Other (Warm Stone)
        ],
        borderRadius: 6,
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
        backgroundColor: '#1c1815',
        titleColor: '#f4ede4',
        bodyColor: '#dfd5c8',
        borderColor: '#3a322b',
        borderWidth: 1,
        padding: 10
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: '#8e8074',
          font: { family: "'JetBrains Mono', monospace", size: 11, weight: 'bold' }
        }
      },
      y: {
        grid: { color: 'rgba(76, 66, 57, 0.35)' },
        ticks: {
          color: '#8e8074',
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
          padding: 12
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
    cutout: '68%'
  };

  const acRate = totalSubmissions > 0 ? ((totalACSubmissions / totalSubmissions) * 100).toFixed(1) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Solved by Problem Level (A, B, C, D...) */}
      <div className="bg-espresso-900 border border-espresso-700/80 rounded-2xl p-6 shadow-md shadow-black/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Hash className="w-5 h-5 text-terracotta-400" />
            <h3 className="text-lg font-bold text-linen-100 tracking-wide">Solved by Problem Index</h3>
          </div>
          <span className="text-xs text-linen-400 font-mono">Tasks A through Ex</span>
        </div>
        <p className="text-xs text-linen-400 mb-4">
          Count of solved tasks categorized by contest problem position (e.g., A for introductory, F/G for advanced).
        </p>
        <div className="h-[220px] w-full">
          <Bar data={barChartData} options={barOptions} />
        </div>
      </div>

      {/* Contest Origin Distribution & AC Rate */}
      <div className="bg-espresso-900 border border-espresso-700/80 rounded-2xl p-6 shadow-md shadow-black/20 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-terracotta-400" />
              <h3 className="text-lg font-bold text-linen-100 tracking-wide">Contest Source & Accuracy</h3>
            </div>
            <span className="text-xs font-mono font-bold bg-sage-400/15 text-sage-300 border border-sage-400/30 px-2 py-0.5 rounded">
              {acRate}% AC Rate
            </span>
          </div>

          <div className="h-[170px] w-full mb-4">
            <Doughnut data={contestDoughnutData} options={doughnutOptions} />
          </div>
        </div>

        {/* Verdict stats bar */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-espresso-700/70 text-center">
          <div className="bg-espresso-850 rounded-lg p-2">
            <p className="text-[10px] text-sage-400 font-bold uppercase">Accepted</p>
            <p className="text-base font-bold font-mono text-linen-100">{totalACSubmissions}</p>
          </div>
          <div className="bg-espresso-850 rounded-lg p-2">
            <p className="text-[10px] text-clay-400 font-bold uppercase">Wrong Answer</p>
            <p className="text-base font-bold font-mono text-linen-100">{totalWASubmissions}</p>
          </div>
          <div className="bg-espresso-850 rounded-lg p-2">
            <p className="text-[10px] text-honey-400 font-bold uppercase">Total Subs</p>
            <p className="text-base font-bold font-mono text-linen-100">{totalSubmissions}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
