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
    let base = 'bg-hearth-850 border-parchment-100/[0.06]';
    if (count > 0 && count <= 2) base = 'bg-moss-900 border-moss-700/75';
    else if (count <= 5 && count > 2) base = 'bg-moss-700 border-moss-500/80';
    else if (count <= 10 && count > 5) base = 'bg-moss-500 border-moss-400/90';
    else if (count > 10) base = 'bg-moss-300 border-moss-300';

    if (isSelected) {
      return `${base} ring-2 ring-amber-400 ring-offset-2 ring-offset-hearth-950 scale-125 z-10`;
    }
    return base;
  };

  const acCount = submissionsForDay.filter(s => s.result === 'AC').length;
  const waCount = submissionsForDay.filter(s => s.result === 'WA').length;
  const otherCount = submissionsForDay.length - acCount - waCount;

  return (
    <section className="cozy-card rounded-2xl p-6 w-full">
      {/* Top Header: Title & Streaks */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4.5 h-4.5 text-moss-400" />
            <h3 className="text-base font-bold text-parchment-50 tracking-tight">
              Consistency &amp; Activity Heatmap
            </h3>
          </div>
          <p className="text-xs text-parchment-400 mt-0.5">
            Hover or click any day to inspect every problem and submission from that session
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 cozy-inset px-3.5 py-2 rounded-xl">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <div className="text-xs">
              <span className="text-parchment-400">Current: </span>
              <span className="text-parchment-50 font-bold font-mono tabular-nums">
                {currentStreak}d
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 cozy-inset px-3.5 py-2 rounded-xl">
            <Flame className="w-3.5 h-3.5 text-cinnabar-400" />
            <div className="text-xs">
              <span className="text-parchment-400">Longest: </span>
              <span className="text-parchment-50 font-bold font-mono tabular-nums">
                {maxStreak}d
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap Grid Tray */}
      <div className="cozy-inset rounded-xl p-4 sm:p-5 mb-5">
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
                  className={`w-3.5 h-3.5 rounded-[3px] border transition-all cursor-pointer ${getHeatmapColor(
                    d.count,
                    isSelected
                  )}`}
                />
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between text-[11px] text-parchment-400 mt-4 pt-3 border-t border-parchment-100/[0.06]">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-400/80" />
            <span>Hover or tap any square to inspect daily submissions</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-parchment-500 text-[10px]">Less</span>
            <div className="w-2.5 h-2.5 rounded-[2px] bg-hearth-850 border border-parchment-100/[0.08]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-moss-900 border border-moss-700/60" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-moss-700" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-moss-500" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-moss-300" />
            <span className="text-parchment-500 text-[10px]">More</span>
          </div>
        </div>
      </div>

      {/* Day Submissions Inspection Panel */}
      <div className="cozy-inset rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-parchment-100/[0.06]">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(227,162,97,0.6)]" />
            <h4 className="text-sm font-bold text-parchment-50 font-mono">
              {displayedDay ? displayedDay.formattedDate : 'Select a Day'}
            </h4>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono">
            <span className="px-2.5 py-0.5 rounded-md bg-hearth-850 text-parchment-200 border border-parchment-100/[0.08] font-semibold">
              {submissionsForDay.length} {submissionsForDay.length === 1 ? 'Submission' : 'Submissions'}
            </span>
            {acCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-moss-400/12 text-moss-300 border border-moss-400/25 font-semibold">
                {acCount} AC
              </span>
            )}
            {waCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-cinnabar-400/12 text-cinnabar-300 border border-cinnabar-400/25 font-semibold">
                {waCount} WA
              </span>
            )}
            {otherCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-brass-400/12 text-brass-300 border border-brass-400/25 font-semibold">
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
                ? 'bg-moss-400/12 text-moss-300 border-moss-400/25'
                : isWA
                ? 'bg-cinnabar-400/12 text-cinnabar-300 border-cinnabar-400/25'
                : 'bg-brass-400/12 text-brass-300 border-brass-400/25';

              return (
                <div
                  key={sub.id}
                  className="cozy-tile rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] border flex items-center gap-1 ${verdictBg}`}
                    >
                      {isAC ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {sub.result}
                    </span>

                    <div>
                      <a
                        href={sub.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-parchment-50 hover:text-amber-300 transition-colors flex items-center gap-1.5"
                      >
                        <span>{sub.title || sub.problemId}</span>
                        <ExternalLink className="w-3 h-3 text-parchment-500" />
                      </a>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-parchment-400 font-mono">
                        <span className="text-amber-300 uppercase font-semibold">{sub.contestId}</span>
                        <span>·</span>
                        <span>{sub.language ? sub.language.split(' ')[0] : 'Code'}</span>
                        {sub.executionTime !== null && sub.executionTime !== undefined && (
                          <>
                            <span>·</span>
                            <span>{sub.executionTime} ms</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 ml-auto font-mono">
                    {sub.difficulty !== null && sub.difficulty !== undefined ? (
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-semibold"
                        style={{
                          backgroundColor: `${sub.tierColor}16`,
                          color: sub.tierColor,
                          border: `1px solid ${sub.tierColor}3c`
                        }}
                      >
                        {sub.tierName} {sub.difficulty}
                      </span>
                    ) : (
                      <span className="text-parchment-500 text-[11px]">Unrated</span>
                    )}

                    <div className="flex items-center gap-1 text-parchment-400 text-[11px]">
                      <Clock className="w-3 h-3 text-parchment-500" />
                      <span>{sub.time}</span>
                    </div>

                    <a
                      href={sub.submissionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 bg-hearth-850 hover:bg-amber-400 hover:text-hearth-950 border border-parchment-100/[0.08] hover:border-amber-400 text-parchment-200 rounded-md text-[11px] font-semibold transition-all"
                    >
                      Code
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-7 text-center text-parchment-500 text-xs font-mono">
            No submissions recorded on this date.
          </div>
        )}
      </div>
    </section>
  );
}
