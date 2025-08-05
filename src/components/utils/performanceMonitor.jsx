// Performance Monitoring & Analytics
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      pageLoadTime: 0,
      timeToInteractive: 0,
      firstContentfulPaint: 0,
      largestContentfulPaint: 0,
      cumulativeLayoutShift: 0,
      firstInputDelay: 0
    };
    
    this.userBehavior = {
      sessionStart: Date.now(),
      interactions: [],
      featureUsage: {},
      errors: []
    };
    
    this.initializePerformanceObserver();
    this.initializeErrorTracking();
  }

  initializePerformanceObserver() {
    // Core Web Vitals monitoring
    if ('PerformanceObserver' in window) {
      // Largest Contentful Paint
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          this.metrics.largestContentfulPaint = entry.startTime;
        }
      }).observe({ entryTypes: ['largest-contentful-paint'] });

      // First Input Delay
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          this.metrics.firstInputDelay = entry.processingStart - entry.startTime;
        }
      }).observe({ entryTypes: ['first-input'] });

      // Cumulative Layout Shift
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (!entry.hadRecentInput) {
            this.metrics.cumulativeLayoutShift += entry.value;
          }
        }
      }).observe({ entryTypes: ['layout-shift'] });

      // Navigation timing
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          this.metrics.pageLoadTime = entry.loadEventEnd - entry.startTime;
          this.metrics.timeToInteractive = entry.domInteractive - entry.startTime;
          this.metrics.firstContentfulPaint = entry.firstContentfulPaint;
        }
      }).observe({ entryTypes: ['navigation'] });
    }
  }

  initializeErrorTracking() {
    // Global error handler
    window.addEventListener('error', (event) => {
      this.trackError({
        type: 'javascript',
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        stack: event.error?.stack,
        timestamp: new Date().toISOString()
      });
    });

    // Promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.trackError({
        type: 'promise',
        message: event.reason?.message || 'Unhandled promise rejection',
        stack: event.reason?.stack,
        timestamp: new Date().toISOString()
      });
    });
  }

  trackError(error) {
    this.userBehavior.errors.push(error);
    
    // Send critical errors immediately
    if (this.isCriticalError(error)) {
      this.sendErrorReport(error);
    }
  }

  isCriticalError(error) {
    const criticalPatterns = [
      'network error',
      'authentication failed',
      'data sync failed',
      'database error'
    ];
    
    return criticalPatterns.some(pattern => 
      error.message?.toLowerCase().includes(pattern)
    );
  }

  trackUserInteraction(action, element, additionalData = {}) {
    const interaction = {
      action,
      element,
      timestamp: Date.now(),
      url: window.location.pathname,
      ...additionalData
    };
    
    this.userBehavior.interactions.push(interaction);
    
    // Track feature usage
    this.trackFeatureUsage(action);
  }

  trackFeatureUsage(feature) {
    if (!this.userBehavior.featureUsage[feature]) {
      this.userBehavior.featureUsage[feature] = 0;
    }
    this.userBehavior.featureUsage[feature]++;
  }

  trackPageView(pageName) {
    this.trackUserInteraction('page_view', pageName, {
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    });
  }

  getPerformanceScore() {
    const weights = {
      largestContentfulPaint: 0.25,
      firstInputDelay: 0.25,
      cumulativeLayoutShift: 0.25,
      timeToInteractive: 0.25
    };
    
    const scores = {
      largestContentfulPaint: this.calculateLCPScore(this.metrics.largestContentfulPaint),
      firstInputDelay: this.calculateFIDScore(this.metrics.firstInputDelay),
      cumulativeLayoutShift: this.calculateCLSScore(this.metrics.cumulativeLayoutShift),
      timeToInteractive: this.calculateTTIScore(this.metrics.timeToInteractive)
    };
    
    return Object.entries(weights).reduce((total, [metric, weight]) => {
      return total + (scores[metric] * weight);
    }, 0);
  }

  calculateLCPScore(lcp) {
    if (lcp <= 2500) return 100;
    if (lcp <= 4000) return 50;
    return 0;
  }

  calculateFIDScore(fid) {
    if (fid <= 100) return 100;
    if (fid <= 300) return 50;
    return 0;
  }

  calculateCLSScore(cls) {
    if (cls <= 0.1) return 100;
    if (cls <= 0.25) return 50;
    return 0;
  }

  calculateTTIScore(tti) {
    if (tti <= 3000) return 100;
    if (tti <= 5000) return 50;
    return 0;
  }

  generatePerformanceReport() {
    return {
      metrics: this.metrics,
      score: this.getPerformanceScore(),
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      connection: this.getConnectionInfo()
    };
  }

  getConnectionInfo() {
    if ('connection' in navigator) {
      const connection = navigator.connection;
      return {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData
      };
    }
    return null;
  }

  generateUserBehaviorReport() {
    const sessionDuration = Date.now() - this.userBehavior.sessionStart;
    
    return {
      sessionDuration,
      totalInteractions: this.userBehavior.interactions.length,
      featureUsage: this.userBehavior.featureUsage,
      errorCount: this.userBehavior.errors.length,
      mostUsedFeatures: this.getMostUsedFeatures(),
      timestamp: new Date().toISOString()
    };
  }

  getMostUsedFeatures() {
    return Object.entries(this.userBehavior.featureUsage)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([feature, count]) => ({ feature, count }));
  }

  async sendErrorReport(error) {
    try {
      // In a real app, this would send to your analytics service
      console.error('Critical error reported:', error);
      
      // Store locally for later analysis
      const errorReports = JSON.parse(localStorage.getItem('errorReports') || '[]');
      errorReports.push(error);
      localStorage.setItem('errorReports', JSON.stringify(errorReports.slice(-50))); // Keep last 50 errors
    } catch (e) {
      console.error('Failed to send error report:', e);
    }
  }

  async sendAnalytics() {
    try {
      const report = {
        performance: this.generatePerformanceReport(),
        userBehavior: this.generateUserBehaviorReport(),
        errors: this.userBehavior.errors
      };
      
      // In a real app, this would send to your analytics service
      console.log('Analytics report:', report);
      
      // Store locally for development
      localStorage.setItem('analyticsReport', JSON.stringify(report));
      
      // Reset behavior tracking after sending
      this.userBehavior.interactions = [];
      this.userBehavior.errors = [];
    } catch (error) {
      console.error('Failed to send analytics:', error);
    }
  }

  // Method to be called periodically
  startPeriodicReporting() {
    // Send analytics every 5 minutes
    setInterval(() => {
      this.sendAnalytics();
    }, 5 * 60 * 1000);
    
    // Send on page unload
    window.addEventListener('beforeunload', () => {
      this.sendAnalytics();
    });
  }
}

// Initialize global performance monitor
export const performanceMonitor = new PerformanceMonitor();

// Helper functions for components
export const trackInteraction = (action, element, data) => {
  performanceMonitor.trackUserInteraction(action, element, data);
};

export const trackPageView = (pageName) => {
  performanceMonitor.trackPageView(pageName);
};

export const trackError = (error) => {
  performanceMonitor.trackError(error);
};

export const getPerformanceMetrics = () => {
  return performanceMonitor.generatePerformanceReport();
};