import React, { useState, useEffect, useRef } from 'react';

// Optimized StreakTimer with reduced re-renders
const StyledDuration = ({ milliseconds }) => {
  if (milliseconds < 0) return <span className="text-2xl font-semibold">0 sec</span>;

  const totalSeconds = Math.floor(milliseconds / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  // Format similar to the "Best" streak display
  if (days > 0) {
    if (hours > 0) {
      return <span className="text-2xl font-semibold">{days} day{days !== 1 ? 's' : ''}, {hours} hr{hours !== 1 ? 's' : ''}</span>;
    }
    return <span className="text-2xl font-semibold">{days} day{days !== 1 ? 's' : ''}</span>;
  }
  
  if (hours > 0) {
    if (minutes > 0) {
      return <span className="text-2xl font-semibold">{hours} hr{hours !== 1 ? 's' : ''}, {minutes} min{minutes !== 1 ? 's' : ''}</span>;
    }
    return <span className="text-2xl font-semibold">{hours} hr{hours !== 1 ? 's' : ''}</span>;
  }
  
  if (minutes > 0) {
    return <span className="text-2xl font-semibold">{minutes} min{minutes !== 1 ? 's' : ''}</span>;
  }
  
  return <span className="text-2xl font-semibold">{totalSeconds} sec{totalSeconds !== 1 ? 's' : ''}</span>;
};

export default function StreakTimer({ startTime }) {
  const [duration, setDuration] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!startTime) {
      setDuration(0);
      return;
    }

    const updateDuration = () => {
      const start = new Date(startTime).getTime();
      const now = new Date().getTime();
      const newDuration = now - start;
      setDuration(newDuration > 0 ? newDuration : 0);
    };

    updateDuration(); // Initial update
    
    // Use a longer interval (60 seconds) for better performance for non-quitters
    // Most streak times are measured in hours/days, so second-by-second updates aren't necessary
    intervalRef.current = setInterval(updateDuration, 60000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [startTime]);

  return <StyledDuration milliseconds={duration} />;
}