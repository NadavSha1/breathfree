import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, CheckCircle, Lock } from "lucide-react";
import { motion } from "framer-motion";

const badgeColors = {
  milestone: 'bg-blue-100 text-blue-800',
  time: 'bg-green-100 text-green-800',
  quantity: 'bg-purple-100 text-purple-800',
  financial: 'bg-yellow-100 text-yellow-800',
  engagement: 'bg-pink-100 text-pink-800'
};

const getIconForType = (type, colorClass) => {
  const icons = {
    milestone: <Trophy className={`w-6 h-6 ${colorClass}`} />,
    time: <CheckCircle className={`w-6 h-6 ${colorClass}`} />,
    quantity: <Trophy className={`w-6 h-6 ${colorClass}`} />,
    financial: <Trophy className={`w-6 h-6 ${colorClass}`} />,
    engagement: <CheckCircle className={`w-6 h-6 ${colorClass}`} />
  };
  return icons[type] || <Trophy className={`w-6 h-6 ${colorClass}`} />;
};

export default function AchievementCard({ achievement, onClick }) {
  const isLocked = !achievement.is_completed && achievement.current_progress === 0;
  const progressPercentage = achievement.target_value > 0 
    ? (achievement.current_progress / achievement.target_value) * 100 
    : 0;

  const colorClass = achievement.badge_color || 'gray';
  const iconColorClass = `text-${colorClass}-600`;
  const bgColorClass = `bg-${colorClass}-100`;
  const progressColorClass = `bg-${colorClass}-500`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="h-full"
    >
      <Card 
        onClick={onClick}
        className={`h-full overflow-hidden transition-all duration-300 shadow-md hover:shadow-xl cursor-pointer ${
          isLocked ? 'bg-gray-50' : 'bg-white'
        }`}
      >
        <CardContent className="p-5 flex flex-col justify-between h-full">
          <div>
            <div className="flex justify-between items-start mb-3">
              <div className={`p-3 rounded-full ${isLocked ? 'bg-gray-200' : bgColorClass}`}>
                {isLocked ? (
                  <Lock className="w-5 h-5 text-gray-400" />
                ) : (
                  <Trophy className={`w-5 h-5 ${iconColorClass}`} />
                )}
              </div>
              {achievement.is_completed && (
                <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
                  Done
                </Badge>
              )}
            </div>

            <h3 className={`font-bold text-base mb-1 ${isLocked ? 'text-gray-500' : 'text-gray-900'}`}>
              {achievement.title}
            </h3>
            <p className={`text-xs ${isLocked ? 'text-gray-400' : 'text-gray-600'}`}>
              {achievement.description}
            </p>
          </div>
          
          {!achievement.is_completed && !isLocked && (
            <div className="mt-4">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-medium text-gray-600">Progress</span>
                <span className="font-semibold text-gray-800">
                  {achievement.current_progress} / {achievement.target_value}
                </span>
              </div>
              <Progress value={progressPercentage} className="h-1.5" indicatorClassName={progressColorClass} />
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}