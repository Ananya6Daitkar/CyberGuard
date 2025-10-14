'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorBoundary from './ErrorBoundary';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { FraudType } from '@/types/fraud';

interface TrendData {
  month: string;
  count: number;
  amount: number;
  displayMonth: string;
}

interface TypeData {
  type: string;
  count: number;
  percentage: number;
  color: string;
}

interface StateData {
  state: string;
  count: number;
  percentage: number;
  [key: string]: any;
}

const FRAUD_TYPE_COLORS = {
  [FraudType.ATM]: '#ef4444',
  [FraudType.UPI]: '#f59e0b',
  [FraudType.CARD]: '#8b5cf6',
  [FraudType.NET_BANKING]: '#06b6d4'
};

const CHART_COLORS = ['#06b6d4', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981', '#f97316'];

const CustomTooltip = ({ active, payload, label, formatter }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-800 border border-cyan-500/30 rounded-lg p-3 shadow-lg">
        <p className="text-cyan-400 font-medium mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-white text-sm">
            <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: entry.color }}></span>
            {entry.name}: {formatter ? formatter(entry.value, entry.name) : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const FraudTrendChart: React.FC = () => {
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrendData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/dashboard/trends');
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const apiData = result.data;
          const formattedData = apiData.overallTrend.map((item: any) => ({
            ...item,
            displayMonth: new Date(item.month + '-01').toLocaleDateString('en-US', { 
              month: 'short', 
              year: '2-digit' 
            })
          }));
          setTrendData(formattedData);
        } else {
          setError(result.message || 'Failed to load trend data');
        }
      } else {
        setError(`HTTP error: ${response.status}`);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load trend data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrendData();
  }, []);

  const formatCurrency = (value: number) => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
    return `₹${value}`;
  };

  if (loading) {
    return (
      <motion.div 
        className="card-cyber"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h3 className="text-lg font-semibold text-white mb-4">Fraud Trends Over Time</h3>
        <LoadingSkeleton variant="chart" />
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div 
        className="card-cyber"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h3 className="text-lg font-semibold text-white mb-4">Fraud Trends Over Time</h3>
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">{error}</p>
            <button
              onClick={fetchTrendData}
              className="flex items-center space-x-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="card-cyber"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      whileHover={{ 
        boxShadow: "0 0 25px rgba(6, 182, 212, 0.15)"
      }}
    >
      <motion.h3 
        className="text-lg font-semibold text-white mb-4"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
      >
        Fraud Trends Over Time
      </motion.h3>
      <motion.div 
        className="h-80"
        data-testid="incidents-chart"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="displayMonth" 
              stroke="#9ca3af"
              fontSize={12}
            />
            <YAxis 
              yAxisId="count"
              orientation="left"
              stroke="#06b6d4"
              fontSize={12}
            />
            <YAxis 
              yAxisId="amount"
              orientation="right"
              stroke="#f59e0b"
              fontSize={12}
              tickFormatter={formatCurrency}
            />
            <Tooltip 
              content={<CustomTooltip formatter={(value: number, name: string) => 
                name === 'amount' ? formatCurrency(value) : value.toLocaleString()
              } />}
            />
            <Legend />
            <Line
              yAxisId="count"
              type="monotone"
              dataKey="count"
              stroke="#06b6d4"
              strokeWidth={3}
              dot={{ fill: '#06b6d4', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#06b6d4', strokeWidth: 2 }}
              name="Incident Count"
            />
            <Line
              yAxisId="amount"
              type="monotone"
              dataKey="amount"
              stroke="#f59e0b"
              strokeWidth={3}
              dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2 }}
              name="Total Amount"
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </motion.div>
  );
};

const FraudTypeChart: React.FC = () => {
  const [typeData, setTypeData] = useState<TypeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTypeData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/dashboard/trends');
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const apiData = result.data;
          // Extract fraud type data from fraud type trends
          const fraudTypeTrends = apiData.fraudTypeTrends || [];
          const typeData = fraudTypeTrends.map((trend: any) => {
            const totalCount = trend.data.reduce((sum: number, item: any) => sum + item.count, 0);
            return {
              type: trend.type.replace('_', ' '),
              count: totalCount,
              color: FRAUD_TYPE_COLORS[trend.type as FraudType]
            };
          });

          const total = typeData.reduce((sum: number, item: any) => sum + item.count, 0);
          const formattedData = typeData.map((item: any) => ({
            ...item,
            percentage: total > 0 ? (item.count / total) * 100 : 0
          }));

          setTypeData(formattedData);
        } else {
          setError(result.message || 'Failed to load fraud type data');
        }
      } else {
        setError(`HTTP error: ${response.status}`);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load fraud type data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTypeData();
  }, []);

  if (loading) {
    return (
      <div className="card-cyber">
        <h3 className="text-lg font-semibold text-white mb-4">Fraud Types Distribution</h3>
        <LoadingSkeleton variant="chart" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-cyber">
        <h3 className="text-lg font-semibold text-white mb-4">Fraud Types Distribution</h3>
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">{error}</p>
            <button
              onClick={fetchTypeData}
              className="flex items-center space-x-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-cyber">
      <h3 className="text-lg font-semibold text-white mb-4">Fraud Types Distribution</h3>
      <div className="h-80" data-testid="types-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={typeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="type" 
              stroke="#9ca3af"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis stroke="#9ca3af" fontSize={12} />
            <Tooltip 
              content={<CustomTooltip formatter={(value: number) => value.toLocaleString()} />}
            />
            <Bar 
              dataKey="count" 
              name="Incidents"
              radius={[4, 4, 0, 0]}
            >
              {typeData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const GeographicDistributionChart: React.FC = () => {
  const [stateData, setStateData] = useState<StateData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStateData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/dashboard/trends');
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const apiData = result.data;
          // Extract geographic data from trends API response
          const geographicTrends = apiData.geographicTrends || [];
          const total = geographicTrends.reduce((sum: number, item: any) => sum + item.count, 0);
          
          // Get top 8 states by incident count
          const formattedData = geographicTrends
            .slice(0, 8)
            .map((item: any) => ({
              state: item.state.length > 12 ? item.state.substring(0, 12) + '...' : item.state,
              count: item.count,
              percentage: total > 0 ? (item.count / total) * 100 : 0
            }));

          setStateData(formattedData);
        } else {
          setError(result.message || 'Failed to load geographic data');
        }
      } else {
        setError(`HTTP error: ${response.status}`);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load geographic data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStateData();
  }, []);

  if (loading) {
    return (
      <div className="card-cyber">
        <h3 className="text-lg font-semibold text-white mb-4">Geographic Distribution</h3>
        <LoadingSkeleton variant="chart" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-cyber">
        <h3 className="text-lg font-semibold text-white mb-4">Geographic Distribution</h3>
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">{error}</p>
            <button
              onClick={fetchStateData}
              className="flex items-center space-x-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-cyber">
      <h3 className="text-lg font-semibold text-white mb-4">Geographic Distribution</h3>
      <div className="h-80" data-testid="geographic-chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={stateData}
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={40}
              paddingAngle={2}
              dataKey="count"
              nameKey="state"
            >
              {stateData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip 
              content={<CustomTooltip formatter={(value: number, name: string) => 
                `${value.toLocaleString()} incidents (${((value / stateData.reduce((sum, item) => sum + item.count, 0)) * 100).toFixed(1)}%)`
              } />}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              wrapperStyle={{ color: '#9ca3af', fontSize: '12px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const FraudTrendCharts: React.FC = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  return (
    <ErrorBoundary>
      <motion.div 
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div 
          className="lg:col-span-2"
          variants={itemVariants}
        >
          <FraudTrendChart />
        </motion.div>
        <motion.div variants={itemVariants}>
          <FraudTypeChart />
        </motion.div>
        <motion.div variants={itemVariants}>
          <GeographicDistributionChart />
        </motion.div>
      </motion.div>
    </ErrorBoundary>
  );
};

export default FraudTrendCharts;