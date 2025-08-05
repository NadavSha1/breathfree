import React, { useState, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Progress } from "@/components/ui/progress";
import { MOTIVATIONAL_QUOTES } from '../utils/motivationalQuotes';

const AUTO_ROTATE_INTERVAL = 15000; // 15 seconds

export default function MotivationalCard() {
  const [quoteIndex, setQuoteIndex] = useState(Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length));
  const [progress, setProgress] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(true);

  // Auto-rotation effect
  useEffect(() => {
    if (!isAutoRotating) return;

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          // Time to rotate to next quote
          setQuoteIndex(current => (current + 1) % MOTIVATIONAL_QUOTES.length);
          return 0;
        }
        return prev + (100 / (AUTO_ROTATE_INTERVAL / 100));
      });
    }, 100);

    return () => clearInterval(progressInterval);
  }, [isAutoRotating]);

  const handleManualRotate = () => {
    // Reset progress and rotate
    setProgress(0);
    setQuoteIndex(current => (current + 1) % MOTIVATIONAL_QUOTES.length);
    
    // Pause auto-rotation for a moment to give user control
    setIsAutoRotating(false);
    setTimeout(() => setIsAutoRotating(true), 3000);
  };

  return (
    <Card className="relative p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200/50 overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-semibold text-slate-900 mb-3">Remember Why You Started</h3>
          <AnimatePresence mode="wait">
            <motion.p
              key={quoteIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-slate-700 italic text-sm leading-relaxed"
            >
              "{MOTIVATIONAL_QUOTES[quoteIndex]}"
            </motion.p>
          </AnimatePresence>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={handleManualRotate}
          className="text-slate-500 hover:bg-slate-200/50 hover:text-slate-700 flex-shrink-0"
          aria-label="Get new motivational quote"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>
      
      {/* Progress bar at the bottom */}
      <div className="mt-4">
        <Progress 
          value={progress} 
          className="h-1 bg-blue-200/50" 
          style={{ 
            '--progress-background': 'linear-gradient(to right, #3b82f6, #6366f1)' 
          }}
        />
      </div>
    </Card>
  );
}