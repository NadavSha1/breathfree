import React, { useState, useEffect, useRef } from 'react';

const LiveQuitTimer = ({ startTime }) => {
  const [duration, setDuration] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!startTime) {
      setDuration(0);
      return;
    }

    const updateDuration = () => {
      const start = new Date(startTime).getTime();
      const now = Date.now();
      const newDuration = now - start;
      setDuration(newDuration > 0 ? newDuration : 0);
    };

    updateDuration(); // Initial update
    
    // Update every second for live counter
    intervalRef.current = setInterval(updateDuration, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [startTime]);

  const formatDuration = (milliseconds) => {
    if (milliseconds < 0) return "0 seconds";

    const totalSeconds = Math.floor(milliseconds / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const totalDays = Math.floor(totalHours / 24);
    const totalMonths = Math.floor(totalDays / 30);
    const totalYears = Math.floor(totalDays / 365);

    const seconds = totalSeconds % 60;
    const minutes = totalMinutes % 60;
    const hours = totalHours % 24;
    const days = totalDays % 30;
    const months = totalMonths % 12;

    // < 1 minute: Show seconds only
    if (totalMinutes < 1) {
      return `${totalSeconds} second${totalSeconds !== 1 ? 's' : ''}`;
    }
    
    // 1 min ≤ t < 1 hour: Show minutes and seconds
    if (totalHours < 1) {
      return `${totalMinutes} minute${totalMinutes !== 1 ? 's' : ''} and ${seconds} second${seconds !== 1 ? 's' : ''}`;
    }
    
    // 1 hour ≤ t < 1 day: Show hours and minutes
    if (totalDays < 1) {
      return `${totalHours} hour${totalHours !== 1 ? 's' : ''} and ${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
    
    // 1 day ≤ t < 7 days: Show days and hours
    if (totalDays < 7) {
      return `${totalDays} day${totalDays !== 1 ? 's' : ''} and ${hours} hour${hours !== 1 ? 's' : ''}`;
    }
    
    // 7 days ≤ t < 30 days: Show days only
    if (totalDays < 30) {
      return `${totalDays} day${totalDays !== 1 ? 's' : ''}`;
    }
    
    // 30 days ≤ t < 1 year: Use months and days
    if (totalDays < 365) {
      const remainingDays = totalDays % 30;
      if (remainingDays === 0) {
        return `${totalMonths} month${totalMonths !== 1 ? 's' : ''}`;
      }
      return `${totalMonths} month${totalMonths !== 1 ? 's' : ''} and ${remainingDays} day${remainingDays !== 1 ? 's' : ''}`;
    }
    
    // ≥ 1 year: Use years and months, round down days
    if (months === 0) {
      return `${totalYears} year${totalYears !== 1 ? 's' : ''}`;
    }
    return `${totalYears} year${totalYears !== 1 ? 's' : ''} and ${months} month${months !== 1 ? 's' : ''}`;
  };

  return (
    <span className="text-2xl md:text-3xl font-bold text-white">
      {formatDuration(duration)}
    </span>
  );
};

export default LiveQuitTimer;