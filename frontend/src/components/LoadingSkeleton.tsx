'use client';

import { motion } from 'framer-motion';

interface LoadingSkeletonProps {
  className?: string;
  variant?: 'card' | 'text' | 'circle' | 'chart';
  count?: number;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ 
  className = '', 
  variant = 'card',
  count = 1 
}) => {
  const shimmerVariants = {
    initial: { x: '-100%' },
    animate: { 
      x: '100%',
      transition: {
        repeat: Infinity,
        duration: 1.5,
        ease: 'linear'
      }
    }
  };

  const getSkeletonClass = () => {
    switch (variant) {
      case 'card':
        return 'h-32 w-full rounded-lg';
      case 'text':
        return 'h-4 w-3/4 rounded';
      case 'circle':
        return 'h-12 w-12 rounded-full';
      case 'chart':
        return 'h-80 w-full rounded-lg';
      default:
        return 'h-4 w-full rounded';
    }
  };

  const skeletons = Array.from({ length: count }, (_, index) => (
    <motion.div
      key={index}
      className={`bg-gray-800/50 relative overflow-hidden ${getSkeletonClass()} ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.1 }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-700/30 to-transparent"
        variants={shimmerVariants}
        initial="initial"
        animate="animate"
      />
    </motion.div>
  ));

  return count === 1 ? skeletons[0] : <div className="space-y-4">{skeletons}</div>;
};

export default LoadingSkeleton;