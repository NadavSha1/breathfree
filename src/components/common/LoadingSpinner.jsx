import React from 'react';
import { motion } from 'framer-motion';

const LoadingSpinner = ({ 
  size = 'md', 
  color = 'primary', 
  text = null, 
  fullScreen = false 
}) => {
  const sizes = {
    xs: 'w-4 h-4',
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const colors = {
    primary: 'border-blue-600',
    success: 'border-green-600',
    warning: 'border-orange-600',
    error: 'border-red-600',
    neutral: 'border-gray-600'
  };

  const spinnerClass = `${sizes[size]} ${colors[color]} border-2 border-t-transparent rounded-full animate-spin`;

  const spinner = (
    <div className={fullScreen ? 'fixed inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50' : 'flex items-center justify-center'}>
      <div className={fullScreen ? 'text-center' : 'flex items-center gap-3'}>
        <div className={spinnerClass}></div>
        {text && (
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`text-gray-600 ${fullScreen ? 'mt-4' : ''}`}
          >
            {text}
          </motion.p>
        )}
      </div>
    </div>
  );

  return spinner;
};

export default LoadingSpinner;