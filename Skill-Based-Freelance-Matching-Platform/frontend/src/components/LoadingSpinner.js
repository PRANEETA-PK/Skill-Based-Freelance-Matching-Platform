 // frontend/src/components/LoadingSpinner.js
import React from 'react';
import { motion } from 'framer-motion';

const LoadingSpinner = ({ size = 40, color = 'var(--primary)' }) => {
  return (
    <div className="spinner-container">
      <motion.div
        className="spinner"
        style={{ 
          width: size, 
          height: size,
          borderTopColor: color 
        }}
        animate={{ rotate: 360 }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: "linear"
        }}
      />
    </div>
  );
};

export default LoadingSpinner;
