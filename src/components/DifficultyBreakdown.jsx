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
    { name: 'Gray', label: '< 400', count: tierCounts.Gray || 0, color: '#9e958b' },
    { name: 'Brown', label: '400-799', count: tierCounts.Brown || 0, color: '#b8825a' },
    { name: 'Green', label: '800-1199', count: tierCounts.Green || 0, color: '#7fb382' },
    { name: 'Cyan', label: '1200-1599', count: tierCounts.Cyan || 0, color: '#65aba6' },
    { name: 'Blue', label: '1600-1999', count: tierCounts.Blue || 0, color: '#749cd0' },
    { name: 'Yellow', label: '2000-2399', count: tierCounts.Yellow || 0, color: '#e3bf66' },
    { name: 'Orange', label: '2400-2799', count: tierCounts.Orange || 0, color: '#e58d52' },
    { name: 'Red', label: '2800+', count: tierCounts.Red || 0, color: '#e06c68' }
  ];

  const categories = [
    {
      name: 'Easy',
      range: '< 800 difficulty',
      count: categoryCounts.Easy || 0,
      barColor: 'bg-moss-400',
      textColor: 'text-moss-300',
      icon: CheckCircle2
    },
    {
      name: 'Medium',
      range: '800 – 1599 difficulty',
      count: categoryCounts.Medium || 0,
      barColor: 'bg-celadon-400',
      textColor: 'text-celadon-400',
      icon: Compass
    },
    {
      name: 'Hard',
      range: '1600 – 2399 difficulty',
      count: categoryCounts.Hard || 0,
      barColor: 'bg-brass-400',
      textColor: 'text-brass-300',
      icon: ShieldCheck
    },
    {
      name: 'Expert',
      range: '2400+ difficulty',
      count: categoryCounts.Expert || 0,
      barColor: 'bg-cinnabar-400',
      textColor: 'text-cinnabar-300',
      icon: Flame
    }
  ];

  const chartData = {
    labels: tiers.map(t => `${t.name} (${t.label})`),
    datasets: [
      {
        label: 'Problems Solved',
        data: tiers.map(t => t.count),
        backgroundColor: tiers.map(t => `${t.color}d9`),
        hoverBackgroundColor: tiers.map(t => t.color),
        borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
        borderSkipped: 'bottom',
        borderWidth: 0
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
        backgroundColor: 'rgba(17, 15, 13, 0.96)',
        titleColor: '#faf6f0',
        bodyColor: '#d6c9b9',
        borderColor: 'rgba(240, 231, 220, 0.14)',
        borderWidth: 1,
        cornerRadius: 10,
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
        border: {
          color: 'rgba(240, 231, 220, 0.08)'
        },
        ticks: {
          color: '#7d6f62',
          font: {
            family: "'JetBrains Mono', monospace",
            size: 10
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(240, 231, 220, 0.055)'
        },
        border: {
          display: false
        },
        ticks: {
          color: '#7d6f62',
          font: {
            family: "'JetBrains Mono', monospace",
            size: 10
          }
        }
      }
    }
  };

  return (
    <section className="cozy-card rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <Layers className="w-4.5 h-4.5 text-amber-400" />
            <h3 className="text-base font-bold text-parchment-50 tracking-tight">
              Problem Difficulty Distribution
            </h3>
          </div>
          <p className="text-xs text-parchment-400 mt-0.5">
            Solved tasks grouped by difficulty bracket and official AtCoder color tier
          </p>
        </div>
        <div className="text-xs text-parchment-400 font-mono bg-hearth-950/60 border border-parchment-100/[0.06] px-3 py-1 rounded-full">
          Total Solved:{' '}
          <span className="text-parchment-50 font-bold tabular-nums">{uniqueSolvedCount}</span>
        </div>
      </div>

      {/* Easy / Medium / Hard / Expert Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {categories.map(cat => {
          const Icon = cat.icon;
          const pct = uniqueSolvedCount > 0 ? ((cat.count / uniqueSolvedCount) * 100).toFixed(1) : 0;
          return (
            <div key={cat.name} className="cozy-tile rounded-xl p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold ${cat.textColor} uppercase tracking-wider flex items-center gap-1.5`}>
                  <Icon className="w-3.5 h-3.5" />
                  {cat.name}
                </span>
                <span className="text-[11px] font-mono text-parchment-400 tabular-nums">{pct}%</span>
              </div>
              <div className="text-2xl font-bold text-parchment-50 font-mono tabular-nums mb-0.5">
                {cat.count}
              </div>
              <p className="text-[10px] text-parchment-400 mb-3">{cat.range}</p>

              {/* Progress bar */}
              <div className="w-full bg-hearth-950/90 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full ${cat.barColor} rounded-full opacity-90`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Difficulty Tier Bar Chart */}
      <div className="cozy-inset rounded-xl p-4">
        <div className="flex items-center justify-between mb-3 text-[11px] text-parchment-400">
          <span>Breakdown by Official Color Tiers</span>
          <span className="font-mono text-parchment-500">Kenkoooo Difficulty Model</span>
        </div>
        <div className="h-[240px] w-full">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>
    </section>
  );
}
