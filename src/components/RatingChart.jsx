import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TrendingUp, Zap } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export function getTierColor(rating) {
  if (rating < 400) return '#9e958b';
  if (rating < 800) return '#b8825a';
  if (rating < 1200) return '#7fb382';
  if (rating < 1600) return '#65aba6';
  if (rating < 2000) return '#749cd0';
  if (rating < 2400) return '#e3bf66';
  if (rating < 2800) return '#e58d52';
  return '#e06c68';
}

export default function RatingChart({ history }) {
  const [showPerformance, setShowPerformance] = useState(false);

  if (!history || history.length === 0) {
    return (
      <div className="cozy-card rounded-2xl p-8 text-center text-parchment-400 text-sm">
        No rated contest history found for this user.
      </div>
    );
  }

  const labels = history.map(h => h.date || h.contestScreenName);
  const ratingData = history.map(h => h.newRating);
  const perfData = history.map(h => h.performance);

  const pointColors = history.map(h => getTierColor(h.newRating));

  // Subtle horizontal rating tier bands
  const backgroundTiersPlugin = {
    id: 'backgroundTiers',
    beforeDraw: (chart) => {
      const { ctx, chartArea, scales } = chart;
      if (!chartArea || !scales.y) return;
      const { top, bottom, left, right } = chartArea;
      const yScale = scales.y;

      const tiers = [
        { min: 0, max: 400, color: 'rgba(158, 149, 139, 0.045)' },
        { min: 400, max: 800, color: 'rgba(184, 130, 90, 0.055)' },
        { min: 800, max: 1200, color: 'rgba(127, 179, 130, 0.055)' },
        { min: 1200, max: 1600, color: 'rgba(101, 171, 166, 0.055)' },
        { min: 1600, max: 2000, color: 'rgba(116, 156, 208, 0.055)' },
        { min: 2000, max: 2400, color: 'rgba(227, 191, 102, 0.055)' },
        { min: 2400, max: 2800, color: 'rgba(229, 141, 82, 0.055)' },
        { min: 2800, max: 4500, color: 'rgba(224, 108, 104, 0.055)' },
      ];

      ctx.save();
      for (const tier of tiers) {
        const yTop = yScale.getPixelForValue(tier.max);
        const yBottom = yScale.getPixelForValue(tier.min);

        const actualTop = Math.max(top, Math.min(yTop, yBottom));
        const actualBottom = Math.min(bottom, Math.max(yTop, yBottom));

        if (actualTop < actualBottom) {
          ctx.fillStyle = tier.color;
          ctx.fillRect(left, actualTop, right - left, actualBottom - actualTop);
        }
      }
      ctx.restore();
    }
  };

  const datasets = [
    {
      label: 'Rating',
      data: ratingData,
      borderColor: '#e3a261',
      backgroundColor: (context) => {
        const { chart } = context;
        const { ctx, chartArea } = chart;
        if (!chartArea) return 'rgba(227, 162, 97, 0.08)';
        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
        gradient.addColorStop(0, 'rgba(227, 162, 97, 0.16)');
        gradient.addColorStop(1, 'rgba(227, 162, 97, 0.0)');
        return gradient;
      },
      borderWidth: 2.25,
      pointBackgroundColor: pointColors,
      pointBorderColor: '#110f0d',
      pointBorderWidth: 1.5,
      pointRadius: history.length > 50 ? 2.75 : 4.5,
      pointHoverRadius: 6.5,
      tension: 0,
      borderJoinStyle: 'miter',
      fill: true
    }
  ];

  if (showPerformance) {
    datasets.push({
      label: 'Performance',
      data: perfData,
      borderColor: '#a98fb8',
      borderDash: [4, 4],
      borderWidth: 1.5,
      pointBackgroundColor: '#a98fb8',
      pointBorderColor: '#110f0d',
      pointRadius: history.length > 50 ? 2 : 3.5,
      pointHoverRadius: 5.5,
      tension: 0,
      borderJoinStyle: 'miter',
      fill: false
    });
  }

  const chartData = {
    labels,
    datasets
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(17, 15, 13, 0.96)',
        titleColor: '#faf6f0',
        bodyColor: '#d6c9b9',
        footerColor: '#a89989',
        borderColor: 'rgba(240, 231, 220, 0.14)',
        borderWidth: 1,
        cornerRadius: 10,
        padding: 12,
        boxPadding: 6,
        usePointStyle: true,
        callbacks: {
          title: (items) => {
            const idx = items[0].dataIndex;
            const item = history[idx];
            return item.contestName || item.contestScreenName;
          },
          label: (context) => {
            const idx = context.dataIndex;
            const item = history[idx];
            if (context.dataset.label === 'Rating') {
              const deltaStr = item.delta >= 0 ? `+${item.delta}` : `${item.delta}`;
              return [
                ` Rating: ${item.newRating} (${deltaStr})`,
                ` Rank: #${item.place}`,
                ` Performance: ${item.performance}`
              ];
            }
            if (context.dataset.label === 'Performance') {
              return ` Performance: ${item.performance}`;
            }
            return '';
          },
          footer: (items) => {
            const idx = items[0].dataIndex;
            return `Date: ${history[idx].date}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(240, 231, 220, 0.045)'
        },
        border: {
          color: 'rgba(240, 231, 220, 0.08)'
        },
        ticks: {
          color: '#7d6f62',
          maxTicksLimit: 12,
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
          color: 'rgba(240, 231, 220, 0.08)'
        },
        ticks: {
          color: '#7d6f62',
          stepSize: 400,
          font: {
            family: "'JetBrains Mono', monospace",
            size: 10
          }
        }
      }
    }
  };

  const tierLegend = [
    { label: 'Gray <400', color: '#9e958b' },
    { label: 'Brown 400+', color: '#b8825a' },
    { label: 'Green 800+', color: '#7fb382' },
    { label: 'Cyan 1200+', color: '#65aba6' },
    { label: 'Blue 1600+', color: '#749cd0' },
    { label: 'Yellow 2000+', color: '#e3bf66' },
    { label: 'Orange 2400+', color: '#e58d52' },
    { label: 'Red 2800+', color: '#e06c68' },
  ];

  return (
    <section className="cozy-card rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-4.5 h-4.5 text-amber-400" />
            <h3 className="text-base font-bold text-parchment-50 tracking-tight">Rating History</h3>
          </div>
          <p className="text-xs text-parchment-400 mt-0.5">
            Performance trajectory, rating deltas, and rank progression across official contests
          </p>
        </div>

        <button
          onClick={() => setShowPerformance(!showPerformance)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 border cursor-pointer ${
            showPerformance
              ? 'bg-wisteria-400/14 text-wisteria-400 border-wisteria-400/35'
              : 'bg-hearth-850/90 text-parchment-300 border-parchment-100/[0.08] hover:text-parchment-50 hover:border-amber-400/30'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          {showPerformance ? 'Hide Performance Curve' : 'Overlay Performance'}
        </button>
      </div>

      {/* Tier Color Bar legend */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 mb-5 text-[10px] font-mono font-medium text-center">
        {tierLegend.map(t => (
          <div
            key={t.label}
            className="rounded-lg py-1 border flex items-center justify-center gap-1.5"
            style={{
              backgroundColor: `${t.color}12`,
              borderColor: `${t.color}30`,
              color: t.color
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
            <span className="truncate">{t.label}</span>
          </div>
        ))}
      </div>

      <div className="cozy-inset rounded-xl p-3 sm:p-4">
        <div className="h-[340px] w-full">
          <Line data={chartData} options={options} plugins={[backgroundTiersPlugin]} />
        </div>
      </div>
    </section>
  );
}
