import React from 'react';
import { ExternalLink, Award, CheckCircle, TrendingUp, Star } from 'lucide-react';

export default function ProfileBanner({ user, isDefault = false, onToggleDefault }) {
  const {
    id,
    currentRating,
    maxRating,
    tier,
    maxTier,
    acceptedCount,
    acceptedRank,
    ratedPointSum,
    ratedPointSumRank
  } = user;

  return (
    <div className="bg-espresso-900 border border-espresso-700/80 rounded-3xl p-6 sm:p-8 shadow-lg shadow-black/25 relative overflow-hidden">
      {/* Subtle warm top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 opacity-70 pointer-events-none"
        style={{ backgroundColor: tier.color }}
      ></div>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* User Identity */}
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span
              className="px-3 py-1 rounded-full text-xs font-bold tracking-wide border uppercase"
              style={{
                backgroundColor: `${tier.color}18`,
                borderColor: `${tier.color}40`,
                color: tier.color
              }}
            >
              {tier.rank} ({tier.kyu})
            </span>

            <span className="text-xs text-linen-300 font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tier.color }}></span>
              {tier.name} Tier
            </span>

            {onToggleDefault && (
              <button
                type="button"
                onClick={onToggleDefault}
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isDefault
                    ? 'bg-honey-400/15 text-honey-300 border border-honey-400/40 hover:bg-honey-400/25'
                    : 'bg-espresso-800 hover:bg-espresso-700 text-linen-200 border border-espresso-700 hover:border-espresso-600'
                }`}
                title={
                  isDefault
                    ? 'This is your default profile on startup (click to reset)'
                    : `Set ${id} as your default startup profile`
                }
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    isDefault ? 'fill-honey-400 text-honey-400' : 'text-linen-400'
                  }`}
                />
                <span>{isDefault ? 'Default Profile' : 'Set as Default'}</span>
              </button>
            )}
          </div>

          <h1
            className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2"
            style={{ color: tier.color }}
          >
            {id}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-linen-400">
            <a
              href={`https://atcoder.jp/users/${id}`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-terracotta-400 transition-colors flex items-center gap-1"
            >
              Official Profile <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-espresso-600">•</span>
            <a
              href={`https://kenkoooo.com/atcoder/#/user/${id}`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-terracotta-400 transition-colors flex items-center gap-1"
            >
              Kenkoooo Problems <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Rating and Solved Badges Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 shrink-0">
          {/* Current Rating */}
          <div className="bg-espresso-850 border border-espresso-700/70 rounded-2xl p-4 text-center">
            <div className="text-[11px] font-semibold text-linen-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-terracotta-400" />
              Rating
            </div>
            <div className="text-2xl font-black font-mono" style={{ color: tier.color }}>
              {currentRating}
            </div>
            <div className="text-[10px] text-linen-500 font-mono mt-0.5">Current</div>
          </div>

          {/* Max Rating */}
          <div className="bg-espresso-850 border border-espresso-700/70 rounded-2xl p-4 text-center">
            <div className="text-[11px] font-semibold text-linen-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
              <Star className="w-3.5 h-3.5 text-honey-400" />
              Max Rating
            </div>
            <div className="text-2xl font-black font-mono" style={{ color: maxTier.color }}>
              {maxRating}
            </div>
            <div className="text-[10px] text-linen-500 font-mono mt-0.5">{maxTier.rank}</div>
          </div>

          {/* Solved Problems */}
          <div className="bg-espresso-850 border border-espresso-700/70 rounded-2xl p-4 text-center">
            <div className="text-[11px] font-semibold text-linen-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-sage-400" />
              Problems Solved
            </div>
            <div className="text-2xl font-black font-mono text-sage-400">
              {acceptedCount}
            </div>
            <div className="text-[10px] text-linen-500 font-mono mt-0.5">
              {acceptedRank ? `Rank #${acceptedRank}` : 'AC Total'}
            </div>
          </div>

          {/* Rated Point Sum */}
          <div className="bg-espresso-850 border border-espresso-700/70 rounded-2xl p-4 text-center">
            <div className="text-[11px] font-semibold text-linen-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
              <Award className="w-3.5 h-3.5 text-plum-400" />
              Point Sum
            </div>
            <div className="text-2xl font-black font-mono text-plum-400">
              {ratedPointSum ? (ratedPointSum / 1000).toFixed(0) + 'k' : '-'}
            </div>
            <div className="text-[10px] text-linen-500 font-mono mt-0.5">
              {ratedPointSumRank ? `Rank #${ratedPointSumRank}` : 'Rated Points'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
