'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, AlertTriangle, BarChart3, Shield, Activity, RefreshCw } from 'lucide-react';
import { SeverityLevel } from '@/types/fraud';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorBoundary from './ErrorBoundary';

interface MetricCardProps {
  title: string;
  value: number;
  previousValue: number;
  format: 'number' | 'currency' | 'percentage';
  icon: React.ReactNode;
  color: 'red' | 'yellow' | 'green' | 'cyan' | 'blue';
  suffix?: string;
}

interface AnimatedCounterProps {
  value: number;
  format: 'number' | 'currency' | 'percentage';
  duration?: number;
  suffix?: string;
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ 
  value, 
  format, 
  duration = 2000,
  suffix = '' 
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = Math.floor(easeOutQuart * value);
      
      setDisplayValue(currentValue);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [value, duration]);

  const formatValue = (val: number): string => {
    switch (format) {
      case 'currency':
        if (val >= 10000000) { // 1 crore
          return `₹${(val / 10000000).toFixed(1)}Cr`;
        } else if (val >= 100000) { // 1 lakh
          return `₹${(val / 100000).toFixed(1)}L`;
        } else if (val >= 1000) { // 1 thousand
          return `₹${(val / 1000).toFixed(1)}K`;
        }
        return `₹${val.toLocaleString()}`;
      case 'percentage':
        return `${val.toFixed(1)}%`;
      case 'number':
      default:
        if (val >= 1000000) {
          return `${(val / 1000000).toFixed(1)}M`;
        } else if (val >= 1000) {
          return `${(val / 1000).toFixed(1)}K`;
        }
        return val.toLocaleString();
    }
  };

  return (
    <span className="text-2xl font-bold text-white">
      {formatValue(displayValue)}{suffix}
    </span>
  );
};

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  previousValue,
  format,
  icon,
  color,
  suffix
}) => {
  const change = previousValue > 0 ? ((value - previousValue) / previousValue) * 100 : 0;
  const isPositive = change > 0;
  const isNegative = change < 0;

  const colorClasses = {
    red: {
      icon: 'bg-red-500/20 text-red-400',
      trend: isPositive ? 'text-red-400' : 'text-green-400'
    },
    yellow: {
      icon: 'bg-yellow-500/20 text-yellow-400',
      trend: isPositive ? 'text-yellow-400' : 'text-green-400'
    },
    green: {
      icon: 'bg-green-500/20 text-green-400',
      trend: isPositive ? 'text-green-400' : 'text-red-400'
    },
    cyan: {
      icon: 'bg-cyan-500/20 text-cyan-400',
      trend: isPositive ? 'text-cyan-400' : 'text-red-400'
    },
    blue: {
      icon: 'bg-blue-500/20 text-blue-400',
      trend: isPositive ? 'text-blue-400' : 'text-red-400'
    }
  };

  const trendIcon = isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : 
                   isNegative ? <TrendingDown className="w-4 h-4 mr-1" /> : 
                   <Activity className="w-4 h-4 mr-1" />;

  const trendText = Math.abs(change) < 0.1 ? 'No change' : 
                   `${isPositive ? '+' : ''}${change.toFixed(1)}% from last week`;

  return (
    <motion.div 
      className="card-cyber group relative overflow-hidden"
      whileHover={{ 
        scale: 1.02,
        boxShadow: "0 0 30px rgba(6, 182, 212, 0.2)"
      }}
      transition={{ duration: 0.3 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Hover glow effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 opacity-0"
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
      
      <div className="flex items-center justify-between relative z-10">
        <div className="flex-1">
          <motion.p 
            className="text-gray-400 text-sm mb-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {title}
          </motion.p>
          <AnimatedCounter 
            value={value} 
            format={format} 
            suffix={suffix}
          />
          <motion.p 
            className={`text-sm flex items-center mt-2 ${colorClasses[color].trend}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <motion.span
              animate={{ 
                rotate: isPositive ? [0, 5, 0] : isNegative ? [0, -5, 0] : 0
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              {trendIcon}
            </motion.span>
            {trendText}
          </motion.p>
        </div>
        <motion.div 
          className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[color].icon} relative`}
          whileHover={{ 
            scale: 1.1,
            rotate: 5
          }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            {icon}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export const MetricsCards: React.FC = () => {
  const [metrics, setMetrics] = useState({
    totalIncidents: 0,
    activeHotspots: 0,
    preventedLoss: 0,
    detectionRate: 0,
    criticalAlerts: 0,
    riskScore: 0
  });

  const [previousMetrics] = useState({
    totalIncidents: 1247,
    activeHotspots: 23,
    preventedLoss: 2400000,
    detectionRate: 94.7,
    criticalAlerts: 8,
    riskScore: 7.2
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/dashboard/metrics');
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const apiData = result.data;
          // Transform API data to component format
          setMetrics({
            totalIncidents: apiData.totalIncidents.count,
            activeHotspots: apiData.activeHotspots.count,
            preventedLoss: apiData.totalAmount.amount,
            detectionRate: apiData.detectionRate,
            criticalAlerts: apiData.activeAlerts.critical,
            riskScore: Math.min(10, Math.max(0, apiData.averageIncidentValue / 10000)) // Convert to 0-10 scale
          });
        } else {
          setError(result.message || 'Failed to load metrics');
        }
      } else {
        setError(`HTTP error: ${response.status}`);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Simulate loading delay for animation effect
    const timer = setTimeout(fetchMetrics, 500);
    return () => clearTimeout(timer);
  }, []);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: index * 0.1,
        duration: 0.5,
        ease: "easeOut"
      }
    })
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <LoadingSkeleton key={index} variant="card" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="col-span-full">
        <div className="card-cyber text-center py-8">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Failed to Load Metrics</h3>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={fetchMetrics}
            className="flex items-center space-x-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <motion.div
          custom={0}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <MetricCard
            title="Total Incidents"
            value={metrics.totalIncidents}
            previousValue={previousMetrics.totalIncidents}
            format="number"
            icon={<AlertTriangle className="w-6 h-6" />}
            color="red"
          />
        </motion.div>
      
      <motion.div
        custom={1}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <MetricCard
          title="Active Hotspots"
          value={metrics.activeHotspots}
          previousValue={previousMetrics.activeHotspots}
          format="number"
          icon={<BarChart3 className="w-6 h-6" />}
          color="yellow"
        />
      </motion.div>
      
      <motion.div
        custom={2}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <MetricCard
          title="Prevented Loss"
          value={metrics.preventedLoss}
          previousValue={previousMetrics.preventedLoss}
          format="currency"
          icon={<Shield className="w-6 h-6" />}
          color="green"
        />
      </motion.div>
      
      <motion.div
        custom={3}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <MetricCard
          title="Detection Rate"
          value={metrics.detectionRate}
          previousValue={previousMetrics.detectionRate}
          format="percentage"
          icon={<Activity className="w-6 h-6" />}
          color="cyan"
        />
      </motion.div>
      
      <motion.div
        custom={4}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <MetricCard
          title="Critical Alerts"
          value={metrics.criticalAlerts}
          previousValue={previousMetrics.criticalAlerts}
          format="number"
          icon={<AlertTriangle className="w-6 h-6" />}
          color="red"
        />
      </motion.div>
      
      <motion.div
        custom={5}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <MetricCard
          title="Risk Score"
          value={metrics.riskScore}
          previousValue={previousMetrics.riskScore}
          format="number"
          icon={<BarChart3 className="w-6 h-6" />}
          color="blue"
          suffix="/10"
        />
        </motion.div>
      </div>
    </ErrorBoundary>
  );
};

export default MetricsCards;