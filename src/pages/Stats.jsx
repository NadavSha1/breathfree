import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { SmokingEntry, GoalHistory, CravingAnalysis } from "@/api/entities";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, DollarSign, Clock, Package, RefreshCw, ChevronRight, Sun, Flame, Brain, Calendar, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { calculateUnifiedStats, formatLifeGained, formatMoney, formatCigarettes, formatStreakTime } from "@/components/utils/dataCalculations";
import { useUser } from "../components/context/UserContext";
import StreakTimer from "../components/dashboard/StreakTimer";

export default function Stats() {
  const navigate = useNavigate();
  const { user, loading: userLoading, isOfflineMode } = useUser();
  const [summary, setSummary] = useState({
    moneySaved: 0,
    cigarettesAvoided: 0,
    lifeRegained: 0,
    bestStreak: 0,
    lastSmoke: null,
    journeyStart: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userLoading && user) {
      loadSummary();
    } else if (!userLoading && !user) {
      setLoading(false);
    }
  }, [user, userLoading]);

  const loadSummary = async () => {
    setLoading(true);
    setError(null);
    
    try {
      if (isOfflineMode) {
        // Provide mock data for offline mode
        setSummary({
          moneySaved: 25.50,
          cigarettesAvoided: 42,
          lifeRegained: 210, // 42 * 5 minutes
          bestStreak: 2 * 24 * 60 * 60 * 1000,
          lastSmoke: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          journeyStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        });
        setLoading(false);
        return;
      }

      // Use Promise.allSettled to handle partial failures gracefully
      const [entriesResult, goalHistoryResult, cravingAnalysisResult] = await Promise.allSettled([
        SmokingEntry.filter({}, '-timestamp'),
        GoalHistory.filter({}, '-date'),
        CravingAnalysis.filter({})
      ]);

      // Extract data or use empty arrays as fallback
      const allEntries = entriesResult.status === 'fulfilled' ? entriesResult.value : [];
      const goalHistory = goalHistoryResult.status === 'fulfilled' ? goalHistoryResult.value : [];
      const allCravingAnalysis = cravingAnalysisResult.status === 'fulfilled' ? cravingAnalysisResult.value : [];

      // Log any errors but don't fail the entire page
      if (entriesResult.status === 'rejected') {
        console.warn('Failed to load smoking entries:', entriesResult.reason);
      }
      if (goalHistoryResult.status === 'rejected') {
        console.warn('Failed to load goal history:', goalHistoryResult.reason);
      }
      if (cravingAnalysisResult.status === 'rejected') {
        console.warn('Failed to load craving analysis:', cravingAnalysisResult.reason);
      }

      const journeyStart = user.journey_start_date ? new Date(user.journey_start_date) : new Date();
      // Pass craving data to calculateUnifiedStats
      const unifiedStats = calculateUnifiedStats(allEntries, user, journeyStart, goalHistory, allCravingAnalysis);

      setSummary({
        moneySaved: unifiedStats.moneySaved,
        cigarettesAvoided: unifiedStats.cigarettesAvoided,
        lifeRegained: unifiedStats.lifeRegainedMinutes,
        bestStreak: unifiedStats.bestStreak,
        lastSmoke: allEntries.length > 0 ? allEntries[0].timestamp : null,
        journeyStart: journeyStart.toISOString()
      });

    } catch (e) {
      console.error("Failed to load summary stats", e);
      
      // Check if it's a database connectivity issue
      if (e?.message?.includes('ServerSelectionTimeoutError') || 
          e?.message?.includes('No replica set members') ||
          e?.response?.status === 500) {
        setError("Database is temporarily unavailable. Showing basic view.");
        // Provide minimal fallback data
        setSummary({
          moneySaved: 0,
          cigarettesAvoided: 0,
          lifeRegained: 0,
          bestStreak: 0,
          lastSmoke: null,
          journeyStart: new Date().toISOString()
        });
      } else {
        setError("Could not load stats. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const navigateToDetail = (statType) => {
    if (isOfflineMode || error) {
      // Show a message that detailed stats aren't available
      alert("Detailed statistics are not available in offline mode. Please try again when connected.");
      return;
    }
    navigate(`${createPageUrl('StatDetail')}?stat=${statType}`);
  };

  // Enhanced loading skeleton
  if (loading || userLoading) {
    return (
      <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-64 mb-8"></div>
          
          <div className="h-32 bg-gray-200 rounded-lg mb-8"></div>
          
          <div className="space-y-4">
            <div className="h-32 bg-gray-200 rounded-lg"></div>
            <div className="h-32 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-900">Your Progress</h1>
        <p className="text-gray-600">Track your achievements and understand your patterns</p>
      </motion.div>

      {/* Error Banner */}
      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">!</span>
              </div>
              <div>
                <p className="font-medium text-yellow-800">Limited Functionality</p>
                <p className="text-sm text-yellow-700">{error}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadSummary()}
              className="text-yellow-700 border-yellow-300 hover:bg-yellow-100"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Offline Mode Banner */}
      {isOfflineMode && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs">i</span>
            </div>
            <div>
              <p className="font-medium text-blue-800">Offline Mode</p>
              <p className="text-sm text-blue-700">Showing sample data. Connect to internet for real statistics.</p>
            </div>
          </div>
        </div>
      )}

      {/* Condensed Summary Dashboard Block */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.1 }}
      >
        <Card className="p-6 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Lifetime Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Package className="w-5 h-5 text-green-600" />
                <h3 className="font-medium text-gray-900">Cigarettes Avoided</h3>
              </div>
              <div className="text-3xl font-bold text-green-600 mb-1">
                {formatCigarettes(summary.cigarettesAvoided)}
              </div>
              {summary.cigarettesAvoided === 0 && (
                <p className="text-xs text-gray-500">You'll start seeing progress soon!</p>
              )}
            </div>

            <div className="text-center md:border-l border-gray-200 md:pl-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <h3 className="font-medium text-gray-900">Money Saved</h3>
              </div>
              <div className="text-3xl font-bold text-blue-600 mb-1">
                {formatMoney(summary.moneySaved)}
              </div>
              {summary.moneySaved === 0 && (
                <p className="text-xs text-gray-500">Your savings will add up quickly!</p>
              )}
            </div>

            <div className="text-center md:border-l border-gray-200 md:pl-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-purple-600" />
                <h3 className="font-medium text-gray-900">Life Regained</h3>
              </div>
              <div className="text-3xl font-bold text-purple-600 mb-1">
                {formatLifeGained(summary.lifeRegained)}
              </div>
              {summary.lifeRegained === 0 && (
                <p className="text-xs text-gray-500">Every minute counts!</p>
              )}
            </div>
          </div>
        </Card>
      </motion.section>

      {/* Streaks section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-xl font-bold text-gray-900 mb-4">Streaks</h2>
        <Card className="overflow-hidden shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardContent className="p-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-medium text-gray-900 text-sm">Current</h3>
                </div>
                <div className="text-3xl font-bold text-emerald-600 mb-1">
                  <StreakTimer startTime={summary.lastSmoke || summary.journeyStart} />
                </div>
                <p className="text-xs text-emerald-600/70">Keep it up!</p>
              </div>

              <div className="text-center border-l border-gray-200 pl-4">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Trophy className="w-4 h-4 text-amber-600" />
                  <h3 className="font-medium text-gray-900 text-sm">Best</h3>
                </div>
                <div className="text-3xl font-bold text-amber-600 mb-1">
                  {formatStreakTime(summary.bestStreak)}
                </div>
                <p className="text-xs text-amber-600/70">Your record</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.section>

      {/* Enhanced Detailed Analysis Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.3 }}
        className="space-y-4"
      >
        <h2 className="text-xl font-bold text-gray-900">Detailed Analysis</h2>
        {(error || isOfflineMode) && (
          <p className="text-sm text-gray-600 mb-4">
            Detailed analysis is not available in offline mode or when database is unavailable.
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              id: "trends",
              title: "Smoking Trends",
              description: "Daily counts vs historical goals",
              icon: TrendingUp,
              color: "from-blue-100 to-blue-200",
              iconColor: "text-blue-600"
            },
            {
              id: "heatmap",
              title: "Smoking Heat Map",
              description: "Hourly and daily patterns",
              icon: Sun,
              color: "from-orange-100 to-orange-200",
              iconColor: "text-orange-600"
            },
            {
              id: "weekly",
              title: "Weekly Averages",
              description: "Week-over-week progress",
              icon: Flame,
              color: "from-red-100 to-red-200",
              iconColor: "text-red-600"
            },
            {
              id: "triggers",
              title: "Trigger Analysis",
              description: "Identify your top triggers",
              icon: Brain,
              color: "from-purple-100 to-purple-200",
              iconColor: "text-purple-600"
            }
          ].map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + (index * 0.1) }}
              whileHover={{ scale: isOfflineMode || error ? 1 : 1.02 }}
              whileTap={{ scale: isOfflineMode || error ? 1 : 0.98 }}
            >
              <Card 
                onClick={() => navigateToDetail(item.id)} 
                className={`transition-all duration-200 group ${
                  isOfflineMode || error 
                    ? 'cursor-not-allowed opacity-60' 
                    : 'cursor-pointer hover:shadow-lg'
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 bg-gradient-to-br ${item.color} rounded-lg group-hover:scale-110 transition-transform`}>
                        <item.icon className={`w-6 h-6 ${item.iconColor}`} />
                      </div>
                      <div>
                        <h3 className={`font-semibold transition-colors ${
                          isOfflineMode || error 
                            ? 'text-gray-500' 
                            : 'text-gray-900 group-hover:text-blue-600'
                        }`}>
                          {item.title}
                        </h3>
                        <p className="text-sm text-gray-600">{item.description}</p>
                        {(isOfflineMode || error) && (
                          <p className="text-xs text-red-500 mt-1">Unavailable offline</p>
                        )}
                      </div>
                    </div>
                    {!isOfflineMode && !error && (
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}