// In-memory cache for problem metadata
let problemModels = null;
let problemDetails = null;
let lastCacheFetch = 0;
const CACHE_TTL = 1000 * 60 * 60 * 24; // 24 hours

export async function ensureMetadata() {
  const now = Date.now();
  if (problemModels && problemDetails && (now - lastCacheFetch < CACHE_TTL)) {
    return;
  }
  try {
    const [modelsRes, problemsRes] = await Promise.all([
      fetch('https://kenkoooo.com/atcoder/resources/problem-models.json', {
        headers: { 'User-Agent': 'atcoder-profile-checker' }
      }),
      fetch('https://kenkoooo.com/atcoder/resources/problems.json', {
        headers: { 'User-Agent': 'atcoder-profile-checker' }
      })
    ]);

    if (modelsRes.ok && problemsRes.ok) {
      problemModels = await modelsRes.json();
      const problemsArray = await problemsRes.json();
      problemDetails = {};
      for (const p of problemsArray) {
        problemDetails[p.id] = p;
      }
      lastCacheFetch = now;
    }
  } catch (err) {
    console.error('Failed to prefetch problem metadata:', err);
  }
}

// Helper to determine rating tier
export function getRatingTier(rating) {
  if (rating === null || rating === undefined || rating < 0) {
    return { name: 'Unrated', color: '#9e958b', bg: '#f0e7dc', darkBg: '#362f28', rank: 'Unrated', kyu: '-' };
  }
  if (rating < 400) {
    return { name: 'Gray', color: '#9e958b', bg: '#f0e7dc', darkBg: '#362f28', rank: 'Newbie', kyu: '8-Kyu' };
  }
  if (rating < 800) {
    return { name: 'Brown', color: '#b8825a', bg: '#f5e8dc', darkBg: '#463223', rank: 'Pupil', kyu: '7-Kyu' };
  }
  if (rating < 1200) {
    return { name: 'Green', color: '#7fb382', bg: '#e4efe5', darkBg: '#233524', rank: 'Specialist', kyu: '6-Kyu' };
  }
  if (rating < 1600) {
    return { name: 'Cyan', color: '#65aba6', bg: '#e2eff0', darkBg: '#1e3534', rank: 'Expert', kyu: '5-Kyu' };
  }
  if (rating < 2000) {
    return { name: 'Blue', color: '#749cd0', bg: '#e4ecf5', darkBg: '#223044', rank: 'Candidate Master', kyu: '4-Kyu' };
  }
  if (rating < 2400) {
    return { name: 'Yellow', color: '#e3bf66', bg: '#f8f0dc', darkBg: '#42371d', rank: 'Master', kyu: '3-Kyu' };
  }
  if (rating < 2800) {
    return { name: 'Orange', color: '#e58d52', bg: '#f7e7dc', darkBg: '#462a18', rank: 'Grandmaster', kyu: '2-Kyu' };
  }
  return { name: 'Red', color: '#e06c68', bg: '#f7e2e2', darkBg: '#432020', rank: 'Legendary Grandmaster', kyu: '1-Dan+' };
}

// General difficulty categories: Easy, Medium, Hard, Expert
export function getDifficultyCategory(difficulty) {
  if (difficulty === null || difficulty === undefined) return 'Unknown';
  if (difficulty < 800) return 'Easy';
  if (difficulty < 1600) return 'Medium';
  if (difficulty < 2400) return 'Hard';
  return 'Expert';
}

// Simplify language name
export function cleanLanguage(lang) {
  if (!lang) return 'Other';
  const l = lang.toLowerCase();
  if (l.includes('c++')) return 'C++';
  if (l.includes('python') || l.includes('pypy')) return 'Python';
  if (l.includes('rust')) return 'Rust';
  if (l.includes('java') && !l.includes('script')) return 'Java';
  if (l.includes('go')) return 'Go';
  if (l.includes('c#')) return 'C#';
  if (l.includes('c (')) return 'C';
  if (l.includes('kotlin')) return 'Kotlin';
  if (l.includes('javascript') || l.includes('typescript') || l.includes('node')) return 'JS/TS';
  return lang.split(' ')[0] || 'Other';
}

const MAX_SUBMISSION_PAGES = 30; // Up to 15,000 submissions safely within serverless limits

async function fetchAllSubmissions(username) {
  const allSubmissions = [];
  const seenIds = new Set();
  let fromSecond = 0;

  for (let page = 0; page < MAX_SUBMISSION_PAGES; page++) {
    const res = await fetch(
      `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${encodeURIComponent(username)}&from_second=${fromSecond}`,
      { headers: { 'User-Agent': 'atcoder-profile-checker' } }
    );

    if (!res.ok) break;
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;

    let maxEpoch = fromSecond;
    for (const sub of batch) {
      if (!seenIds.has(sub.id)) {
        seenIds.add(sub.id);
        allSubmissions.push(sub);
      }
      if (typeof sub.epoch_second === 'number' && sub.epoch_second > maxEpoch) {
        maxEpoch = sub.epoch_second;
      }
    }

    // Kenkoooo returns at most 500 submissions per request
    if (batch.length < 500) break;
    fromSecond = maxEpoch + 1;
  }

  return allSubmissions;
}

export async function fetchUserData(username) {
  if (!username) {
    const err = new Error('Username required');
    err.status = 400;
    throw err;
  }

  const [_, historyRes, userInfoRes, submissions] = await Promise.all([
    ensureMetadata(),
    fetch(`https://atcoder.jp/users/${encodeURIComponent(username)}/history/json`, {
      headers: { 'User-Agent': 'atcoder-profile-checker' }
    }),
    fetch(`https://kenkoooo.com/atcoder/atcoder-api/v2/user_info?user=${encodeURIComponent(username)}`, {
      headers: { 'User-Agent': 'atcoder-profile-checker' }
    }),
    fetchAllSubmissions(username)
  ]);

  const history = historyRes.ok ? await historyRes.json() : [];
  const userInfo = userInfoRes.ok ? await userInfoRes.json() : null;

  if ((!submissions || submissions.length === 0) && (!history || history.length === 0) && (!userInfo || userInfo.accepted_count === 0)) {
    const err = new Error(`User "${username}" not found or has no activity on AtCoder.`);
    err.status = 404;
    throw err;
  }

  // Process History & Contest Stats
  let currentRating = 0;
  let maxRating = 0;
  let abcCount = 0;
  let arcCount = 0;
  let agcCount = 0;
  let ahcCount = 0;
  let otherContestsCount = 0;
  let bestPerformance = 0;
  let worstPerformance = 999999;
  let bestRank = 999999;
  let maxRatingIncrease = 0;
  let totalPerformances = 0;
  let ratedContestCount = 0;

  const formattedHistory = [];

  if (Array.isArray(history) && history.length > 0) {
    for (const entry of history) {
      if (!entry.IsRated) continue;

      ratedContestCount++;
      const newRate = entry.NewRating || 0;
      const oldRate = entry.OldRating || 0;
      const perf = entry.Performance || 0;
      const rank = entry.Place || 0;

      currentRating = newRate;
      if (newRate > maxRating) maxRating = newRate;
      if (perf > bestPerformance) bestPerformance = perf;
      if (perf > 0 && perf < worstPerformance) worstPerformance = perf;
      if (rank > 0 && rank < bestRank) bestRank = rank;

      const delta = newRate - oldRate;
      if (delta > maxRatingIncrease) maxRatingIncrease = delta;
      totalPerformances += perf;

      const contestName = entry.ContestName || entry.ContestScreenName || '';
      const contestScreen = (entry.ContestScreenName || '').toLowerCase();

      if (contestScreen.startsWith('abc') || contestName.includes('Beginner')) {
        abcCount++;
      } else if (contestScreen.startsWith('arc') || contestName.includes('Regular')) {
        arcCount++;
      } else if (contestScreen.startsWith('agc') || contestName.includes('Grand')) {
        agcCount++;
      } else if (contestScreen.startsWith('ahc') || contestName.includes('Heuristic')) {
        ahcCount++;
      } else {
        otherContestsCount++;
      }

      formattedHistory.push({
        contestName: entry.ContestNameEn || entry.ContestName || entry.ContestScreenName,
        contestScreenName: entry.ContestScreenName,
        date: entry.EndTime ? entry.EndTime.split('T')[0] : '',
        rawTime: entry.EndTime,
        oldRating: oldRate,
        newRating: newRate,
        delta,
        performance: perf,
        place: rank
      });
    }
  }

  if (worstPerformance === 999999) worstPerformance = 0;
  if (bestRank === 999999) bestRank = 0;

  const currentTier = getRatingTier(currentRating);
  const maxTier = getRatingTier(maxRating);

  // Process Submissions & Problem Stats
  const uniqueACProblems = new Map(); // problem_id -> earliest AC submission
  let totalSubmissions = submissions.length;
  let totalACSubmissions = 0;
  let totalWASubmissions = 0;
  let totalOtherSubmissions = 0;

  const languagesCount = {};
  const submissionsByDay = {}; // YYYY-MM-DD -> count
  const dailySubmissions = {}; // YYYY-MM-DD -> array of submissions on that day

  for (const sub of submissions) {
    if (sub.result === 'AC') {
      totalACSubmissions++;
      if (!uniqueACProblems.has(sub.problem_id)) {
        uniqueACProblems.set(sub.problem_id, sub);
      }
    } else if (sub.result === 'WA') {
      totalWASubmissions++;
    } else {
      totalOtherSubmissions++;
    }

    const cleanLang = cleanLanguage(sub.language);
    languagesCount[cleanLang] = (languagesCount[cleanLang] || 0) + 1;

    if (sub.epoch_second) {
      const dateStr = new Date(sub.epoch_second * 1000).toISOString().split('T')[0];
      submissionsByDay[dateStr] = (submissionsByDay[dateStr] || 0) + 1;

      if (!dailySubmissions[dateStr]) {
        dailySubmissions[dateStr] = [];
      }

      const model = problemModels ? problemModels[sub.problem_id] : null;
      const details = problemDetails ? problemDetails[sub.problem_id] : null;
      const difficulty = (model && typeof model.difficulty === 'number') ? model.difficulty : null;
      const tier = getRatingTier(difficulty);

      dailySubmissions[dateStr].push({
        id: sub.id,
        problemId: sub.problem_id,
        contestId: sub.contest_id,
        title: details ? details.title : sub.problem_id,
        result: sub.result,
        language: sub.language,
        point: sub.point,
        executionTime: sub.execution_time,
        epochSecond: sub.epoch_second,
        time: new Date(sub.epoch_second * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        difficulty,
        tierName: tier.name,
        tierColor: tier.color,
        url: `https://atcoder.jp/contests/${sub.contest_id}/tasks/${sub.problem_id}`,
        submissionUrl: `https://atcoder.jp/contests/${sub.contest_id}/submissions/${sub.id}`
      });
    }
  }

  // Difficulty breakdown of Unique AC problems
  const tierCounts = {
    Gray: 0,
    Brown: 0,
    Green: 0,
    Cyan: 0,
    Blue: 0,
    Yellow: 0,
    Orange: 0,
    Red: 0,
    Unrated: 0
  };

  const categoryCounts = {
    Easy: 0,
    Medium: 0,
    Hard: 0,
    Expert: 0,
    Unknown: 0
  };

  const problemIndexCounts = {};
  const contestTypeCounts = {
    ABC: 0,
    ARC: 0,
    AGC: 0,
    Other: 0
  };

  const solvedProblemsList = [];

  for (const [probId, sub] of uniqueACProblems.entries()) {
    const model = problemModels ? problemModels[probId] : null;
    const details = problemDetails ? problemDetails[probId] : null;

    const difficulty = (model && typeof model.difficulty === 'number') ? model.difficulty : null;
    const tier = getRatingTier(difficulty);
    const cat = getDifficultyCategory(difficulty);

    tierCounts[tier.name] = (tierCounts[tier.name] || 0) + 1;
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;

    let index = 'Other';
    if (details && details.problem_index) {
      index = details.problem_index.toUpperCase();
    } else {
      const parts = probId.split('_');
      if (parts.length > 1) {
        index = parts[parts.length - 1].toUpperCase();
      }
    }
    if (index.length > 2) index = 'Other';
    problemIndexCounts[index] = (problemIndexCounts[index] || 0) + 1;

    const contestId = (sub.contest_id || (details ? details.contest_id : '') || '').toLowerCase();
    if (contestId.startsWith('abc')) {
      contestTypeCounts.ABC++;
    } else if (contestId.startsWith('arc')) {
      contestTypeCounts.ARC++;
    } else if (contestId.startsWith('agc')) {
      contestTypeCounts.AGC++;
    } else {
      contestTypeCounts.Other++;
    }

    solvedProblemsList.push({
      id: probId,
      contestId: sub.contest_id,
      title: details ? details.title : probId,
      index,
      difficulty,
      tierName: tier.name,
      tierColor: tier.color,
      category: cat,
      solvedAt: sub.epoch_second ? new Date(sub.epoch_second * 1000).toISOString() : null,
      language: sub.language,
      url: `https://atcoder.jp/contests/${sub.contest_id}/tasks/${probId}`
    });
  }

  solvedProblemsList.sort((a, b) => new Date(b.solvedAt) - new Date(a.solvedAt));

  // Calculate Streaks
  const sortedDates = Object.keys(submissionsByDay).sort();
  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;

  if (sortedDates.length > 0) {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    let prevDate = null;
    for (const d of sortedDates) {
      if (!prevDate) {
        tempStreak = 1;
      } else {
        const diffDays = Math.round((new Date(d) - new Date(prevDate)) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          tempStreak++;
        } else if (diffDays > 1) {
          tempStreak = 1;
        }
      }
      if (tempStreak > maxStreak) maxStreak = tempStreak;
      prevDate = d;
    }

    const lastDate = sortedDates[sortedDates.length - 1];
    if (lastDate === today || lastDate === yesterday) {
      currentStreak = tempStreak;
    } else {
      currentStreak = 0;
    }
  }

  // Determine all years from the user's earliest activity (submission or contest) to current year
  const currentYear = new Date().getUTCFullYear();
  let firstActivityYear = currentYear;

  if (sortedDates.length > 0) {
    const firstSubYear = parseInt(sortedDates[0].slice(0, 4), 10);
    if (!Number.isNaN(firstSubYear) && firstSubYear < firstActivityYear) {
      firstActivityYear = firstSubYear;
    }
  }
  if (Array.isArray(history) && history.length > 0) {
    for (const entry of history) {
      if (entry.EndTime) {
        const histYear = parseInt(entry.EndTime.slice(0, 4), 10);
        if (!Number.isNaN(histYear) && histYear < firstActivityYear) {
          firstActivityYear = histYear;
        }
      }
    }
  }

  const availableYears = [];
  for (let y = currentYear; y >= firstActivityYear; y--) {
    availableYears.push(y);
  }

  const payload = {
    user: {
      id: username,
      currentRating,
      maxRating,
      tier: currentTier,
      maxTier,
      acceptedCount: userInfo?.accepted_count || uniqueACProblems.size,
      acceptedRank: userInfo?.accepted_count_rank || null,
      ratedPointSum: userInfo?.rated_point_sum || null,
      ratedPointSumRank: userInfo?.rated_point_sum_rank || null,
    },
    contestStats: {
      totalContests: ratedContestCount,
      abcCount,
      arcCount,
      agcCount,
      ahcCount,
      otherContestsCount,
      bestPerformance,
      worstPerformance,
      averagePerformance: ratedContestCount > 0 ? Math.round(totalPerformances / ratedContestCount) : 0,
      bestRank,
      maxRatingIncrease,
      history: formattedHistory
    },
    problemStats: {
      totalSubmissions,
      uniqueSolvedCount: uniqueACProblems.size,
      totalACSubmissions,
      totalWASubmissions,
      totalOtherSubmissions,
      tierCounts,
      categoryCounts,
      problemIndexCounts,
      contestTypeCounts,
      languagesCount,
      recentSolved: solvedProblemsList.slice(0, 30)
    },
    streak: {
      currentStreak,
      maxStreak,
      firstActivityYear,
      availableYears,
      activityByDate: submissionsByDay,
      dailySubmissions
    }
  };

  return payload;
}
