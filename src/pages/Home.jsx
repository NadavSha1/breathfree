
import React, { useState, useEffect, useMemo } from "react";
import { SmokingEntry, Achievement, GoalHistory, CravingAnalysis } from "@/api/entities";
import { format, startOfDay, eachDayOfInterval, subDays, isSameDay } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, PenSquare, ArrowRight, RefreshCw, Flame, X, Star } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { calculateUnifiedStats } from "@/components/utils/dataCalculations";
import { useUser } from "../components/context/UserContext";
import TrendChart from "../components/dashboard/TrendChart";
import LogCigaretteForm from "../components/dashboard/LogCigaretteForm";
import StreakTimer from "../components/dashboard/StreakTimer";
import Confetti from "../components/common/Confetti";
import { AWARDS_LIBRARY, getAwardProgress, checkAwardUnlock } from "../components/utils/awardLibrary";
import LiveQuitTimer from "../components/dashboard/LiveQuitTimer";
import { isUserQuitter, calculateQuitStartTime } from "../components/utils/quitLogic";

export default function Home() {
  const { user, loading: userLoading, isOfflineMode } = useUser();
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [logFormState, setLogFormState] = useState({ isOpen: false, mode: 'detailed' });
  const [refreshing, setRefreshing] = useState(false);
  const [isLogging, setIsLogging] = useState(false);
  const [showRelapseMessage, setShowRelapseMessage] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [lastSmokingCraving, setLastSmokingCraving] = useState(null);

  const [allEntries, setAllEntries] = useState([]);
  const [goalHistory, setGoalHistory] = useState([]);
  const [summaryStats, setSummaryStats] = useState({
    todayCount: 0,
    dailyLimit: null,
    lastSmoke: null,
    currentStreak: 0,
    journeyStart: null,
  });

  const isQuitter = useMemo(() => {
    return isUserQuitter(user);
  }, [user]);

  const startTime = useMemo(() => {
    if (!user) return new Date();
    
    const startTimes = [];
    // The last cigarette is the most definitive start point for a streak
    if (summaryStats.lastSmoke) {
        startTimes.push(new Date(summaryStats.lastSmoke).getTime());
    }
    
    // If user set a quit date in the past, consider it
    if (user.quit_date && new Date(user.quit_date) <= new Date()) {
        startTimes.push(new Date(user.quit_date).getTime());
    }
    
    // Use the latest valid start time, or fall back to the journey start date
    if (startTimes.length > 0) {
        return new Date(Math.max(...startTimes));
    }
    
    return user.journey_start_date ? new Date(user.journey_start_date) : new Date();
  }, [user, summaryStats.lastSmoke]);

  const quitStartTime = useMemo(() => {
    return calculateQuitStartTime(user, summaryStats.lastSmoke, lastSmokingCraving);
  }, [user, summaryStats.lastSmoke, lastSmokingCraving]);

  // Memoize expensive calculations
  const chartData = useMemo(() => {
    if (!user || allEntries.length === 0) return [];

    const today = new Date();
    const dateRange = eachDayOfInterval({ start: subDays(today, 6), end: today });
    const sortedGoalHistory = goalHistory.sort((a, b) => new Date(a.date) - new Date(b.date));

    const getGoalForDate = (date) => {
      let applicableGoal = user.daily_limit || 0;
      for (const record of sortedGoalHistory) {
        if (startOfDay(new Date(record.date)) <= startOfDay(date)) {
          applicableGoal = record.limit;
        } else {
          break;
        }
      }
      return applicableGoal;
    };
    
    return dateRange.map(date => {
      const dayEntries = allEntries.filter(entry => isSameDay(new Date(entry.timestamp), date));
      return { date: format(date, 'EEE'), count: dayEntries.length, goal: getGoalForDate(date) };
    });
  }, [allEntries, goalHistory, user]);

  // Safety check for user data
  useEffect(() => {
    if (!userLoading && !user) {
      navigate(createPageUrl("Welcome"));
      return;
    }
    
    if (!userLoading && user) {
      loadDashboardData();
    }
  }, [user, userLoading]);

  useEffect(() => {
    // Confetti logic based on current streak
    if (summaryStats.currentStreak > 0) {
        const streakInHours = summaryStats.currentStreak / (1000 * 60 * 60);
        if (streakInHours >= 24) {
            const lastShownDate = localStorage.getItem('confettiLastShown');
            const today = new Date().toLocaleDateString();
            if (lastShownDate !== today) {
                setShowConfetti(true);
                localStorage.setItem('confettiLastShown', today);
                setTimeout(() => setShowConfetti(false), 5000);
            }
        }
    }
  }, [summaryStats.currentStreak]);

  const loadDashboardData = async (isManualLog = false) => {
    if (!user) return;
    
    setError(null);
    if (!isManualLog) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    try {
      if (isOfflineMode) {
        // Simplified mock data for offline mode
        const mockEntries = [
          { id: '1', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
          { id: '2', timestamp: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString() },
        ];
        setAllEntries(mockEntries);
        setGoalHistory([]);
        setLastSmokingCraving(null);
      } else {
        // Load data with error handling but don't fail the entire page
        const [entries, goals, cravingData, achievements] = await Promise.all([
          SmokingEntry.filter({}, '-timestamp').catch(() => []),
          GoalHistory.filter({}).catch(() => []),
          CravingAnalysis.filter({}).catch(() => []),
          Achievement.filter({}).catch(() => [])
        ]);
        setAllEntries(entries);
        setGoalHistory(goals);

        // Find last craving that resulted in smoking
        const smokingCravings = cravingData.filter(c => c.did_smoke).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        const lastSmokingCravingEntry = smokingCravings.length > 0 ? smokingCravings[0] : null;
        setLastSmokingCraving(lastSmokingCravingEntry?.timestamp || null);

        // Simplified achievement processing - don't block UI
        setTimeout(async () => {
          try {
            const journeyStart = user.journey_start_date ? new Date(user.journey_start_date) : new Date();
            const awardData = calculateUnifiedStats(entries, user, journeyStart, goals, cravingData);
            
            // Process achievements in background without blocking
            for (const awardTemplate of AWARDS_LIBRARY.slice(0, 5)) { // Limit to first 5 to improve performance
              const existingAward = achievements.find(a => a.title === awardTemplate.name);
              const currentProgress = getAwardProgress(awardTemplate, awardData);
              const shouldUnlock = checkAwardUnlock(awardTemplate, awardData);
              
              if (!existingAward) {
                Achievement.create({
                  title: awardTemplate.name,
                  description: awardTemplate.description,
                  type: awardTemplate.category,
                  target_value: awardTemplate.target_value,
                  current_progress: currentProgress,
                  is_completed: shouldUnlock,
                  completed_date: shouldUnlock ? new Date().toISOString() : null,
                  badge_icon: awardTemplate.badge_icon,
                  badge_color: awardTemplate.badge_color,
                  category: awardTemplate.category
                }).catch(() => null);
              }
            }
          } catch (awardError) {
            console.log("Background achievement processing failed");
          }
        }, 1000);
      }
    } catch (err) {
      console.error("Error loading dashboard:", err);
      if (err?.message?.includes('ServerSelectionTimeoutError') || err?.response?.status === 500) {
        setError("Database connectivity issues. Some features may be limited.");
      } else {
        setError("Could not load dashboard data.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Optimized stats calculation with proper data flow
  useEffect(() => {
    if (!user) {
      return;
    }

    const journeyStart = user.journey_start_date ? new Date(user.journey_start_date) : new Date();
    const today = new Date();
    const todayStart = startOfDay(today);
    
    // Filter entries to be after journey start
    const validEntries = allEntries.filter(e => new Date(e.timestamp) >= journeyStart);
    const todayEntries = validEntries.filter(e => isSameDay(new Date(e.timestamp), todayStart));
    
    // Use unified calculation for consistency
    const unifiedStats = calculateUnifiedStats(validEntries, user, journeyStart, goalHistory);
    
    setSummaryStats({
      todayCount: todayEntries.length,
      dailyLimit: user.daily_limit,
      lastSmoke: validEntries.length > 0 ? validEntries[0].timestamp : null,
      currentStreak: unifiedStats.currentStreak,
      journeyStart: journeyStart.toISOString(),
    });
  }, [allEntries, user, goalHistory]);

  // Optimized handleLogSave to ensure accurate count updates
  const handleLogSave = async (newEntry) => {
    if (newEntry) {
      if(isQuitter) {
        setShowRelapseMessage(true);
        setTimeout(() => setShowRelapseMessage(false), 5000);
      }
      // Immediately update the entries list to reflect the new log
      setAllEntries(prevEntries => {
        const updatedEntries = [newEntry, ...prevEntries].sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
        return updatedEntries;
      });
    } else {
      // Fallback: reload data if no entry provided
      await loadDashboardData(true);
    }
  };

  const handleLogError = (err) => {
    console.error("Logging failed:", err);
    if (isOfflineMode) {
      setError("Offline mode: Your log will be saved when connection is restored.");
    } else {
      setError("Couldn't save your log right now. Please try again.");
    }
  };

  const { todayCount, dailyLimit } = summaryStats;
  
  const getPersonalizedGreeting = () => {
    const name = user?.full_name?.split(' ')[0] || 'Friend';
    return `Hello, ${name} 👋`;
  };
  
  const openLogForm = () => setLogFormState({ isOpen: true, mode: 'detailed' });
  const closeLogForm = () => setLogFormState({ isOpen: false, mode: 'detailed' });

  // Fast loading skeleton
  if (userLoading || loading) {
    return (
      <div className="p-6 max-w-lg mx-auto space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-32 mb-8"></div>
          <div className="h-48 bg-gray-200 rounded-2xl mb-6"></div>
          <div className="h-72 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-lg mx-auto space-y-6">
      <LogCigaretteForm 
        isOpen={logFormState.isOpen} 
        mode={logFormState.mode} 
        onClose={closeLogForm} 
        onSave={handleLogSave}
        onError={handleLogError}
      />

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg relative flex items-center justify-between"
          >
            <div>
              <strong className="font-bold">Notice:</strong>
              <span className="block sm:inline ml-2">{error}</span>
            </div>
            <Button variant="ghost" size="icon" className="text-yellow-500 hover:bg-yellow-200" onClick={() => setError(null)}>
              <X className="w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Relapse Message */}
      <AnimatePresence>
        {showRelapseMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded-lg relative flex items-center justify-between"
          >
            <div>
              <strong className="font-bold">It's okay.</strong>
              <span className="block sm:inline ml-2">A setback is just a setup for a comeback. Keep going!</span>
            </div>
            <Button variant="ghost" size="icon" className="text-blue-500 hover:bg-blue-200" onClick={() => setShowRelapseMessage(false)}>
              <X className="w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline mode indicator */}
      {isOfflineMode && (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded-lg text-center">
          <p className="text-sm">
            <strong>Demo Mode:</strong> Database is temporarily unavailable. Showing sample data.
          </p>
        </div>
      )}

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="text-center"
      >
        <h1 className="text-2xl font-bold text-gray-900">
          {getPersonalizedGreeting()}
        </h1>
        <p className="text-sm text-gray-500 mt-1">{format(new Date(), "eeee, d LLL")}</p>
      </motion.div>

      {/* Main tracking card */}
      <motion.section
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl border-0">
            {showConfetti && <Confetti />}
            <CardContent className="p-6 z-10 relative">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Star className="w-4 h-4 text-white/80" />
                            <p className="text-sm font-medium text-white/80">
                              {isQuitter && quitStartTime ? "Time Smoke-Free" : "Current Streak"}
                            </p>
                        </div>
                        <div className="text-3xl md:text-4xl font-bold">
                            {isQuitter && quitStartTime ? (
                              <LiveQuitTimer startTime={quitStartTime.toISOString()} />
                            ) : (
                              <StreakTimer startTime={startTime.toISOString()} />
                            )}
                        </div>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button 
                              size="lg" 
                              className="rounded-full w-14 h-14 bg-white/20 hover:bg-white/30 transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg backdrop-blur-sm"
                              disabled={refreshing || isLogging}
                            >
                                <Plus className="w-7 h-7 text-white" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 shadow-xl border-0 bg-white/95 backdrop-blur-lg">
                            <DropdownMenuItem 
                              onClick={async () => {
                                  if (isLogging) return;
                                  setIsLogging(true);
                                  try {
                                      let newEntry = null;
                                      if (!isOfflineMode) {
                                          newEntry = await SmokingEntry.create({ timestamp: new Date().toISOString(), quick_log: true });
                                      }
                                      await handleLogSave(newEntry);
                                  } catch(err) {
                                      handleLogError(err);
                                  } finally {
                                      setIsLogging(false);
                                  }
                              }} 
                              disabled={loading || refreshing || isLogging}
                              className="cursor-pointer py-3 px-4"
                            >
                                <Plus className="w-4 h-4 mr-3" /> Quick Log
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={openLogForm} disabled={loading || refreshing || isLogging} className="cursor-pointer py-3 px-4">
                                <PenSquare className="w-4 h-4 mr-3" /> Detailed Log
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <div className="bg-white/10 rounded-lg p-4 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-white/80">Today's Count</p>
                        <p className="text-xl font-bold text-white">
                            {todayCount}
                            {dailyLimit > 0 && <span className="text-base font-normal text-white/80"> / {dailyLimit}</span>}
                        </p>
                    </div>
                    {user.personal_motivation && (
                        <div className="text-right max-w-[60%]">
                            <p className="text-sm text-white/80">Your "Why"</p>
                            <p className="text-sm text-white font-light italic truncate">"{user.personal_motivation}"</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
      </motion.section>

      {/* Chart section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Weekly Progress</h2>
            <p className="text-sm text-gray-500">Last 7 days overview</p>
          </div>
          <Button 
            variant="ghost"
            size="sm"
            onClick={() => navigate(createPageUrl("Stats"))}
            className="group hover:bg-blue-50 hover:text-blue-600 rounded-xl px-4 py-2"
          >
            View All
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>
        
        <Card className="overflow-hidden shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <TrendChart data={chartData} />
          </CardContent>
        </Card>
      </motion.section>
    </div>
  );
}
