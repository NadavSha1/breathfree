import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/api/entities';

const UserContext = createContext({
  user: null,
  loading: true,
  error: null,
  isOfflineMode: false,
  refetchUser: () => {}
});

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const fetchUser = async (isRetry = false) => {
    if (!isRetry) {
      setLoading(true);
    }
    setError(null);
    
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      setRetryCount(0);
      setIsOfflineMode(false);
    } catch (err) {
      console.error('User fetch error:', err);
      
      // Handle authentication errors (403/401) - these are normal when not logged in
      if (err?.response?.status === 403 || err?.response?.status === 401 || 
          err?.message?.includes('403') || err?.message?.includes('401')) {
        setUser(null);
        setError(null);
        setIsOfflineMode(false);
        setLoading(false);
        return;
      }
      
      // Handle database/server errors with limited retries
      if (err?.response?.status === 500 || 
          err?.message?.includes('500') ||
          err?.message?.includes('ServerSelectionTimeoutError') ||
          err?.message?.includes('No replica set members')) {
        
        if (retryCount < 1) {
          setRetryCount(prev => prev + 1);
          setTimeout(() => fetchUser(true), 2000);
          return;
        } else {
          // Enter offline mode after failed retries
          setIsOfflineMode(true);
          setUser({ 
            id: 'offline-demo',
            email: 'demo@breathefree.app',
            full_name: 'Demo User',
            onboarding_completed: true,
            daily_limit: 15,
            cigarettes_per_day_before: 20,
            cost_per_pack: 12,
            cigarettes_per_pack: 20,
            currency: 'USD',
            journey_start_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            age: 30,
            smoking_years: 10
          });
          setError(null);
        }
      } else {
        setError(err);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const refetchUser = () => {
    setRetryCount(0);
    setIsOfflineMode(false);
    fetchUser();
  };

  const value = { user, loading, error, isOfflineMode, refetchUser };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  return useContext(UserContext);
}