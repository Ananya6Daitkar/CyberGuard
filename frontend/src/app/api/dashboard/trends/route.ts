import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';
import { mockFraudIncidents, getFraudTrendData } from '../../../../../../data/mockFraudIncidents';
import { FraudType, SeverityLevel } from '@/types/fraud';

// Cache for trends data
let trendsCache: any = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

function calculateTrends(timeRange: string = '12months') {
  const now = new Date();
  let startDate: Date;
  
  switch (timeRange) {
    case '7days':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30days':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case '6months':
      startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
      break;
    case '12months':
    default:
      startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
      break;
  }

  // Filter incidents by time range
  const filteredIncidents = mockFraudIncidents.filter(inc => inc.timestamp >= startDate);

  // Generate time-based trend data
  const trendData = getFraudTrendData(filteredIncidents);

  // Calculate fraud type trends over time
  const fraudTypeTrends = Object.values(FraudType).map(type => {
    const typeData = filteredIncidents
      .filter(inc => inc.type === type)
      .reduce((acc, inc) => {
        const monthKey = `${inc.timestamp.getFullYear()}-${(inc.timestamp.getMonth() + 1).toString().padStart(2, '0')}`;
        if (!acc[monthKey]) {
          acc[monthKey] = { month: monthKey, count: 0, amount: 0 };
        }
        acc[monthKey].count += 1;
        acc[monthKey].amount += inc.amount;
        return acc;
      }, {} as Record<string, { month: string; count: number; amount: number }>);

    return {
      type,
      data: Object.values(typeData).sort((a, b) => a.month.localeCompare(b.month))
    };
  });

  // Calculate severity trends over time
  const severityTrends = Object.values(SeverityLevel).map(severity => {
    const severityData = filteredIncidents
      .filter(inc => inc.severity === severity)
      .reduce((acc, inc) => {
        const monthKey = `${inc.timestamp.getFullYear()}-${(inc.timestamp.getMonth() + 1).toString().padStart(2, '0')}`;
        if (!acc[monthKey]) {
          acc[monthKey] = { month: monthKey, count: 0, amount: 0 };
        }
        acc[monthKey].count += 1;
        acc[monthKey].amount += inc.amount;
        return acc;
      }, {} as Record<string, { month: string; count: number; amount: number }>);

    return {
      severity,
      data: Object.values(severityData).sort((a, b) => a.month.localeCompare(b.month))
    };
  });

  // Calculate geographic trends (top states)
  const geographicTrends = filteredIncidents
    .reduce((acc, inc) => {
      const state = inc.location.state;
      if (!acc[state]) {
        acc[state] = { state, count: 0, amount: 0, trend: 0 };
      }
      acc[state].count += 1;
      acc[state].amount += inc.amount;
      return acc;
    }, {} as Record<string, { state: string; count: number; amount: number; trend: number }>);

  // Calculate trend direction for each state (simplified)
  Object.values(geographicTrends).forEach(stateData => {
    const recentIncidents = filteredIncidents
      .filter(inc => inc.location.state === stateData.state && 
                    inc.timestamp >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000))
      .length;
    const olderIncidents = filteredIncidents
      .filter(inc => inc.location.state === stateData.state && 
                    inc.timestamp < new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000))
      .length;
    
    stateData.trend = recentIncidents - olderIncidents;
  });

  const topStates = Object.values(geographicTrends)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Calculate hourly patterns (for 7-day and 30-day ranges)
  let hourlyPatterns: any = null;
  if (timeRange === '7days' || timeRange === '30days') {
    const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      count: 0,
      amount: 0
    }));

    filteredIncidents.forEach(inc => {
      const hour = inc.timestamp.getHours();
      hourlyData[hour].count += 1;
      hourlyData[hour].amount += inc.amount;
    });

    hourlyPatterns = hourlyData;
  }

  // Calculate day-of-week patterns
  const dayOfWeekData = Array.from({ length: 7 }, (_, day) => ({
    day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day],
    count: 0,
    amount: 0
  }));

  filteredIncidents.forEach(inc => {
    const dayOfWeek = inc.timestamp.getDay();
    dayOfWeekData[dayOfWeek].count += 1;
    dayOfWeekData[dayOfWeek].amount += inc.amount;
  });

  return {
    timeRange,
    totalIncidents: filteredIncidents.length,
    totalAmount: filteredIncidents.reduce((sum, inc) => sum + inc.amount, 0),
    overallTrend: trendData,
    fraudTypeTrends,
    severityTrends,
    geographicTrends: topStates,
    hourlyPatterns,
    dayOfWeekPatterns: dayOfWeekData,
    averageIncidentValue: filteredIncidents.length > 0 
      ? Math.round(filteredIncidents.reduce((sum, inc) => sum + inc.amount, 0) / filteredIncidents.length)
      : 0,
    peakHour: hourlyPatterns 
      ? hourlyPatterns.reduce((max: any, curr: any) => curr.count > max.count ? curr : max).hour
      : null,
    peakDay: dayOfWeekData.reduce((max: any, curr: any) => curr.count > max.count ? curr : max).day,
    lastUpdated: new Date().toISOString()
  };
}

async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || '12months';
    const cacheKey = `trends_${timeRange}`;
    
    const now = Date.now();
    
    // Check cache (use different cache for different time ranges)
    if (trendsCache && trendsCache.timeRange === timeRange && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        data: trendsCache,
        cached: true
      });
    }

    // Validate time range
    const validRanges = ['7days', '30days', '6months', '12months'];
    if (!validRanges.includes(timeRange)) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid time range. Valid options: 7days, 30days, 6months, 12months' 
        },
        { status: 400 }
      );
    }

    // Calculate fresh trends
    const trends = calculateTrends(timeRange);
    
    // Update cache
    trendsCache = trends;
    cacheTimestamp = now;

    return NextResponse.json({
      success: true,
      data: trends,
      cached: false
    });

  } catch (error) {
    console.error('Dashboard trends error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to fetch dashboard trends' 
      },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };