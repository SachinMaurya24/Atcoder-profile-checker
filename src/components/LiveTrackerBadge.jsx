import React, { useState, useEffect, useRef } from 'react';
import { Users, Activity, Eye, ChevronDown } from 'lucide-react';

function getOrCreateVisitorId() {
  if (typeof window === 'undefined') return 'anon';
  try {
    let id = localStorage.getItem('atcoder_viz_uid');
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem('atcoder_viz_uid', id);
    }
    return id;
  } catch {
    return 'anon_' + Math.random().toString(36).slice(2);
  }
}

function checkIsNewSession() {
  if (typeof window === 'undefined') return false;
  try {
    const hasSeen = sessionStorage.getItem('atcoder_session_started');
    if (!hasSeen) {
      sessionStorage.setItem('atcoder_session_started', 'true');
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export default function LiveTrackerBadge({ variant = 'navbar' }) {
  const [stats, setStats] = useState({
    activeUsers: 1,
    uniqueVisitors: 1,
    totalPageViews: 1,
    loading: true
  });
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const sendPing = async (isNew = false) => {
    const visitorId = getOrCreateVisitorId();
    try {
      const res = await fetch('/api/tracker/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId, isNew })
      });
      if (res.ok) {
        const data = await res.json();
        setStats({
          activeUsers: Math.max(1, data.activeUsers || 1),
          uniqueVisitors: Math.max(1, data.uniqueVisitors || 1),
          totalPageViews: Math.max(1, data.totalPageViews || 1),
          loading: false
        });
      }
    } catch (err) {
      console.debug('[Tracker] Ping error:', err);
    }
  };

  useEffect(() => {
    const isNew = checkIsNewSession();
    sendPing(isNew);

    const interval = setInterval(() => {
      sendPing(false);
    }, 25000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        sendPing(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleUnload = () => {
      const visitorId = getOrCreateVisitorId();
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        const blob = new Blob([JSON.stringify({ visitorId })], { type: 'application/json' });
        navigator.sendBeacon('/api/tracker/leave', blob);
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('pagehide', handleUnload);

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('pagehide', handleUnload);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (variant === 'footer') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs text-parchment-300 font-mono">
        <div className="flex items-center gap-1.5 cozy-inset px-3 py-1 rounded-full">
          <span className="relative flex h-2 w-2">
            <span className="relative inline-flex rounded-full h-2 w-2 bg-moss-400 shadow-[0_0_6px_rgba(127,169,122,0.8)]" />
          </span>
          <span className="text-parchment-50 font-semibold tabular-nums">{stats.activeUsers}</span>
          <span className="text-parchment-400">active now</span>
        </div>

        <div className="flex items-center gap-1.5 cozy-inset px-3 py-1 rounded-full">
          <Users className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-parchment-50 font-semibold tabular-nums">{stats.uniqueVisitors.toLocaleString()}</span>
          <span className="text-parchment-400">unique visitors</span>
        </div>

        <div className="flex items-center gap-1.5 cozy-inset px-3 py-1 rounded-full">
          <Eye className="w-3.5 h-3.5 text-parchment-300" />
          <span className="text-parchment-50 font-semibold tabular-nums">{stats.totalPageViews.toLocaleString()}</span>
          <span className="text-parchment-400">views</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setShowDropdown((prev) => !prev)}
        className="flex items-center gap-2 px-2.5 py-1.5 bg-hearth-900/90 hover:bg-hearth-800 border border-parchment-100/[0.08] hover:border-amber-400/30 rounded-xl text-xs transition-all cursor-pointer"
        title="Live Traffic Analytics (Click for details)"
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="relative inline-flex rounded-full h-2 w-2 bg-moss-400 shadow-[0_0_6px_rgba(127,169,122,0.8)]" />
        </span>

        <span className="font-mono font-semibold text-moss-300 flex items-center gap-1 tabular-nums">
          {stats.activeUsers}
          <span className="hidden md:inline font-normal text-parchment-400">online</span>
        </span>

        <span className="text-parchment-500 hidden sm:inline">·</span>

        <div className="flex items-center gap-1 text-parchment-200">
          <Users className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="font-mono font-bold text-parchment-50 tabular-nums">
            {stats.uniqueVisitors.toLocaleString()}
          </span>
          <span className="hidden lg:inline text-[11px] text-parchment-400">unique</span>
        </div>

        <ChevronDown
          className={`w-3 h-3 text-parchment-400 transition-transform duration-200 hidden sm:block ${
            showDropdown ? 'rotate-180' : ''
          }`}
        />
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-72 cozy-card rounded-2xl p-4 z-50">
          <div className="flex items-center justify-between border-b border-parchment-100/[0.07] pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-parchment-50 uppercase tracking-wider">
                Audience Traffic
              </span>
            </div>
            <span className="text-[10px] bg-moss-400/12 text-moss-300 font-mono px-2 py-0.5 rounded-full border border-moss-400/25 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-moss-400" />
              Live
            </span>
          </div>

          <div className="space-y-2">
            <div className="cozy-inset p-2.5 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[11px] text-parchment-200 font-medium">Currently Active</p>
                <p className="text-[10px] text-parchment-400">Browsing in the last 60s</p>
              </div>
              <div className="text-right">
                <span className="text-base font-bold font-mono tabular-nums text-moss-300">
                  {stats.activeUsers}
                </span>
                <span className="text-[10px] text-parchment-400 ml-1">users</span>
              </div>
            </div>

            <div className="cozy-inset p-2.5 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[11px] text-parchment-200 font-medium">Unique People</p>
                <p className="text-[10px] text-parchment-400">Distinct devices / visitors</p>
              </div>
              <div className="text-right">
                <span className="text-base font-bold font-mono tabular-nums text-amber-300">
                  {stats.uniqueVisitors.toLocaleString()}
                </span>
                <span className="text-[10px] text-parchment-400 ml-1">people</span>
              </div>
            </div>

            <div className="cozy-inset p-2.5 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[11px] text-parchment-200 font-medium">Total Sessions</p>
                <p className="text-[10px] text-parchment-400">Overall page visits recorded</p>
              </div>
              <div className="text-right">
                <span className="text-base font-bold font-mono tabular-nums text-parchment-50">
                  {stats.totalPageViews.toLocaleString()}
                </span>
                <span className="text-[10px] text-parchment-400 ml-1">views</span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-parchment-100/[0.07] flex items-center justify-between text-[10px] text-parchment-400">
            <span>Updates every 25s</span>
            <button
              onClick={() => sendPing(false)}
              className="text-amber-300 hover:text-amber-400 hover:underline cursor-pointer font-semibold"
            >
              Sync now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
