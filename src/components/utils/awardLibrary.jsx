import { calculateUnifiedStats } from './dataCalculations';

const TIME_AWARDS = [
  { id: "first_hour", name: "First Hour Free", description: "1 hour without smoking - your body is already healing", target_value: 1 / 24, progress_key: "currentStreakDays", badge_icon: "clock", badge_color: "green" },
  { id: "first_day", name: "24-Hour Hero", description: "24 hours smoke-free - the hardest day is behind you", target_value: 1, progress_key: "currentStreakDays", badge_icon: "sun", badge_color: "gold" },
  ...Array.from({ length: 29 }, (_, i) => ({
    id: `day_${i + 2}`,
    name: `Day ${i + 2} Smoke-Free`,
    description: `Another full day of winning against cigarettes.`,
    target_value: i + 2,
    progress_key: "currentStreakDays",
    badge_icon: "calendar",
    badge_color: "blue"
  })),
  { id: "first_month", name: "Monthly Master", description: "30 days smoke-free - you've proven real commitment", target_value: 30, progress_key: "currentStreakDays", badge_icon: "crown", badge_color: "gold" },
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `month_${i + 2}`,
    name: `${i + 2} Months Smoke-Free`,
    description: `Incredible dedication! Your health is thanking you.`,
    target_value: (i + 2) * 30, // Approximate
    progress_key: "currentStreakDays",
    badge_icon: "gem",
    badge_color: "purple"
  })),
   { id: "first_year", name: "One Year Victor", description: "A full year of freedom! An extraordinary achievement.", target_value: 365, progress_key: "currentStreakDays", badge_icon: "rocket", badge_color: "red" },
];

export const AWARDS_LIBRARY = [
  // 🏆 MILESTONE ACHIEVEMENTS
  {
    id: "first_step",
    name: "First Step",
    description: "You've taken the first step by joining BreatheFree",
    category: "milestone",
    badge_icon: "footprints",
    badge_color: "green",
    logic: (data) => true, // Always unlocked after onboarding
    target_value: 1,
    progress_key: "daysSinceOnboarding"
  },
  {
    id: "commitment",
    name: "The Commitment",
    description: "You've logged your first cigarette and started tracking",
    category: "milestone",
    badge_icon: "clipboard-check",
    badge_color: "blue",
    logic: (data) => data.totalLogs >= 1,
    target_value: 1,
    progress_key: "totalLogs"
  },

  // ⏰ TIME-BASED ACHIEVEMENTS - Add logic function to all
  ...TIME_AWARDS.map(award => ({ 
    ...award, 
    category: "time",
    logic: (data) => data.currentStreakDays >= award.target_value
  })),

  // 🚭 QUANTITY-BASED ACHIEVEMENTS
  {
    id: "first_five",
    name: "The First Five",
    description: "5 cigarettes avoided - every single one matters",
    category: "quantity",
    badge_icon: "award",
    badge_color: "blue",
    logic: (data) => data.cigarettesAvoided >= 5,
    target_value: 5,
    progress_key: "cigarettesAvoided"
  },
  {
    id: "pack_saver",
    name: "Pack Saver",
    description: "20 cigarettes avoided - you've saved a full pack",
    category: "quantity",
    badge_icon: "package",
    badge_color: "green",
    logic: (data) => data.cigarettesAvoided >= 20,
    target_value: 20,
    progress_key: "cigarettesAvoided"
  },
  {
    id: "fifty_club",
    name: "Fifty Club",
    description: "50 cigarettes avoided - you're gaining real momentum",
    category: "quantity",
    badge_icon: "shield",
    badge_color: "blue",
    logic: (data) => data.cigarettesAvoided >= 50,
    target_value: 50,
    progress_key: "cigarettesAvoided"
  },
  {
    id: "century_mark",
    name: "Century Club",
    description: "100 cigarettes avoided - triple digits of willpower",
    category: "quantity",
    badge_icon: "trophy",
    badge_color: "purple",
    logic: (data) => data.cigarettesAvoided >= 100,
    target_value: 100,
    progress_key: "cigarettesAvoided"
  },

  // 💰 FINANCIAL ACHIEVEMENTS
  {
    id: "coffee_money",
    name: "Coffee Fund",
    description: "$5 saved - enough for your favorite coffee",
    category: "financial",
    badge_icon: "coffee",
    badge_color: "yellow",
    logic: (data) => data.moneySaved >= 5,
    target_value: 5,
    progress_key: "moneySaved"
  },
  {
    id: "fifty_saver",
    name: "Fifty Saver",
    description: "$50 saved - your wallet is getting heavier",
    category: "financial",
    badge_icon: "dollar-sign",
    badge_color: "yellow",
    logic: (data) => data.moneySaved >= 50,
    target_value: 50,
    progress_key: "moneySaved"
  },

  // 🎯 ENGAGEMENT ACHIEVEMENTS  
  {
    id: "three_day_tracker",
    name: "Tracking Habit",
    description: "3 days of consistent logging - building good habits",
    category: "engagement",
    badge_icon: "calendar-check",
    badge_color: "purple",
    logic: (data) => data.loggingStreakDays >= 3,
    target_value: 3,
    progress_key: "loggingStreakDays"
  },
  {
    id: "week_logger",
    name: "Weekly Logger",
    description: "7 days of consistent tracking - you're committed",
    category: "engagement",
    badge_icon: "clipboard-list",
    badge_color: "blue",
    logic: (data) => data.loggingStreakDays >= 7,
    target_value: 7,
    progress_key: "loggingStreakDays"
  }
];

// Helper functions
export const getAwardProgress = (award, data) => {
  if (!award.progress_key || data[award.progress_key] === undefined) return 0;
  const currentValue = data[award.progress_key];
  return Math.min(currentValue, award.target_value);
};

export const checkAwardUnlock = (award, data) => {
  // Ensure award has logic function
  if (typeof award.logic !== 'function') {
    console.warn(`Award ${award.name} missing logic function`);
    return false;
  }
  return award.logic(data);
};

// Use the unified calculation system
export const calculateAwardData = calculateUnifiedStats;