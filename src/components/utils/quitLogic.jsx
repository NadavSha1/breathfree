// Utility functions for quit logic and calculations

export const isUserQuitter = (user) => {
  if (!user) return false;
  return user.quit_goal === 'quit_completely' || 
         (user.quit_goal === 'quit_date' && user.quit_date && new Date(user.quit_date) <= new Date());
};

export const calculateQuitStartTime = (user, lastSmokeTimestamp, lastSmokingCraving) => {
  if (!user) return null;
  
  // Only calculate for users who have quit
  if (!isUserQuitter(user)) return null;
  
  const startTimes = [];
  
  // Priority 1: User's declared quit date (if in the past)
  if (user.quit_date && new Date(user.quit_date) <= new Date()) {
    startTimes.push(new Date(user.quit_date).getTime());
  }
  
  // Priority 2: Last logged cigarette
  if (lastSmokeTimestamp) {
    startTimes.push(new Date(lastSmokeTimestamp).getTime());
  }
  
  // Priority 3: Last craving that resulted in smoking
  if (lastSmokingCraving) {
    startTimes.push(new Date(lastSmokingCraving).getTime());
  }
  
  // Priority 4: Journey start date as fallback
  if (user.journey_start_date) {
    startTimes.push(new Date(user.journey_start_date).getTime());
  }
  
  // Return the most recent (latest) start time
  if (startTimes.length > 0) {
    return new Date(Math.max(...startTimes));
  }
  
  return null;
};