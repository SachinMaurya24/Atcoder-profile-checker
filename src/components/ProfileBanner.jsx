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
    <section className="cozy-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
      {/* Soft candlelit tier ambient wash */}
      <div
        className="absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-[0.12] pointer-events-none"
        style={{ backgroundColor: tier.color }}
      />
      {/* Hairline top accent gradient */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] opacity-65 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, ${tier.color} 0%, ${tier.color}40 45%, transparent 85%)`
        }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
        {/* User Identity */}
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span
              className="px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide border uppercase inline-flex items-center gap-1.5"
              style={{
                backgroundColor: `${tier.color}16`,
                borderColor: `${tier.color}3c`,
                color: tier.color
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor: tier.color,
                  boxShadow: `0 0 8px ${tier.color}`
                }}
              />
              {tier.rank} · {tier.kyu}
            </span>

            <span className="text-[11px] text-parchment-300 font-mono px-2.5 py-1 rounded-full bg-hearth-950/60 border border-parchment-100/[0.06]">
              {tier.name} Tier
            </span>

            {onToggleDefault && (
              <button
                type="button"
                onClick={onToggleDefault}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                  isDefault
                    ? 'bg-brass-400/14 text-brass-300 border-brass-400/35 hover:bg-brass-400/20'
                    : 'bg-hearth-850/90 hover:bg-hearth-800 text-parchment-200 border-parchment-100/[0.08] hover:border-amber-400/30'
                }`}
                title={
                  isDefault
                    ? 'This is your default profile on startup (click to reset)'
                    : `Set ${id} as your default startup profile`
                }
              >
                <Star
                  className={`w-3 h-3 ${
                    isDefault ? 'fill-brass-400 text-brass-400' : 'text-parchment-400'
                  }`}
                />
                <span>{isDefault ? 'Default Profile' : 'Set as Default'}</span>
              </button>
            )}
          </div>

          <h1
            className="font-editorial text-4xl sm:text-5xl font-medium tracking-tight mb-3 leading-none"
            style={{ color: tier.color }}
          >
            {id}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-parchment-300">
            <a
              href={`https://atcoder.jp/users/${id}`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-amber-300 transition-colors inline-flex items-center gap-1.5 underline decoration-parchment-500/60 underline-offset-4 hover:decoration-amber-400/60"
            >
              AtCoder Profile <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
            <span className="text-parchment-500">·</span>
            <a
              href={`https://kenkoooo.com/atcoder/#/user/${id}`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-amber-300 transition-colors inline-flex items-center gap-1.5 underline decoration-parchment-500/60 underline-offset-4 hover:decoration-amber-400/60"
            >
              Kenkoooo Problems <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
          </div>
        </div>

        {/* Rating and Solved Metric Pedestals */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          {/* Current Rating */}
          <div className="cozy-inset rounded-2xl px-4 py-3.5 text-center min-w-[122px]">
            <div className="text-[10px] font-semibold text-parchment-400 uppercase tracking-[0.08em] mb-1.5 flex items-center justify-center gap-1">
              <TrendingUp className="w-3 h-3 text-amber-400/80" />
              Rating
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums" style={{ color: tier.color }}>
              {currentRating}
            </div>
            <div className="text-[10px] text-parchment-400 font-mono mt-1">Current</div>
          </div>

          {/* Max Rating */}
          <div className="cozy-inset rounded-2xl px-4 py-3.5 text-center min-w-[122px]">
            <div className="text-[10px] font-semibold text-parchment-400 uppercase tracking-[0.08em] mb-1.5 flex items-center justify-center gap-1">
              <Star className="w-3 h-3 text-brass-400/80" />
              Peak
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums" style={{ color: maxTier.color }}>
              {maxRating}
            </div>
            <div className="text-[10px] text-parchment-400 font-mono mt-1 truncate max-w-[110px] mx-auto">
              {maxTier.rank}
            </div>
          </div>

          {/* Solved Problems */}
          <div className="cozy-inset rounded-2xl px-4 py-3.5 text-center min-w-[122px]">
            <div className="text-[10px] font-semibold text-parchment-400 uppercase tracking-[0.08em] mb-1.5 flex items-center justify-center gap-1">
              <CheckCircle className="w-3 h-3 text-moss-400/90" />
              Solved
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-parchment-50">
              {acceptedCount?.toLocaleString?.() ?? acceptedCount}
            </div>
            <div className="text-[10px] text-moss-300/80 font-mono mt-1">
              {acceptedRank ? `Rank #${acceptedRank.toLocaleString()}` : 'AC Total'}
            </div>
          </div>

          {/* Rated Point Sum */}
          <div className="cozy-inset rounded-2xl px-4 py-3.5 text-center min-w-[122px]">
            <div className="text-[10px] font-semibold text-parchment-400 uppercase tracking-[0.08em] mb-1.5 flex items-center justify-center gap-1">
              <Award className="w-3 h-3 text-amber-300/80" />
              Points
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-parchment-50">
              {ratedPointSum ? `${(ratedPointSum / 1000).toFixed(0)}k` : '-'}
            </div>
            <div className="text-[10px] text-parchment-400 font-mono mt-1">
              {ratedPointSumRank ? `Rank #${ratedPointSumRank.toLocaleString()}` : 'Rated Sum'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
