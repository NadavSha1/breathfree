import { differenceInDays, startOfDay, format, eachDayOfInterval, isSameDay } from "date-fns";

// Centralized calculation functions to ensure consistency across awards and stats
export const calculateUnifiedStats = (entries, userData, journeyStart, goalHistory = [], allCravingAnalysis = []) => {
  const now = new Date();
  const journeyStartDate = journeyStart ? new Date(journeyStart) : now;
  
  // Filter entries to only include those from onboarding date onwards
  const validEntries = entries.filter(e => {
    const entryDate = new Date(e.timestamp);
    return entryDate >= journeyStartDate && entryDate <= now;
  });
  
  // Calculate total days since onboarding (including today)
  const daysSinceOnboarding = Math.max(1, differenceInDays(now, journeyStartDate) + 1);
  
  // Get user's baseline smoking data, with graceful fallbacks for missing data
  const baselineCigarettesPerDay = userData.cigarettes_per_day_before || 0;
  const costPerPack = userData.cost_per_pack || 0;
  const cigarettesPerPack = userData.cigarettes_per_pack || 20;
  
  // DATA ACCURACY: Recalculate `cigarettesAvoided` using goal history for better precision.
  const actualCigarettes = validEntries.length;
  let expectedCigarettes = 0;

  if (goalHistory.length > 0) {
    const daysInJourney = eachDayOfInterval({ start: journeyStartDate, end: now });
    const sortedGoals = [...goalHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Newest first

    for (const day of daysInJourney) {
      let applicableLimit = baselineCigarettesPerDay;
      // Find the most recent goal applicable to this day
      const goalForDay = sortedGoals.find(g => startOfDay(new Date(g.date)).getTime() <= startOfDay(day).getTime());
      if (goalForDay) {
        applicableLimit = goalForDay.limit;
      }
      expectedCigarettes += applicableLimit;
    }
  } else {
    // Fallback to original calculation if no goal history exists
    expectedCigarettes = baselineCigarettesPerDay * daysSinceOnboarding;
  }

  const cigarettesAvoidedFromReduction = Math.max(0, expectedCigarettes - actualCigarettes);
  const cravingVictories = allCravingAnalysis.filter(c => !c.did_smoke).length;
  const cigarettesAvoided = cigarettesAvoidedFromReduction + cravingVictories;
  
  // Calculate money saved
  const pricePerCigarette = cigarettesPerPack > 0 ? costPerPack / cigarettesPerPack : 0;
  const moneySaved = cigarettesAvoided * pricePerCigarette;
  
  // Calculate life regained (5 minutes per cigarette avoided)
  const lifeRegainedMinutes = cigarettesAvoided * 5;
  
  // Calculate current daily average
  const currentDailyAvg = daysSinceOnboarding > 0 ? actualCigarettes / daysSinceOnboarding : 0;
  
  // Calculate reduction percentage
  const reductionPercentage = baselineCigarettesPerDay > 0 
    ? Math.max(0, ((baselineCigarettesPerDay - currentDailyAvg) / baselineCigarettesPerDay) * 100)
    : 0;
  
  // Calculate smoke-free streak using unified logic
  const { currentStreak, bestStreak } = calculateSmokeStreaks(validEntries, journeyStartDate);
  
  // Calculate logging streak (consecutive days with logs)
  const loggingStreakDays = calculateLoggingStreak(validEntries);
  
  return {
    daysSinceOnboarding,
    cigarettesAvoided,
    moneySaved,
    lifeRegainedMinutes,
    currentDailyAvg,
    reductionPercentage,
    currentStreak,
    bestStreak,
    loggingStreakDays,
    totalLogs: validEntries.length,
    baselineCigarettesPerDay,
    validEntries // Return filtered entries for other calculations
  };
};

// Calculate logging streak (consecutive days with entries)
export const calculateLoggingStreak = (entries) => {
  if (entries.length === 0) return 0;
  
  // Get unique dates with logs
  const logDates = [...new Set(entries.map(entry => 
    format(new Date(entry.timestamp), 'yyyy-MM-dd')
  ))].sort().reverse(); // Most recent first
  
  if (logDates.length === 0) return 0;
  
  let streak = 1; // Start with 1 for the most recent day
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(new Date(Date.now() - 24 * 60 * 60 * 1000), 'yyyy-MM-dd');
  
  // If no log today or yesterday, streak is 0
  if (logDates[0] !== today && logDates[0] !== yesterday) {
    return 0;
  }
  
  // Check consecutive days backwards from the most recent log
  for (let i = 1; i < logDates.length; i++) {
    const currentDate = new Date(logDates[i - 1]);
    const nextDate = new Date(logDates[i]);
    const daysDiff = differenceInDays(currentDate, nextDate);
    
    if (daysDiff === 1) {
      streak++;
    } else {
      break; // Gap found, stop counting
    }
  }
  
  return streak;
};

// UNIFIED smoke streak calculation - consolidates logic from streakCalculations.jsx
export const calculateSmokeStreaks = (entries, journeyStart) => {
  const now = new Date();
  const journeyStartDate = journeyStart ? new Date(journeyStart) : now;
  
  // Filter entries to only include those from onboarding onwards
  const validEntries = entries.filter(e => {
    const entryDate = new Date(e.timestamp);
    return entryDate >= journeyStartDate && entryDate <= now;
  });
  
  if (validEntries.length === 0) {
    // No cigarettes logged yet - streak is time since journey start
    const timeSinceStart = now.getTime() - journeyStartDate.getTime();
    return { 
      currentStreak: timeSinceStart,
      bestStreak: timeSinceStart
    };
  }

  // Sort entries by timestamp (newest first)
  const sortedEntries = [...validEntries].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  // Current streak: time since last cigarette
  const lastCigaretteTime = new Date(sortedEntries[0].timestamp);
  const currentStreak = now.getTime() - lastCigaretteTime.getTime();
  
  // Calculate best streak by finding longest gap between consecutive cigarettes
  let bestStreak = currentStreak; // Current streak is a candidate for the best streak
  
  // Check gap from journey start to first cigarette
  if (sortedEntries.length > 0) {
    const firstCigaretteTime = new Date(sortedEntries[sortedEntries.length - 1].timestamp);
    const initialGap = firstCigaretteTime.getTime() - journeyStartDate.getTime();
    if (initialGap > bestStreak) {
      bestStreak = initialGap;
    }
  }
  
  // Check gaps between consecutive cigarettes
  for (let i = sortedEntries.length - 1; i > 0; i--) {
    const currentTime = new Date(sortedEntries[i].timestamp);
    const nextTime = new Date(sortedEntries[i - 1].timestamp);
    const gap = nextTime.getTime() - currentTime.getTime();
    if (gap > bestStreak) {
      bestStreak = gap;
    }
  }
  
  return { currentStreak, bestStreak };
};

// Format time duration consistently - for static display
export const formatStreakTime = (milliseconds) => {
  if (milliseconds < 0) return "N/A";

  const totalSeconds = Math.floor(milliseconds / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  // Format consistently with StreakTimer
  if (days > 0) {
    if (hours > 0) {
      return `${days} day${days !== 1 ? 's' : ''}, ${hours} hr${hours !== 1 ? 's' : ''}`;
    }
    return `${days} day${days !== 1 ? 's' : ''}`;
  }
  
  if (hours > 0) {
    if (minutes > 0) {
      return `${hours} hr${hours !== 1 ? 's' : ''}, ${minutes} min${minutes !== 1 ? 's' : ''}`;
    }
    return `${hours} hr${hours !== 1 ? 's' : ''}`;
  }
  
  if (minutes > 0) {
    return `${minutes} min${minutes !== 1 ? 's' : ''}`;
  }
  
  return `${totalSeconds} sec${totalSeconds !== 1 ? 's' : ''}`;
};

// Centralized formatting functions
export const formatLifeGained = (minutes) => {
  const roundedMinutes = Math.round(minutes);
  if (roundedMinutes < 60) return `${roundedMinutes} min`;
  if (roundedMinutes < 1440) return `${(roundedMinutes / 60).toFixed(1)} hrs`;
  return `${(roundedMinutes / 1440).toFixed(1)} days`;
};

export const formatMoney = (amount) => {
  if (amount < 1) return `$${amount.toFixed(2)}`;
  if (amount < 1000) return `$${amount.toFixed(0)}`;
  return `$${(amount / 1000).toFixed(1)}k`;
};

export const formatCigarettes = (count) => {
  if (count < 1000) return count.toString();
  return `${(count / 1000).toFixed(1)}k`;
};