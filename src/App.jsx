import React, { useState, useEffect } from 'react';
import { Search, Loader2, AlertCircle, Compass, RefreshCw, Star } from 'lucide-react';
import ProfileBanner from './components/ProfileBanner';
import RatingChart from './components/RatingChart';
import ContestCard from './components/ContestCard';
import DifficultyBreakdown from './components/DifficultyBreakdown';
import ContestSourceAccuracy from './components/ContestSourceAccuracy';
import ActivityStreak from './components/ActivityStreak';
import RecentSolvedTable from './components/RecentSolvedTable';
import LiveTrackerBadge from './components/LiveTrackerBadge';
import {
  getDefaultHandle,
  getSavedDefaultHandle,
  saveDefaultHandle,
  resetDefaultHandle,
  DEFAULT_HANDLE
} from './config';

export default function App() {
  const [defaultHandle, setDefaultHandleState] = useState(() => getSavedDefaultHandle());
  const [usernameInput, setUsernameInput] = useState('');
  const [currentUser, setCurrentUser] = useState(() => getDefaultHandle());
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUserData = async (handle) => {
    if (!handle || !handle.trim()) return;
    const cleanHandle = handle.trim();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/user/${encodeURIComponent(cleanHandle)}/full-data`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Failed to fetch data for user "${cleanHandle}"`);
      }
      const data = await res.json();
      setUserData(data);
      setCurrentUser(cleanHandle);

      if (typeof window !== 'undefined' && window.history?.replaceState) {
        const url = new URL(window.location.href);
        url.searchParams.set('user', cleanHandle);
        window.history.replaceState(null, '', url.toString());
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
      setUserData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialHandle = getDefaultHandle();
    fetchUserData(initialHandle);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (usernameInput.trim()) {
      fetchUserData(usernameInput.trim());
      setUsernameInput('');
    }
  };

  const handleToggleDefault = (handleToToggle = currentUser) => {
    if (defaultHandle.toLowerCase() === handleToToggle.toLowerCase()) {
      resetDefaultHandle();
      setDefaultHandleState(DEFAULT_HANDLE);
    } else {
      saveDefaultHandle(handleToToggle);
      setDefaultHandleState(handleToToggle);
    }
  };

  const isCurrentUserDefault =
    currentUser.toLowerCase() === defaultHandle.toLowerCase();

  return (
    <div className="min-h-screen text-parchment-100 flex flex-col selection:bg-amber-400/25 selection:text-parchment-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-hearth-950/82 backdrop-blur-xl border-b border-parchment-100/[0.07] shadow-[0_8px_28px_-12px_rgba(0,0,0,0.75)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-amber-400/20 to-amber-500/8 border border-amber-400/30 shadow-[inset_0_1px_0_rgba(250,246,240,0.12)] flex items-center justify-center">
              <Compass className="w-4.5 h-4.5 text-amber-300" />
            </div>
            <div>
              <span className="font-bold text-[15px] tracking-tight text-parchment-50 flex items-baseline gap-1.5">
                AtCoder
                <span className="font-editorial italic font-medium text-lg text-amber-300 leading-none">
                  Visualizer
                </span>
              </span>
              <span className="block text-[10px] text-parchment-400 font-mono tracking-wide -mt-0.5">
                Analytics &amp; Problem Study
              </span>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <div className="relative group">
              <input
                type="text"
                placeholder={`Look up handle (default: ${defaultHandle})...`}
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="w-full cozy-inset rounded-xl py-2 pl-10 pr-24 text-xs text-parchment-50 placeholder-parchment-400 focus:outline-none focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/15 transition-all"
              />
              <Search className="w-3.5 h-3.5 text-parchment-400 group-focus-within:text-amber-300 transition-colors absolute left-3.5 top-2.5" />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-1.5 top-1.5 px-3 py-1 bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-hearth-950 text-[11px] font-bold rounded-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Search'}
              </button>
            </div>
          </form>

          {/* Quick Actions & Default Shortcut */}
          <div className="flex items-center gap-2">
            <LiveTrackerBadge variant="navbar" />

            <button
              type="button"
              onClick={() => {
                if (!isCurrentUserDefault) {
                  fetchUserData(defaultHandle);
                }
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                isCurrentUserDefault
                  ? 'bg-brass-400/12 border-brass-400/35 text-brass-300 shadow-[inset_0_1px_0_rgba(235,212,148,0.12)]'
                  : 'bg-hearth-900/90 border-parchment-100/[0.08] text-parchment-300 hover:text-parchment-100 hover:border-amber-400/30'
              }`}
              title={`Default ID: "${defaultHandle}". Click to load your default profile.`}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  isCurrentUserDefault
                    ? 'fill-brass-400 text-brass-400'
                    : 'text-parchment-400'
                }`}
              />
              <span className="hidden sm:inline text-parchment-400">Default:</span>
              <span className="font-semibold text-parchment-100">{defaultHandle}</span>
            </button>

            <button
              onClick={() => fetchUserData(currentUser)}
              className="p-2 rounded-xl bg-hearth-900/90 hover:bg-hearth-800 border border-parchment-100/[0.08] hover:border-amber-400/30 text-parchment-300 hover:text-parchment-50 transition-all cursor-pointer"
              title="Refresh profile"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
        {loading && (
          <div className="py-28 flex flex-col items-center justify-center gap-5">
            <div className="relative">
              <div className="w-14 h-14 rounded-full border-2 border-hearth-700 border-t-amber-400 animate-spin"></div>
              <Compass className="w-5 h-5 text-amber-300 absolute inset-0 m-auto" />
            </div>
            <div className="text-center space-y-1">
              <p className="font-editorial italic text-lg text-parchment-200">
                Preparing study dossier for <span className="text-amber-300 not-italic font-mono text-base">{currentUser}</span>
              </p>
              <p className="text-xs text-parchment-400 font-mono">
                Fetching AtCoder contest history &amp; Kenkoooo problem analytics…
              </p>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="cozy-card rounded-2xl p-6 border-cinnabar-500/35 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-cinnabar-900/70 border border-cinnabar-500/35 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 text-cinnabar-300" />
            </div>
            <div>
              <h3 className="font-bold text-base text-parchment-50 mb-1">User Lookup Error</h3>
              <p className="text-xs text-cinnabar-300/90 leading-relaxed">{error}</p>
              <button
                onClick={() => fetchUserData(defaultHandle)}
                className="mt-4 px-3.5 py-1.5 bg-hearth-800 hover:bg-hearth-700 border border-parchment-100/12 rounded-lg text-xs font-semibold text-parchment-100 transition-colors cursor-pointer"
              >
                Return to Default Profile ({defaultHandle})
              </button>
            </div>
          </div>
        )}

        {userData && !loading && (
          <>
            {/* 1. Profile Banner */}
            <ProfileBanner
              user={userData.user}
              isDefault={isCurrentUserDefault}
              onToggleDefault={() => handleToggleDefault(currentUser)}
            />

            {/* 2. Contest Participation Card */}
            <ContestCard contestStats={userData.contestStats} />

            {/* 3. Rating History Chart */}
            <RatingChart
              history={userData.contestStats.history}
              currentRating={userData.user.currentRating}
              maxRating={userData.user.maxRating}
            />

            {/* 4. Problem Difficulty Distribution */}
            <DifficultyBreakdown problemStats={userData.problemStats} />

            {/* 5. Contest Source Breakdown & Accuracy */}
            <ContestSourceAccuracy problemStats={userData.problemStats} />

            {/* 6. Activity Streak, Interactive Heatmap & Day Submissions Inspector */}
            <ActivityStreak streak={userData.streak} />

            {/* 7. Recently Solved Problems List */}
            <RecentSolvedTable recentSolved={userData.problemStats.recentSolved} />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-10 pb-8 pt-6 text-center text-xs text-parchment-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="cozy-divider mb-6"></div>
          <div className="mb-4">
            <LiveTrackerBadge variant="footer" />
          </div>
          <p className="text-parchment-300/90">
            Data provided by{' '}
            <a
              href="https://atcoder.jp"
              target="_blank"
              rel="noreferrer"
              className="text-parchment-100 hover:text-amber-300 underline decoration-parchment-500/60 underline-offset-4 transition-colors"
            >
              AtCoder Official
            </a>{' '}
            &amp;{' '}
            <a
              href="https://kenkoooo.com/atcoder"
              target="_blank"
              rel="noreferrer"
              className="text-parchment-100 hover:text-amber-300 underline decoration-parchment-500/60 underline-offset-4 transition-colors"
            >
              Kenkoooo AtCoder Problems API
            </a>
            .
          </p>
          <p className="mt-1.5 text-[11px] text-parchment-500 font-mono">
            Crafted with React, Tailwind CSS &amp; Chart.js
          </p>
        </div>
      </footer>
    </div>
  );
}
