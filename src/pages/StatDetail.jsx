import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { SmokingEntry, CravingAnalysis, GoalHistory } from "@/api/entities";
import { eachDayOfInterval, format, startOfWeek, subDays, getDay, getHours, isSameDay } from "date-fns";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, TrendingUp, Sun, Flame, Brain, Info, AlertTriangle, RefreshCw } from "lucide-react";
import { calculateUnifiedStats } from "@/components/utils/dataCalculations";
import { useUser } from "../components/context/UserContext";

const STAT_CONFIG = {
  trends: { title: "Smoking Trends", icon: TrendingUp, color: "blue" },
  heatmap: { title: "Smoking Heatmap", icon: Sun, color: "orange" },
  weekly: { title: "Weekly Averages", icon: Flame, color: "red" },
  triggers: { title: "Craving Analysis", icon: Brain, color: "purple" },
};

const HeatmapCell = ({ count, max, day, time, onSelect }) => {
  const intensity = max > 0 ? count / max : 0;
  const bgColor = `rgba(239, 68, 68, ${intensity})`;
  
  return (
    <div 
      className="w-full h-8 border border-gray-200 rounded-sm cursor-pointer"
      style={{ backgroundColor: bgColor }}
      onClick={() => onSelect(`${day}, ${time}: ${count} smokes`)}
    />
  );
};

const IndicativeMessage = ({ children, isError = false }) => (
  <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-50 rounded-lg h-64">
    {isError ? (
      <AlertTriangle className="w-8 h-8 text-red-400 mb-4" />
    ) : (
      <Info className="w-8 h-8 text-gray-400 mb-4" />
    )}
    <p className={`font-medium ${isError ? 'text-red-600' : 'text-gray-600'}`}>{children}</p>
  </div>
);

export default function StatDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isOfflineMode } = useUser();
  const [chartType, setChartType] = useState("trends");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const [heatmapData, setHeatmapData] = useState({ grid: [], peak: '', max: 0 });
  const [selectedCell, setSelectedCell] = useState(null);
  const [canShowTriggers, setCanShowTriggers] = useState(false);
  const [canShowWeekly, setCanShowWeekly] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const statType = params.get("stat") || "trends";
    setChartType(statType);

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        if (isOfflineMode) {
          // Provide mock data for offline mode
          setError("Detailed statistics are not available in offline mode.");
          setLoading(false);
          return;
        }

        // Use Promise.allSettled for better error handling
        const [entriesResult, cravingAnalysisResult, goalHistoryResult] = await Promise.allSettled([
          SmokingEntry.list('-timestamp'),
          CravingAnalysis.list('-timestamp'),
          GoalHistory.filter({})
        ]);

        if (entriesResult.status === 'rejected') {
          throw new Error('Failed to load smoking history');
        }
        
        const entries = entriesResult.value;
        const cravingData = cravingAnalysisResult.status === 'fulfilled' ? cravingAnalysisResult.value : [];
        const goalHistory = goalHistoryResult.status === 'fulfilled' ? goalHistoryResult.value : [];
        const journeyStart = user.journey_start_date ? new Date(user.journey_start_date) : new Date();

        // Use unified calculations for consistency
        const unifiedStats = calculateUnifiedStats(entries, user, journeyStart, goalHistory, cravingData);
        
        // Determine eligibility for reports using real data
        const showTriggers = cravingData.length >= 5;
        setCanShowTriggers(showTriggers);

        const showWeekly = unifiedStats.daysSinceOnboarding >= 14;
        setCanShowWeekly(showWeekly);

        const now = new Date();

        switch (statType) {
          case "trends":
            // Show all days since journey start (up to 30 days for readability)
            const totalDaysSinceStart = unifiedStats.daysSinceOnboarding;
            
            let startDate = totalDaysSinceStart > 30 ? subDays(now, 29) : journeyStart;
            
            const dateRange = eachDayOfInterval({ start: startDate, end: now });
            
            setData(dateRange.map(date => ({
              date: format(date, 'MMM d'),
              smoked: unifiedStats.validEntries.filter(e => isSameDay(new Date(e.timestamp), date)).length
            })));
            break;

          case "heatmap":
            const grid = Array(8).fill(0).map(() => Array(7).fill(0));
            let maxSmokes = 0;
            let peakInfo = { count: 0, day: -1, block: -1 };

            const weekStart = startOfWeek(now, { weekStartsOn: 0 });
            const weekEntries = unifiedStats.validEntries.filter(e => new Date(e.timestamp) >= weekStart);

            weekEntries.forEach(entry => {
              const entryDate = new Date(entry.timestamp);
              const dayIndex = getDay(entryDate);
              const hour = getHours(entryDate);
              const timeBlockIndex = Math.floor(hour / 3);
              
              grid[timeBlockIndex][dayIndex]++;
              const currentCount = grid[timeBlockIndex][dayIndex];
              if(currentCount > maxSmokes) maxSmokes = currentCount;
              if(currentCount > peakInfo.count) peakInfo = { count: currentCount, day: dayIndex, block: timeBlockIndex };
            });

            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const blocks = ['0-3', '3-6', '6-9', '9-12', '12-15', '15-18', '18-21', '21-24'];
            const peakText = peakInfo.count > 0 ? `Most smokes on: ${days[peakInfo.day]} ${blocks[peakInfo.block]}h` : "No smokes logged this week!";
            
            setHeatmapData({ grid, max: maxSmokes, peak: peakText });
            break;
            
          case "weekly":
            if (showWeekly) {
              const weeks = Math.min(8, Math.floor(unifiedStats.daysSinceOnboarding / 7));
              const weeklyData = [];
              
              for (let i = weeks - 1; i >= 0; i--) {
                const weekStart = subDays(now, (i + 1) * 7);
                const weekEnd = subDays(now, i * 7);
                const weekEntries = unifiedStats.validEntries.filter(e => {
                  const entryDate = new Date(e.timestamp);
                  return entryDate >= weekStart && entryDate < weekEnd;
                });
                
                weeklyData.push({
                  week: `Week ${weeks - i}`,
                  average: (weekEntries.length / 7).toFixed(1),
                  total: weekEntries.length
                });
              }
              
              setData(weeklyData);
            }
            break;

          case "triggers":
            if (showTriggers) {
              const triggerCounts = {};
              cravingData.forEach(entry => {
                const trigger = entry.feeling || entry.activity;
                if (trigger) {
                  const formattedTrigger = trigger.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                  triggerCounts[formattedTrigger] = (triggerCounts[formattedTrigger] || 0) + 1;
                }
              });
              
              const triggerData = Object.entries(triggerCounts)
                .map(([trigger, count]) => ({ trigger, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 6);
              
              setData(triggerData);
            }
            break;
        }

      } catch(e) {
        console.error("Error fetching data for stats", e);
        
        if (e?.message?.includes('ServerSelectionTimeoutError') || 
            e?.message?.includes('No replica set members') ||
            e?.response?.status === 500) {
          setError("Database is temporarily unavailable. Please try again later.");
        } else {
          setError("Could not load analysis data. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [location.search, isOfflineMode, user]);

  const currentStat = STAT_CONFIG[chartType];

  const handleRetry = () => {
    window.location.reload(); // Simple retry mechanism
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" size="icon" onClick={() => navigate(createPageUrl("Stats"))}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold">Loading...</h1>
        </div>
        <div className="animate-pulse">
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }
  
  // Render error message if fetching fails
  if (error) {
    return (
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" size="icon" onClick={() => navigate(createPageUrl("Stats"))}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold">{currentStat.title}</h1>
        </div>
        
        <Card className="p-6">
          <div className="text-center">
            <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-700 mb-2">Unable to Load Statistics</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={handleRetry} className="bg-red-600 hover:bg-red-700">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="icon" onClick={() => navigate(createPageUrl("Stats"))}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="text-2xl font-bold">{currentStat.title}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <currentStat.icon className={`w-6 h-6 text-${currentStat.color}-500`} />
            {currentStat.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chartType === "trends" && (
            data.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="smoked" stroke="#ef4444" name="Smoked" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <IndicativeMessage>
                Log your first cigarette to see your trends.
              </IndicativeMessage>
            )
          )}

          {chartType === "heatmap" && (
            <div className="space-y-4">
              <div className="grid grid-cols-8 gap-1">
                <div></div>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-xs text-center font-medium text-gray-600">{day}</div>
                ))}
                {['0-3', '3-6', '6-9', '9-12', '12-15', '15-18', '18-21', '21-24'].map((time, timeIndex) => (
                  <React.Fragment key={time}>
                    <div className="text-xs text-right font-medium text-gray-600 pr-2">{time}</div>
                    {[0, 1, 2, 3, 4, 5, 6].map(dayIndex => (
                      <HeatmapCell
                        key={`${timeIndex}-${dayIndex}`}
                        count={heatmapData.grid[timeIndex]?.[dayIndex] || 0}
                        max={heatmapData.max}
                        day={['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayIndex]}
                        time={time}
                        onSelect={setSelectedCell}
                      />
                    ))}
                  </React.Fragment>
                ))}
              </div>
              <p className="text-sm text-gray-600 text-center">{heatmapData.peak}</p>
              {selectedCell && (
                <div className="text-sm text-blue-600 text-center">{selectedCell}</div>
              )}
            </div>
          )}

          {chartType === "weekly" && (
            canShowWeekly ? (
              data.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="week" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="average" fill="#ef4444" name="Daily Average" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <IndicativeMessage>No data for this period yet.</IndicativeMessage>
              )
            ) : (
              <IndicativeMessage>
                Log data for at least two weeks to see your weekly averages.
              </IndicativeMessage>
            )
          )}

          {chartType === "triggers" && (
            canShowTriggers ? (
              data.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="trigger" width={80} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#8b5cf6" name="Count" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                 <IndicativeMessage>No craving data with triggers found.</IndicativeMessage>
              )
            ) : (
              <IndicativeMessage>
                Log at least 5 cravings to see your trigger analysis.
              </IndicativeMessage>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}