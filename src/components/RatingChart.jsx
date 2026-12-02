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
  if (rating < 400) return '#9c948c';
  if (rating < 800) return '#b58059';
  if (rating < 1200) return '#7fb084';
  if (rating < 1600) return '#68a8ad';
  if (rating < 2000) return '#7599c8';
  if (rating < 2400) return '#dfb867';
  if (rating < 2800) return '#df8b57';
  return '#d96b6b';
}

export default function RatingChart({ history }) {
  const [showPerformance, setShowPerformance] = useState(false);

  if (!history || history.length === 0) {
    return (
      <div className="bg-espresso-900 border border-espresso-700/80 rounded-2xl p-8 text-center text-linen-400">
        No rated contest history found for this user.
      </div>
    );
  }

  const labels = history.map(h => h.date || h.contestScreenName);
  const ratingData = history.map(h => h.newRating);
  const perfData = history.map(h => h.performance);

  const pointColors = history.map(h => getTierColor(h.newRating));

  // Background zones plugin (warm, gentle bands)
  const backgroundTiersPlugin = {
    id: 'backgroundTiers',
    beforeDraw: (chart) => {
      const { ctx, chartArea, scales } = chart;
      if (!chartArea || !scales.y) return;
      const { top, bottom, left, right } = chartArea;
      const yScale = scales.y;

      const tiers = [
        { min: 0, max: 400, color: 'rgba(156, 148, 140, 0.06)' },
        { min: 400, max: 800, color: 'rgba(181, 128, 89, 0.07)' },
        { min: 800, max: 1200, color: 'rgba(127, 176, 132, 0.07)' },
        { min: 1200, max: 1600, color: 'rgba(104, 168, 173, 0.07)' },
        { min: 1600, max: 2000, color: 'rgba(117, 153, 200, 0.07)' },
        { min: 2000, max: 2400, color: 'rgba(223, 184, 103, 0.07)' },
        { min: 2400, max: 2800, color: 'rgba(223, 139, 87, 0.07)' },
        { min: 2800, max: 4500, color: 'rgba(217, 107, 107, 0.07)' },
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
      borderColor: '#d98a5f',
      backgroundColor: 'rgba(217, 138, 95, 0.1)',
      borderWidth: 2.5,
      pointBackgroundColor: pointColors,
      pointBorderColor: '#181512',
      pointBorderWidth: 1.5,
      pointRadius: history.length > 50 ? 3 : 5,
      pointHoverRadius: 7,
      tension: 0.18,
      fill: false
    }
  ];

  if (showPerformance) {
    datasets.push({
      label: 'Performance',
      data: perfData,
      borderColor: '#b497bd',
      borderDash: [5, 5],
      borderWidth: 1.5,
      pointBackgroundColor: '#b497bd',
      pointBorderColor: '#181512',
      pointRadius: history.length > 50 ? 2 : 4,
      pointHoverRadius: 6,
      tension: 0.2,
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
        backgroundColor: '#1c1815',
        titleColor: '#f4ede4',
        bodyColor: '#dfd5c8',
        footerColor: '#b8aba0',
        borderColor: '#3a322b',
        borderWidth: 1,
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
          color: 'rgba(76, 66, 57, 0.35)'
        },
        ticks: {
          color: '#8e8074',
          maxTicksLimit: 12,
          font: {
            family: "'JetBrains Mono', monospace",
            size: 11
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(76, 66, 57, 0.35)'
        },
        ticks: {
          color: '#8e8074',
          stepSize: 400,
          font: {
            family: "'JetBrains Mono', monospace",
            size: 11
          }
        }
      }
    }
  };

  const tierLegend = [
    { label: 'Gray <400', color: '#9c948c' },
    { label: 'Brown 400+', color: '#b58059' },
    { label: 'Green 800+', color: '#7fb084' },
    { label: 'Cyan 1200+', color: '#68a8ad' },
    { label: 'Blue 1600+', color: '#7599c8' },
    { label: 'Yellow 2000+', color: '#dfb867' },
    { label: 'Orange 2400+', color: '#df8b57' },
    { label: 'Red 2800+', color: '#d96b6b' },
  ];

  return (
    <div className="bg-espresso-900 border border-espresso-700/80 rounded-2xl p-6 shadow-md shadow-black/20">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-terracotta-400" />
            <h3 className="text-lg font-bold text-linen-100 tracking-wide">Rating History</h3>
          </div>
          <p className="text-xs text-linen-400 mt-1">
            Track performance, rating changes, and rank progression across all official contests
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPerformance(!showPerformance)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 border cursor-pointer ${
              showPerformance
                ? 'bg-plum-400/18 text-plum-400 border-plum-400/40'
                : 'bg-espresso-800 text-linen-300 border-espresso-700 hover:text-linen-100 hover:border-espresso-600'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {showPerformance ? 'Hide Performance Curve' : 'Show Performance Curve'}
          </button>
        </div>
      </div>

      {/* Tier Color Bar legend */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 mb-4 text-[11px] font-mono font-medium text-center">
        {tierLegend.map(t => (
          <div
            key={t.label}
            className="rounded py-1 border"
            style={{
              backgroundColor: `${t.color}16`,
              borderColor: `${t.color}38`,
              color: t.color
            }}
          >
            {t.label}
          </div>
        ))}
      </div>

      <div className="h-[340px] w-full">
        <Line data={chartData} options={options} plugins={[backgroundTiersPlugin]} />
      </div>
    </div>
  );
}
