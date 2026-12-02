import React from 'react';
import { Trophy, Award, Flame, Sparkles, BarChart2 } from 'lucide-react';
import { getTierColor } from './RatingChart';

export default function ContestCard({ contestStats }) {
  const {
    totalContests = 0,
    abcCount = 0,
    arcCount = 0,
    agcCount = 0,
    ahcCount = 0,
    otherContestsCount = 0,
    bestPerformance = 0,
    averagePerformance = 0,
    bestRank = 0,
    maxRatingIncrease = 0
  } = contestStats || {};

  const bestPerfColor = getTierColor(bestPerformance);
  const avgPerfColor = getTierColor(averagePerformance);
  const otherTotal = ahcCount + otherContestsCount;
  const safeTotal = Math.max(1, totalContests);

  const buckets = [
    {
      code: 'ABC',
      title: 'AtCoder Beginner',
      count: abcCount,
      accent: '#65aba6',
      barClass: 'bg-celadon-400'
    },
    {
      code: 'ARC',
      title: 'AtCoder Regular',
      count: arcCount,
      accent: '#e3a261',
      barClass: 'bg-amber-400'
    },
    {
      code: 'AGC',
      title: 'AtCoder Grand',
      count: agcCount,
      accent: '#d4766a',
      barClass: 'bg-cinnabar-400'
    },
    {
      code: 'AHC / Open',
      title: 'Heuristic & Special',
      count: otherTotal,
      accent: '#a98fb8',
      barClass: 'bg-wisteria-400'
    }
  ];

  return (
    <section className="cozy-card rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <Trophy className="w-4.5 h-4.5 text-amber-400" />
            <h3 className="text-base font-bold text-parchment-50 tracking-tight">
              Contests &amp; Participations
            </h3>
          </div>
          <p className="text-xs text-parchment-400 mt-0.5">
            Rated contest distribution and personal performance milestones
          </p>
        </div>

        <span className="text-[11px] font-mono font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/25 px-3 py-1 rounded-full">
          {totalContests} Rated Contests
        </span>
      </div>

      {/* Main Contest breakdown tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {buckets.map((b) => {
          const share = totalContests > 0 ? Math.round((b.count / safeTotal) * 100) : 0;
          return (
            <div key={b.code} className="cozy-tile rounded-xl p-4 relative overflow-hidden">
              {/* Delicate top indicator strip */}
              <div
                className="absolute top-0 left-4 right-4 h-[2px] rounded-b-full opacity-75"
                style={{ backgroundColor: b.accent }}
              />
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: b.accent }}
                >
                  {b.code}
                </span>
                <span className="text-[10px] font-mono text-parchment-400 tabular-nums">
                  {share}%
                </span>
              </div>
              <div className="text-2xl font-bold text-parchment-50 font-mono tabular-nums">
                {b.count}
              </div>
              <p className="text-[11px] text-parchment-400 mt-0.5 mb-3">{b.title}</p>

              {/* Micro proportion bar */}
              <div className="w-full h-1 rounded-full bg-hearth-950/90 overflow-hidden">
                <div
                  className={`h-full rounded-full ${b.barClass} opacity-85`}
                  style={{ width: `${Math.min(100, share)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="cozy-divider mb-5" />

      {/* Performance & Highlights strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl cozy-inset flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <p className="text-[11px] text-parchment-400">Best Performance</p>
            <p className="text-base font-bold font-mono tabular-nums" style={{ color: bestPerfColor }}>
              {bestPerformance || '-'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl cozy-inset flex items-center justify-center shrink-0">
            <BarChart2 className="w-4 h-4 text-parchment-300" />
          </div>
          <div>
            <p className="text-[11px] text-parchment-400">Average Perf.</p>
            <p className="text-base font-bold font-mono tabular-nums" style={{ color: avgPerfColor }}>
              {averagePerformance || '-'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl cozy-inset flex items-center justify-center shrink-0">
            <Award className="w-4 h-4 text-brass-400" />
          </div>
          <div>
            <p className="text-[11px] text-parchment-400">Best Global Rank</p>
            <p className="text-base font-bold font-mono tabular-nums text-brass-300">
              {bestRank > 0 ? `#${bestRank.toLocaleString()}` : '-'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl cozy-inset flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4 text-moss-400" />
          </div>
          <div>
            <p className="text-[11px] text-parchment-400">Max Rating Jump</p>
            <p className="text-base font-bold font-mono tabular-nums text-moss-300">
              {maxRatingIncrease > 0 ? `+${maxRatingIncrease}` : '-'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
