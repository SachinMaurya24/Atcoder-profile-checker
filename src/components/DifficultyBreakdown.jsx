import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Layers, CheckCircle2, ShieldCheck, Flame, Compass } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function DifficultyBreakdown({ problemStats }) {
  const {
    uniqueSolvedCount = 0,
    tierCounts = {},
    categoryCounts = {}
  } = problemStats || {};

  const tiers = [
    { name: 'Gray', label: '< 400', count: tierCounts.Gray || 0, color: '#9c948c' },
    { name: 'Brown', label: '400-799', count: tierCounts.Brown || 0, color: '#b58059' },
    { name: 'Green', label: '800-1199', count: tierCounts.Green || 0, color: '#7fb084' },
    { name: 'Cyan', label: '1200-1599', count: tierCounts.Cyan || 0, color: '#68a8ad' },
    { name: 'Blue', label: '1600-1999', count: tierCounts.Blue || 0, color: '#7599c8' },
    { name: 'Yellow', label: '2000-2399', count: tierCounts.Yellow || 0, color: '#dfb867' },
    { name: 'Orange', label: '2400-2799', count: tierCounts.Orange || 0, color: '#df8b57' },
    { name: 'Red', label: '2800+', count: tierCounts.Red || 0, color: '#d96b6b' }
  ];

  const categories = [
    {
      name: 'Easy',
      range: '< 800 difficulty',
      count: categoryCounts.Easy || 0,
      barColor: 'bg-sage-400',
      textColor: 'text-sage-400',
      icon: CheckCircle2
    },
    {
      name: 'Medium',
      range: '800 - 1599 difficulty',
      count: categoryCounts.Medium || 0,
      barColor: 'bg-seafoam-400',
      textColor: 'text-seafoam-400',
      icon: Compass
    },
    {
      name: 'Hard',
      range: '1600 - 2399 difficulty',
      count: categoryCounts.Hard || 0,
      barColor: 'bg-honey-400',
      textColor: 'text-honey-400',
      icon: ShieldCheck
    },
    {
      name: 'Expert',
      range: '2400+ difficulty',
      count: categoryCounts.Expert || 0,
      barColor: 'bg-clay-400',
      textColor: 'text-clay-400',
      icon: Flame
    }
  ];

  const chartData = {
    labels: tiers.map(t => `${t.name} (${t.label})`),
    datasets: [
      {
        label: 'Problems Solved',
        data: tiers.map(t => t.count),
        backgroundColor: tiers.map(t => t.color),
        borderRadius: 6,
        borderWidth: 0,
        hoverBackgroundColor: tiers.map(t => t.color + 'cc')
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#1c1815',
        titleColor: '#f4ede4',
        bodyColor: '#dfd5c8',
        borderColor: '#3a322b',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (context) => {
            const count = context.raw || 0;
            const pct = uniqueSolvedCount > 0 ? ((count / uniqueSolvedCount) * 100).toFixed(1) : 0;
            return ` ${count} solved (${pct}%)`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#8e8074',
          font: {
            family: "'JetBrains Mono', monospace",
            size: 10
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(76, 66, 57, 0.35)'
        },
        ticks: {
          color: '#8e8074',
          font: {
            family: "'JetBrains Mono', monospace",
            size: 11
          }
        }
      }
    }
  };

  return (
    <div className="bg-espresso-900 border border-espresso-700/80 rounded-2xl p-6 shadow-md shadow-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-plum-400" />
          <h3 className="text-lg font-bold text-linen-100 tracking-wide">Problem Difficulty Distribution</h3>
        </div>
        <div className="text-xs text-linen-400">
          Total Rated Solved: <span className="text-linen-100 font-mono font-bold">{uniqueSolvedCount}</span>
        </div>
      </div>

      {/* Easy / Medium / Hard / Expert Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {categories.map(cat => {
          const Icon = cat.icon;
          const pct = uniqueSolvedCount > 0 ? ((cat.count / uniqueSolvedCount) * 100).toFixed(1) : 0;
          return (
            <div
              key={cat.name}
              className="bg-espresso-850 border border-espresso-700/75 rounded-xl p-3.5"
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-bold ${cat.textColor} uppercase tracking-wider flex items-center gap-1.5`}>
                  <Icon className="w-3.5 h-3.5" />
                  {cat.name}
                </span>
                <span className="text-[11px] font-mono text-linen-400">{pct}%</span>
              </div>
              <div className="text-2xl font-black text-linen-100 font-mono mb-1">{cat.count}</div>
              <p className="text-[10px] text-linen-500 mb-2">{cat.range}</p>

              {/* Progress bar */}
              <div className="w-full bg-espresso-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full ${cat.barColor} rounded-full`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Difficulty Tier Bar Chart (Gray -> Red) */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-3 text-xs text-linen-400">
          <span>Breakdown by Official Color Tiers</span>
          <span className="font-mono text-linen-500">Kenkoooo Difficulty Model</span>
        </div>
        <div className="h-[240px] w-full">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
}
