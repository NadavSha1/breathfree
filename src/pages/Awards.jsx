import React, { useState, useEffect } from "react";
import { Achievement, SmokingEntry, CravingAnalysis, GoalHistory } from "@/api/entities";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { Trophy, Star, Lock, CheckCircle, Calendar, Target, DollarSign, Flame } from "lucide-react";
import { format } from "date-fns";
import { useUser } from "../components/context/UserContext";
import { AWARDS_LIBRARY, calculateAwardData, checkAwardUnlock, getAwardProgress } from "../components/utils/awardLibrary";

// This function will run in the background to process awards without blocking the UI
async function processAwards(user, isOfflineMode) {
  if (isOfflineMode || !user) return null;

  try {
    const [entries, cravingData, goalHistory, existingAchievements] = await Promise.all([
      SmokingEntry.filter({}, '-timestamp').catch(() => []),
      CravingAnalysis.filter({}).catch(() => []),
      GoalHistory.filter({}).catch(() => []),
      Achievement.filter({}).catch(() => [])
    ]);

    const journeyStart = user.journey_start_date ? new Date(user.journey_start_date) : new Date();
    const calculatedAwardData = calculateAwardData(entries, user, journeyStart, goalHistory, cravingData);
    
    const achievementsToCreate = [];
    const achievementsToUpdate = [];

    for (const awardTemplate of AWARDS_LIBRARY) {
        const existingAward = existingAchievements.find(a => a.title === awardTemplate.name);
        const currentProgress = getAwardProgress(awardTemplate, calculatedAwardData);
        const shouldUnlock = checkAwardUnlock(awardTemplate, calculatedAwardData);

        if (existingAward) {
            if (existingAward.current_progress !== currentProgress || existingAward.is_completed !== shouldUnlock) {
                achievementsToUpdate.push({
                    ...existingAward,
                    current_progress: currentProgress,
                    is_completed: shouldUnlock,
                    completed_date: shouldUnlock && !existingAward.is_completed ? new Date().toISOString() : existingAward.completed_date
                });
            }
        } else {
             achievementsToCreate.push({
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
            });
        }
    }
    
    // Perform bulk/batch operations
    if (achievementsToCreate.length > 0) {
      // Assuming a bulkCreate method exists or we create them sequentially
      for(const achievement of achievementsToCreate) {
        await Achievement.create(achievement).catch(e => console.error("Failed to create achievement", e));
      }
    }
    if (achievementsToUpdate.length > 0) {
      for(const achievement of achievementsToUpdate) {
        const {id, ...data} = achievement;
        await Achievement.update(id, data).catch(e => console.error("Failed to update achievement", e));
      }
    }

    return true; // Indicates processing happened
  } catch (error) {
    console.error("Background award processing failed:", error);
    return null;
  }
}


export default function Awards() {
  const { user, loading: userLoading, isOfflineMode } = useUser();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initial load and subsequent background processing
  useEffect(() => {
    if (user && !userLoading) {
      // Load whatever is in the DB first for a fast paint
      loadInitialAwards();

      // Then, kick off the background processing
      processAwards(user, isOfflineMode).then(wasProcessed => {
        // If processing happened, refresh the view with the latest data
        if (wasProcessed) {
          loadInitialAwards();
        }
      });
    }
  }, [user, userLoading, isOfflineMode]);

  const loadInitialAwards = async () => {
    setLoading(true);
    try {
      if (isOfflineMode) {
        setAchievements([
          { id: 'first_step', title: 'First Step', description: 'Started your journey', is_completed: true, current_progress: 1, target_value: 1, badge_icon: 'footprints', badge_color: 'green' },
          { id: 'first_day', title: '24-Hour Hero', description: '24 hours smoke-free', is_completed: false, current_progress: 0.5, target_value: 1, badge_icon: 'sun', badge_color: 'gold' }
        ]);
        setLoading(false);
        return;
      }
      
      const existingAchievements = await Achievement.filter({}, '-completed_date');
      setAchievements(existingAchievements);
    } catch (error) {
      console.error('Failed to load initial awards:', error);
      setAchievements([]);
    } finally {
      setLoading(false);
    }
  };

  const getIconComponent = (iconName) => {
    const iconMap = {
      footprints: Calendar,
      'clipboard-check': CheckCircle,
      clock: Target,
      sun: Star,
      calendar: Calendar,
      crown: Trophy,
      award: Star,
      package: Target,
      shield: CheckCircle,
      trophy: Trophy,
      coffee: DollarSign,
      'dollar-sign': DollarSign,
      'calendar-check': Calendar,
      'clipboard-list': CheckCircle,
      gem: Star,
      rocket: Star,
    };
    return iconMap[iconName] || Star;
  };

  const getStatusInfo = (achievement) => {
    if (achievement.is_completed) {
      return { status: 'Done', color: 'bg-green-500', textColor: 'text-green-700' };
    }
    
    const progressPercentage = (achievement.current_progress / achievement.target_value) * 100;
    if (progressPercentage > 0) {
      return { status: 'Active', color: 'bg-blue-500', textColor: 'text-blue-700' };
    }
    
    return { status: 'Locked', color: 'bg-gray-400', textColor: 'text-gray-500' };
  };

  if (loading && achievements.length === 0) {
    return (
      <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-64 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const completedAwards = achievements.filter(a => a.is_completed);
  const activeAwards = achievements.filter(a => !a.is_completed && a.current_progress > 0);
  const lockedAwards = achievements.filter(a => !a.is_completed && a.current_progress === 0);

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-900">Your Awards</h1>
        <p className="text-gray-600">Celebrate your milestones and achievements</p>
      </motion.div>

      {/* Summary Stats */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-green-600">{completedAwards.length}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-blue-600">{activeAwards.length}</div>
            <div className="text-sm text-gray-600">In Progress</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-gray-500">{lockedAwards.length}</div>
            <div className="text-sm text-gray-600">Locked</div>
          </Card>
        </div>
      </motion.div>

      {/* Awards Grid */}
      <div className="space-y-8">
        {/* Completed Awards */}
        {completedAwards.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Completed Awards
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completedAwards.map((achievement, index) => {
                const IconComponent = getIconComponent(achievement.badge_icon);
                const statusInfo = getStatusInfo(achievement);
                
                return (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + (index * 0.1) }}
                  >
                    <Card className="hover:shadow-lg transition-shadow border-green-200 bg-green-50">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                              <IconComponent className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
                              <p className="text-sm text-gray-600">{achievement.description}</p>
                            </div>
                          </div>
                          <Badge className={`${statusInfo.color} text-white`}>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {statusInfo.status}
                          </Badge>
                        </div>
                        
                        <Progress value={100} className="mb-2" />
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Completed</span>
                          {achievement.completed_date && (
                            <span>{format(new Date(achievement.completed_date), 'MMM d, yyyy')}</span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Active Awards */}
        {activeAwards.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-blue-500" />
              In Progress
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeAwards.map((achievement, index) => {
                const IconComponent = getIconComponent(achievement.badge_icon);
                const statusInfo = getStatusInfo(achievement);
                const progressPercentage = (achievement.current_progress / achievement.target_value) * 100;
                
                return (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + (index * 0.1) }}
                  >
                    <Card className="hover:shadow-lg transition-shadow border-blue-200 bg-blue-50">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <IconComponent className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
                              <p className="text-sm text-gray-600">{achievement.description}</p>
                            </div>
                          </div>
                          <Badge className={`${statusInfo.color} text-white`}>
                            {statusInfo.status}
                          </Badge>
                        </div>
                        
                        <Progress value={progressPercentage} className="mb-2" />
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{achievement.current_progress.toFixed(1)} / {achievement.target_value}</span>
                          <span>{Math.round(progressPercentage)}% complete</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Locked Awards */}
        {lockedAwards.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 text-gray-500" />
              Upcoming Awards
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lockedAwards.map((achievement, index) => {
                const IconComponent = getIconComponent(achievement.badge_icon);
                const statusInfo = getStatusInfo(achievement);
                
                return (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + (index * 0.1) }}
                  >
                    <Card className="hover:shadow-lg transition-shadow opacity-75">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                              <IconComponent className="w-6 h-6 text-gray-400" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-500">{achievement.title}</h3>
                              <p className="text-sm text-gray-400">{achievement.description}</p>
                            </div>
                          </div>
                          <Badge className={`${statusInfo.color} text-white`}>
                            <Lock className="w-3 h-3 mr-1" />
                            {statusInfo.status}
                          </Badge>
                        </div>
                        
                        <Progress value={0} className="mb-2" />
                        <div className="flex justify-between text-xs text-gray-400">
                          <span>0 / {achievement.target_value}</span>
                          <span>Not started</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}