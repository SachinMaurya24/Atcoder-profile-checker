import React, { useState, useMemo } from 'react';
import { Flame, Calendar, ExternalLink, CheckCircle2, XCircle, Clock, Info } from 'lucide-react';

export default function ActivityStreak({ streak }) {
  const { currentStreak = 0, maxStreak = 0, activityByDate = {}, dailySubmissions = {} } = streak || {};

  const days = useMemo(() => {
    const list = [];
    const today = new Date();
    for (let i = 139; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = activityByDate[dateStr] || 0;
      list.push({
        date: dateStr,
        count,
        dayOfWeek: d.getDay(),
        formattedDate: d.toLocaleDateString(undefined, {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        })
      });
    }
    return list;
  }, [activityByDate]);

  const latestActiveDay = useMemo(() => {
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].count > 0) {
        return days[i];
      }
    }
    return days[days.length - 1];
  }, [days]);

  const [activeDay, setActiveDay] = useState(null);
  const displayedDay = activeDay || latestActiveDay;
  const submissionsForDay = (displayedDay && dailySubmissions[displayedDay.date]) || [];

  const getHeatmapColor = (count, isSelected) => {
    let base = 'bg-espresso-800 border-espresso-700/70';
    if (count > 0 && count <= 2) base = 'bg-sage-900 border-sage-700/70';
    else if (count <= 5 && count > 2) base = 'bg-sage-700 border-sage-500/80';
    else if (count <= 10 && count > 5) base = 'bg-sage-500 border-sage-400';
    else if (count > 10) base = 'bg-sage-300 border-sage-300';

    if (isSelected) {
      return `${base} ring-2 ring-terracotta-400 ring-offset-2 ring-offset-espresso-900 scale-125 z-10`;
    }
    return base;
  };

  const acCount = submissionsForDay.filter(s => s.result === 'AC').length;
  const waCount = submissionsForDay.filter(s => s.result === 'WA').length;
  const otherCount = submissionsForDay.length - acCount - waCount;

  return (
    <div className="bg-espresso-900 border border-espresso-700/80 rounded-2xl p-6 shadow-md shadow-black/20 w-full">
      {/* Top Header: Title & Streaks */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-sage-400" />
            <h3 className="text-lg font-bold text-linen-100 tracking-wide">Consistency & Activity Heatmap</h3>
          </div>
          <p className="text-xs text-linen-400 mt-1">
            Hover over any day on the heatmap to view all problems and submissions made on that date
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-espresso-850 border border-espresso-700/80 px-3.5 py-1.5 rounded-xl">
            <Flame className="w-4 h-4 text-terracotta-400" />
            <div className="text-xs">
              <span className="text-linen-400">Current Streak: </span>
              <span className="text-linen-100 font-bold font-mono">{currentStreak} days</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-espresso-850 border border-espresso-700/80 px-3.5 py-1.5 rounded-xl">
            <Flame className="w-4 h-4 text-clay-400" />
            <div className="text-xs">
              <span className="text-linen-400">Longest Streak: </span>
              <span className="text-linen-100 font-bold font-mono">{maxStreak} days</span>
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="bg-espresso-850 border border-espresso-700/70 rounded-xl p-4 mb-6">
        <div className="overflow-x-auto pb-1">
          <div className="grid grid-flow-col grid-rows-7 gap-1.5 w-max">
            {days.map(d => {
              const isSelected = displayedDay && displayedDay.date === d.date;
              return (
                <div
                  key={d.date}
                  onMouseEnter={() => setActiveDay(d)}
                  onClick={() => setActiveDay(d)}
                  title={`${d.formattedDate}: ${d.count} submission(s)`}
                  className={`w-3.5 h-3.5 rounded-sm border transition-all cursor-pointer ${getHeatmapColor(
                    d.count,
                    isSelected
                  )}`}
                />
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between text-[11px] text-linen-400 mt-3 pt-3 border-t border-espresso-700/60">
          <div className="flex items-center gap-1.5 text-linen-400">
            <Info className="w-3.5 h-3.5 text-terracotta-400" />
            <span>Hover or tap any colored square to inspect submissions</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-linen-500">Less</span>
            <div className="w-2.5 h-2.5 rounded-sm bg-espresso-800 border border-espresso-700"></div>
            <div className="w-2.5 h-2.5 rounded-sm bg-sage-900"></div>
            <div className="w-2.5 h-2.5 rounded-sm bg-sage-700"></div>
            <div className="w-2.5 h-2.5 rounded-sm bg-sage-500"></div>
            <div className="w-2.5 h-2.5 rounded-sm bg-sage-300"></div>
            <span className="text-linen-500">More</span>
          </div>
        </div>
      </div>

      {/* Day Submissions Inspection Panel */}
      <div className="bg-espresso-850 border border-espresso-700/70 rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-espresso-700/70">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-terracotta-400"></div>
            <h4 className="text-sm font-bold text-linen-100 font-mono">
              {displayedDay ? displayedDay.formattedDate : 'Select a Day'}
            </h4>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-2.5 py-0.5 rounded-md bg-espresso-800 text-linen-200 border border-espresso-700 font-bold">
              {submissionsForDay.length} {submissionsForDay.length === 1 ? 'Submission' : 'Submissions'}
            </span>
            {acCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-sage-400/15 text-sage-300 border border-sage-400/30 font-bold">
                {acCount} AC
              </span>
            )}
            {waCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-clay-400/15 text-clay-300 border border-clay-400/30 font-bold">
                {waCount} WA
              </span>
            )}
            {otherCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-honey-400/15 text-honey-300 border border-honey-400/30 font-bold">
                {otherCount} Other
              </span>
            )}
          </div>
        </div>

        {submissionsForDay.length > 0 ? (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {submissionsForDay.map(sub => {
              const isAC = sub.result === 'AC';
              const isWA = sub.result === 'WA';
              const verdictBg = isAC
                ? 'bg-sage-400/15 text-sage-300 border-sage-400/30'
                : isWA
                ? 'bg-clay-400/15 text-clay-300 border-clay-400/30'
                : 'bg-honey-400/15 text-honey-300 border-honey-400/30';

              return (
                <div
                  key={sub.id}
                  className="bg-espresso-900 hover:bg-espresso-800/80 border border-espresso-700/70 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 transition-colors text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded font-mono font-black text-[11px] border flex items-center gap-1 ${verdictBg}`}
                    >
                      {isAC ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {sub.result}
                    </span>

                    <div>
                      <a
                        href={sub.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-linen-100 hover:text-terracotta-400 transition-colors flex items-center gap-1.5"
                      >
                        <span>{sub.title || sub.problemId}</span>
                        <ExternalLink className="w-3 h-3 text-linen-500" />
                      </a>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-linen-400 font-mono">
                        <span className="text-terracotta-400 uppercase font-bold">{sub.contestId}</span>
                        <span>•</span>
                        <span>{sub.language ? sub.language.split(' ')[0] : 'Code'}</span>
                        {sub.executionTime !== null && sub.executionTime !== undefined && (
                          <>
                            <span>•</span>
                            <span>{sub.executionTime} ms</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 ml-auto font-mono">
                    {sub.difficulty !== null && sub.difficulty !== undefined ? (
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-bold"
                        style={{
                          backgroundColor: `${sub.tierColor}1a`,
                          color: sub.tierColor,
                          border: `1px solid ${sub.tierColor}45`
                        }}
                      >
                        {sub.tierName} {sub.difficulty}
                      </span>
                    ) : (
                      <span className="text-linen-500 text-[11px]">Unrated</span>
                    )}

                    <div className="flex items-center gap-1 text-linen-400 text-[11px]">
                      <Clock className="w-3 h-3 text-linen-500" />
                      <span>{sub.time}</span>
                    </div>

                    <a
                      href={sub.submissionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2 py-1 bg-espresso-800 hover:bg-terracotta-500 hover:text-espresso-950 text-linen-200 rounded text-[11px] transition-colors"
                    >
                      Code
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center text-linen-500 text-xs font-mono">
            No submissions recorded on this date.
          </div>
        )}
      </div>
    </div>
  );
}
