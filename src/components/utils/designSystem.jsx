// Design System Constants and Utilities
export const COLORS = {
  // Primary Colors - Calming Blues
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a'
  },
  
  // Success Colors - Healthy Greens
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d'
  },
  
  // Warning Colors - Soft Oranges
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f'
  },
  
  // Error Colors - Muted Reds
  error: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d'
  },
  
  // Neutral Colors - Supporting Grays
  neutral: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a'
  }
};

export const GRADIENTS = {
  primary: 'from-blue-500 to-blue-600',
  success: 'from-green-500 to-green-600',
  warning: 'from-orange-500 to-orange-600',
  error: 'from-red-500 to-red-600',
  wellness: 'from-green-400 to-blue-500',
  achievement: 'from-purple-500 to-pink-500',
  calm: 'from-blue-50 to-green-50'
};

export const TYPOGRAPHY = {
  fontFamily: {
    sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
    mono: ['Fira Code', 'monospace']
  },
  
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem',
    '6xl': '3.75rem'
  },
  
  fontWeight: {
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700'
  },
  
  lineHeight: {
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',
    relaxed: '1.625',
    loose: '2'
  }
};

export const SPACING = {
  0: '0',
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  8: '2rem',
  10: '2.5rem',
  12: '3rem',
  16: '4rem',
  20: '5rem',
  24: '6rem',
  32: '8rem'
};

export const BREAKPOINTS = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px'
};

export const SHADOWS = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
  wellness: '0 4px 20px rgba(34, 197, 94, 0.15)',
  achievement: '0 4px 20px rgba(168, 85, 247, 0.15)'
};

export const ANIMATIONS = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms'
  },
  
  easing: {
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
  }
};

export const COMPONENT_VARIANTS = {
  button: {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500',
    success: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500',
    warning: 'bg-orange-600 text-white hover:bg-orange-700 focus:ring-orange-500',
    error: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    ghost: 'text-gray-600 hover:bg-gray-100 focus:ring-gray-500'
  },
  
  card: {
    default: 'bg-white border border-gray-200 rounded-lg shadow-sm',
    wellness: 'bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 rounded-lg shadow-sm',
    achievement: 'bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg shadow-sm',
    warning: 'bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 rounded-lg shadow-sm',
    error: 'bg-gradient-to-br from-red-50 to-pink-50 border border-red-200 rounded-lg shadow-sm'
  }
};

// Utility functions for design consistency
export const getColorScheme = (type, intensity = 500) => {
  const colorMap = {
    primary: COLORS.primary,
    success: COLORS.success,
    warning: COLORS.warning,
    error: COLORS.error,
    neutral: COLORS.neutral
  };
  
  return colorMap[type]?.[intensity] || COLORS.neutral[intensity];
};

export const getStatusColor = (status) => {
  const statusColors = {
    success: COLORS.success[500],
    warning: COLORS.warning[500],
    error: COLORS.error[500],
    info: COLORS.primary[500],
    neutral: COLORS.neutral[500]
  };
  
  return statusColors[status] || statusColors.neutral;
};

export const getResponsiveValue = (values, breakpoint) => {
  const breakpointOrder = ['sm', 'md', 'lg', 'xl', '2xl'];
  const currentIndex = breakpointOrder.indexOf(breakpoint);
  
  for (let i = currentIndex; i >= 0; i--) {
    const bp = breakpointOrder[i];
    if (values[bp]) return values[bp];
  }
  
  return values.base || values.default;
};

export const createResponsiveStyles = (property, values) => {
  let styles = '';
  
  if (values.base || values.default) {
    styles += `${property}: ${values.base || values.default}; `;
  }
  
  Object.entries(BREAKPOINTS).forEach(([breakpoint, size]) => {
    if (values[breakpoint]) {
      styles += `@media (min-width: ${size}) { ${property}: ${values[breakpoint]}; } `;
    }
  });
  
  return styles;
};

// Component-specific design tokens
export const COMPONENT_TOKENS = {
  button: {
    height: {
      sm: '2rem',
      md: '2.5rem',
      lg: '3rem'
    },
    padding: {
      sm: '0.5rem 1rem',
      md: '0.75rem 1.5rem',
      lg: '1rem 2rem'
    },
    fontSize: {
      sm: TYPOGRAPHY.fontSize.sm,
      md: TYPOGRAPHY.fontSize.base,
      lg: TYPOGRAPHY.fontSize.lg
    }
  },
  
  input: {
    height: {
      sm: '2rem',
      md: '2.5rem',
      lg: '3rem'
    },
    padding: {
      sm: '0.5rem',
      md: '0.75rem',
      lg: '1rem'
    },
    borderRadius: {
      sm: '0.25rem',
      md: '0.375rem',
      lg: '0.5rem'
    }
  },
  
  card: {
    padding: {
      sm: '1rem',
      md: '1.5rem',
      lg: '2rem'
    },
    borderRadius: {
      sm: '0.5rem',
      md: '0.75rem',
      lg: '1rem'
    }
  }
};

// Accessibility utilities
export const ACCESSIBILITY = {
  focusRing: 'focus:outline-none focus:ring-2 focus:ring-offset-2',
  srOnly: 'sr-only',
  skipLink: 'sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 bg-white p-2 z-50',
  
  // Color contrast utilities
  getContrastColor: (backgroundColor) => {
    // Simple contrast calculation - in production, use a proper library
    const rgb = backgroundColor.replace('#', '').match(/.{2}/g);
    const [r, g, b] = rgb.map(hex => parseInt(hex, 16));
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? COLORS.neutral[900] : COLORS.neutral[50];
  },
  
  // Touch target sizes for mobile
  touchTarget: {
    minimum: '44px',
    recommended: '48px'
  }
};

// Motion and animation presets
export const MOTION_PRESETS = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 }
  },
  
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  },
  
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 }
  },
  
  scale: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 }
  },
  
  bounce: {
    initial: { opacity: 0, scale: 0.3 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: { type: 'spring', stiffness: 300, damping: 20 }
    },
    exit: { opacity: 0, scale: 0.3 }
  }
};