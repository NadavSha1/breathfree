import React from 'react';
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

const COLOR_CLASSES = {
  green: "from-green-500 to-green-600",
  blue: "from-blue-500 to-blue-600",
  purple: "from-purple-500 to-purple-600",
};

export default function SummaryStatCard({ icon: Icon, label, value, color = "blue" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="p-4 h-full flex flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-gradient-to-br ${COLOR_CLASSES[color]}`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
        </div>
        <div className="mt-2">
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </Card>
    </motion.div>
  );
}