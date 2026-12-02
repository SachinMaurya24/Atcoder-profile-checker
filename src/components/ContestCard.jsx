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

  return (
    <div className="bg-espresso-900 border border-espresso-700/80 rounded-2xl p-6 shadow-md shadow-black/20">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-honey-400" />
          <h3 className="text-lg font-bold text-linen-100 tracking-wide">Contests & Participations</h3>
        </div>
        <span className="text-xs font-mono font-bold bg-honey-400/12 text-honey-300 border border-honey-400/30 px-2.5 py-1 rounded-full">
          {totalContests} Rated Participations
        </span>
      </div>

      {/* Main Contest breakdown pills: ABC, ARC, AGC, AHC */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {/* ABC Card */}
        <div className="bg-espresso-850 border border-espresso-700/80 hover:border-seafoam-400/50 transition-colors rounded-xl p-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-seafoam-400 uppercase tracking-wider">ABC Given</span>
            <span className="w-2 h-2 rounded-full bg-seafoam-400"></span>
          </div>
          <div className="text-2xl font-black text-linen-100 font-mono">{abcCount}</div>
          <p className="text-[11px] text-linen-400 mt-0.5">AtCoder Beginner</p>
        </div>

        {/* ARC Card */}
        <div className="bg-espresso-850 border border-espresso-700/80 hover:border-terracotta-400/50 transition-colors rounded-xl p-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-terracotta-400 uppercase tracking-wider">ARC Given</span>
            <span className="w-2 h-2 rounded-full bg-terracotta-400"></span>
          </div>
          <div className="text-2xl font-black text-linen-100 font-mono">{arcCount}</div>
          <p className="text-[11px] text-linen-400 mt-0.5">AtCoder Regular</p>
        </div>

        {/* AGC Card */}
        <div className="bg-espresso-850 border border-espresso-700/80 hover:border-clay-400/50 transition-colors rounded-xl p-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-clay-400 uppercase tracking-wider">AGC Given</span>
            <span className="w-2 h-2 rounded-full bg-clay-400"></span>
          </div>
          <div className="text-2xl font-black text-linen-100 font-mono">{agcCount}</div>
          <p className="text-[11px] text-linen-400 mt-0.5">AtCoder Grand</p>
        </div>

        {/* AHC / Other */}
        <div className="bg-espresso-850 border border-espresso-700/80 hover:border-plum-400/50 transition-colors rounded-xl p-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-plum-400 uppercase tracking-wider">AHC & Other</span>
            <span className="w-2 h-2 rounded-full bg-plum-400"></span>
          </div>
          <div className="text-2xl font-black text-linen-100 font-mono">{ahcCount + otherContestsCount}</div>
          <p className="text-[11px] text-linen-400 mt-0.5">Heuristic & Open</p>
        </div>
      </div>

      {/* Performance & Highlights grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-espresso-700/70">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sage-400/12 border border-sage-400/25 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-sage-400" />
          </div>
          <div>
            <p className="text-[11px] text-linen-400">Best Performance</p>
            <p className="text-base font-bold font-mono" style={{ color: bestPerfColor }}>
              {bestPerformance || '-'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-denim-400/12 border border-denim-400/25 flex items-center justify-center shrink-0">
            <BarChart2 className="w-4 h-4 text-denim-400" />
          </div>
          <div>
            <p className="text-[11px] text-linen-400">Average Perf.</p>
            <p className="text-base font-bold font-mono" style={{ color: avgPerfColor }}>
              {averagePerformance || '-'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-honey-400/12 border border-honey-400/25 flex items-center justify-center shrink-0">
            <Award className="w-4 h-4 text-honey-400" />
          </div>
          <div>
            <p className="text-[11px] text-linen-400">Best Global Rank</p>
            <p className="text-base font-bold font-mono text-honey-300">
              {bestRank > 0 ? `#${bestRank}` : '-'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-terracotta-500/12 border border-terracotta-500/25 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4 text-terracotta-400" />
          </div>
          <div>
            <p className="text-[11px] text-linen-400">Max Rating Jump</p>
            <p className="text-base font-bold font-mono text-sage-400">
              {maxRatingIncrease > 0 ? `+${maxRatingIncrease}` : '-'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
