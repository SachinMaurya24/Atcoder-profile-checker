import React, { useState, useMemo, useEffect } from 'react';
import { Flame, Calendar, ExternalLink, CheckCircle2, XCircle, Clock, Info } from 'lucide-react';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatUtcDate(date) {
  return date.toISOString().split('T')[0];
}

function formatDisplayDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  return utcDate.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

export default function ActivityStreak({ streak }) {
  const {
    currentStreak = 0,
    maxStreak = 0,
    availableYears: serverYears,
    activityByDate = {},
    dailySubmissions = {}
  } = streak || {};

  // Build list of all years from first activity year up to current year
  const availableYears = useMemo(() => {
    if (Array.isArray(serverYears) && serverYears.length > 0) {
      return serverYears;
    }
    const currentYear = new Date().getUTCFullYear();
    let minYear = currentYear;
    for (const dateStr of Object.keys(activityByDate)) {
      const y = parseInt(dateStr.slice(0, 4), 10);
      if (!Number.isNaN(y) && y < minYear) {
        minYear = y;
      }
    }
    const years = [];
    for (let y = currentYear; y >= minYear; y--) {
      years.push(y);
    }
    return years;
  }, [serverYears, activityByDate]);

  const [selectedView, setSelectedView] = useState('last-12m');
  const [activeDay, setActiveDay] = useState(null);

  // Reset view & selected day when switching to a different user profile
  useEffect(() => {
    setSelectedView('last-12m');
    setActiveDay(null);
  }, [streak]);

  const todayStr = useMemo(() => formatUtcDate(new Date()), []);

  // Build aligned Sunday-to-Saturday week columns & month labels for the selected range
  const { weeks, flatDays, monthLabels, periodStats } = useMemo(() => {
    const now = new Date();
    const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

    let startDate;
    let endDate;

    if (selectedView === 'last-12m') {
      endDate = todayUtc;
      startDate = new Date(todayUtc);
      startDate.setUTCDate(startDate.getUTCDate() - 364);
    } else {
      const yearNum = Number(selectedView);
      startDate = new Date(Date.UTC(yearNum, 0, 1));
      endDate = new Date(Date.UTC(yearNum, 11, 31));
    }

    const daysList = [];
    const cursor = new Date(startDate);
    let totalSubs = 0;
    let activeDaysCount = 0;
    let periodMaxStreak = 0;
    let runningStreak = 0;

    while (cursor <= endDate) {
      const dateStr = formatUtcDate(cursor);
      const isFuture = dateStr > todayStr;
      const count = isFuture ? 0 : (activityByDate[dateStr] || 0);

      if (!isFuture) {
        totalSubs += count;
        if (count > 0) {
          activeDaysCount++;
          runningStreak++;
          if (runningStreak > periodMaxStreak) periodMaxStreak = runningStreak;
        } else {
          runningStreak = 0;
        }
      }

      daysList.push({
        date: dateStr,
        count,
        isFuture,
        month: cursor.getUTCMonth(),
        dayOfWeek: cursor.getUTCDay(),
        formattedDate: formatDisplayDate(dateStr)
      });

      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    // Pad leading empty slots so row 0 is always Sunday
    const padded = [];
    const leadingNulls = startDate.getUTCDay();
    for (let i = 0; i < leadingNulls; i++) {
      padded.push(null);
    }
    for (const d of daysList) {
      padded.push(d);
    }
    while (padded.length % 7 !== 0) {
      padded.push(null);
    }

    const weekCols = [];
    for (let i = 0; i < padded.length; i += 7) {
      weekCols.push(padded.slice(i, i + 7));
    }

    // Compute month header labels positioned on the first column where each month appears
    const labels = [];
    let lastLabeledMonth = -1;
    let lastLabelCol = -10;

    weekCols.forEach((col, colIdx) => {
      const firstDay = col.find(d => d !== null);
      if (!firstDay) return;

      // Prefer the day in the column that is the 1st of a month, otherwise first valid day
      const firstOfMonth = col.find(d => d !== null && d.date.endsWith('-01'));
      const refDay = firstOfMonth || firstDay;

      if (refDay.month !== lastLabeledMonth) {
        // Avoid overlapping adjacent month labels at the very start
        if (colIdx - lastLabelCol >= 2 || labels.length === 0) {
          labels.push({ colIdx, label: MONTH_NAMES[refDay.month] });
          lastLabeledMonth = refDay.month;
          lastLabelCol = colIdx;
        } else {
          // Replace the crowded initial label if the new month starts immediately after
          labels[labels.length - 1] = { colIdx, label: MONTH_NAMES[refDay.month] };
          lastLabeledMonth = refDay.month;
          lastLabelCol = colIdx;
        }
      }
    });

    return {
      weeks: weekCols,
      flatDays: daysList,
      monthLabels: labels,
      periodStats: {
        totalSubs,
        activeDaysCount,
        periodMaxStreak
      }
    };
  }, [selectedView, activityByDate, todayStr]);

  const latestActiveDay = useMemo(() => {
    for (let i = flatDays.length - 1; i >= 0; i--) {
      if (!flatDays[i].isFuture && flatDays[i].count > 0) {
        return flatDays[i];
      }
    }
    // Fallback to latest non-future day in the selected range
    for (let i = flatDays.length - 1; i >= 0; i--) {
      if (!flatDays[i].isFuture) {
        return flatDays[i];
      }
    }
    return flatDays[flatDays.length - 1] || null;
  }, [flatDays]);

  const handleSelectView = (view) => {
    setSelectedView(view);
    setActiveDay(null);
  };

  const displayedDay = activeDay || latestActiveDay;
  const submissionsForDay = (displayedDay && dailySubmissions[displayedDay.date]) || [];

  const getHeatmapColor = (day, isSelected) => {
    if (day.isFuture) {
      return 'bg-hearth-900/40 border-parchment-100/[0.03] opacity-40 cursor-default';
    }
    const { count } = day;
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

  const periodLabel = selectedView === 'last-12m' ? 'in the last 12 months' : `in ${selectedView}`;

  return (
    <section className="cozy-card rounded-2xl p-6 w-full">
      {/* Top Header: Title & Overall Streaks */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4.5 h-4.5 text-moss-400" />
            <h3 className="text-base font-bold text-parchment-50 tracking-tight">
              Consistency &amp; Activity Heatmap
            </h3>
          </div>
          <p className="text-xs text-parchment-400 mt-0.5">
            Browse every year since the account started and hover or click any day to inspect submissions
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

      {/* Year Selector & Period Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-1 cozy-inset p-1 rounded-xl text-[11px] font-mono">
          <button
            type="button"
            onClick={() => handleSelectView('last-12m')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              selectedView === 'last-12m'
                ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-hearth-950 font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]'
                : 'text-parchment-400 hover:text-parchment-100'
            }`}
          >
            Last 12M
          </button>
          {availableYears.map(year => {
            const isSelected = String(selectedView) === String(year);
            return (
              <button
                key={year}
                type="button"
                onClick={() => handleSelectView(String(year))}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-hearth-950 font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]'
                    : 'text-parchment-400 hover:text-parchment-100'
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-parchment-300">
          <span>
            <strong className="text-parchment-50">{periodStats.totalSubs}</strong>{' '}
            {periodStats.totalSubs === 1 ? 'submission' : 'submissions'} {periodLabel}
          </span>
          <span className="text-parchment-600">·</span>
          <span>
            <strong className="text-moss-300">{periodStats.activeDaysCount}</strong> active{' '}
            {periodStats.activeDaysCount === 1 ? 'day' : 'days'}
          </span>
          {selectedView !== 'last-12m' && (
            <>
              <span className="text-parchment-600">·</span>
              <span>
                <strong className="text-amber-300">{periodStats.periodMaxStreak}d</strong> best streak
              </span>
            </>
          )}
        </div>
      </div>

      {/* Heatmap Grid Tray */}
      <div className="cozy-inset rounded-xl p-4 sm:p-5 mb-5">
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex flex-col gap-1.5 w-max">
            {/* Month Labels Row */}
            <div className="flex items-center pl-8">
              <div className="relative h-4" style={{ width: `${weeks.length * 18 - 4}px` }}>
                {monthLabels.map(({ colIdx, label }) => (
                  <span
                    key={`${colIdx}-${label}`}
                    className="absolute top-0 text-[10px] font-mono text-parchment-400 select-none"
                    style={{ left: `${colIdx * 18}px` }}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Weekday Labels + Grid Columns */}
            <div className="flex items-start gap-2">
              <div className="grid grid-rows-7 gap-1 text-[10px] font-mono text-parchment-500 select-none w-6 shrink-0">
                <span className="h-3.5 leading-[14px]" />
                <span className="h-3.5 leading-[14px]">Mon</span>
                <span className="h-3.5 leading-[14px]" />
                <span className="h-3.5 leading-[14px]">Wed</span>
                <span className="h-3.5 leading-[14px]" />
                <span className="h-3.5 leading-[14px]">Fri</span>
                <span className="h-3.5 leading-[14px]" />
              </div>

              <div className="flex gap-1">
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="grid grid-rows-7 gap-1">
                    {week.map((day, dIdx) => {
                      if (!day) {
                        return <div key={`empty-${wIdx}-${dIdx}`} className="w-3.5 h-3.5" />;
                      }
                      const isSelected = !day.isFuture && displayedDay && displayedDay.date === day.date;
                      return (
                        <div
                          key={day.date}
                          onMouseEnter={() => {
                            if (!day.isFuture) setActiveDay(day);
                          }}
                          onClick={() => {
                            if (!day.isFuture) setActiveDay(day);
                          }}
                          title={
                            day.isFuture
                              ? day.formattedDate
                              : `${day.formattedDate}: ${day.count} submission(s)`
                          }
                          className={`w-3.5 h-3.5 rounded-[3px] border transition-all ${
                            day.isFuture ? '' : 'cursor-pointer'
                          } ${getHeatmapColor(day, isSelected)}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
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
