import React, { useState } from 'react';
import { ExternalLink, Search, CheckCircle, Clock } from 'lucide-react';

export default function RecentSolvedTable({ recentSolved = [] }) {
  const [filterText, setFilterText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const filtered = recentSolved.filter(item => {
    const matchesText =
      item.title.toLowerCase().includes(filterText.toLowerCase()) ||
      item.id.toLowerCase().includes(filterText.toLowerCase()) ||
      (item.contestId && item.contestId.toLowerCase().includes(filterText.toLowerCase()));

    const matchesCat =
      selectedCategory === 'ALL' || item.category === selectedCategory;

    return matchesText && matchesCat;
  });

  return (
    <section className="cozy-card rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <CheckCircle className="w-4.5 h-4.5 text-moss-400" />
            <h3 className="text-base font-bold text-parchment-50 tracking-tight">
              Recently Solved Problems
            </h3>
          </div>
          <p className="text-xs text-parchment-400 mt-0.5">
            Inspect your latest Accepted solutions with exact Kenkoooo difficulty ratings
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative group">
            <Search className="w-3.5 h-3.5 text-parchment-400 group-focus-within:text-amber-300 transition-colors absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search problem or contest..."
              value={filterText}
              onChange={e => setFilterText(e.target.value)}
              className="pl-9 pr-3 py-1.5 cozy-inset rounded-xl text-xs text-parchment-50 placeholder-parchment-400 focus:outline-none focus:border-amber-400/50 w-48 sm:w-56 transition-all"
            />
          </div>

          <div className="flex items-center gap-1 cozy-inset p-1 rounded-xl text-[11px] font-mono">
            {['ALL', 'Easy', 'Medium', 'Hard', 'Expert'].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-hearth-950 font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]'
                    : 'text-parchment-400 hover:text-parchment-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Problems Table */}
      <div className="overflow-x-auto rounded-xl cozy-inset">
        <table className="w-full text-left text-xs text-parchment-200">
          <thead className="bg-hearth-900/70 text-parchment-400 uppercase tracking-[0.06em] font-mono text-[10px] border-b border-parchment-100/[0.07]">
            <tr>
              <th className="py-3 px-4">Task</th>
              <th className="py-3 px-4">Contest</th>
              <th className="py-3 px-4">Difficulty</th>
              <th className="py-3 px-4">Language</th>
              <th className="py-3 px-4">Solved</th>
              <th className="py-3 px-4 text-right">Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-parchment-100/[0.05] font-mono">
            {filtered.length > 0 ? (
              filtered.map(p => {
                const diffDisplay = p.difficulty !== null ? p.difficulty : 'Unrated';
                const dateStr = p.solvedAt ? new Date(p.solvedAt).toLocaleDateString() : '-';

                return (
                  <tr
                    key={p.id}
                    className="hover:bg-hearth-850/75 transition-colors"
                  >
                    <td className="py-3 px-4 font-sans font-medium text-parchment-50 flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-md bg-hearth-850 border border-parchment-100/[0.08] flex items-center justify-center text-[10px] font-mono font-bold text-amber-300 shrink-0">
                        {p.index || '·'}
                      </span>
                      <span className="truncate max-w-[260px] sm:max-w-none">{p.title || p.id}</span>
                    </td>
                    <td className="py-3 px-4 text-amber-300/95 font-semibold">
                      {p.contestId?.toUpperCase() || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className="px-2 py-0.5 rounded-md text-[11px] font-semibold inline-block"
                        style={{
                          backgroundColor: `${p.tierColor}16`,
                          color: p.tierColor,
                          border: `1px solid ${p.tierColor}3c`
                        }}
                      >
                        {p.tierName} {diffDisplay}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-parchment-400">
                      {p.language ? p.language.split(' ')[0] : '-'}
                    </td>
                    <td className="py-3 px-4 text-parchment-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-parchment-500" />
                        {dateStr}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-hearth-850 hover:bg-amber-400 hover:text-hearth-950 border border-parchment-100/[0.08] hover:border-amber-400 text-parchment-200 rounded-md transition-all text-[11px] font-semibold"
                      >
                        Solve
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="6" className="py-10 text-center text-parchment-500 font-sans">
                  No problems match your current search or filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
