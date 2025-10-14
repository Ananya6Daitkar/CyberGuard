import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

// Simple CSV parser
function parseCSV(csvText: string) {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',');
  
  return lines.slice(1).map(line => {
    const values = line.split(',');
    return {
      timestamp: values[0],
      city: values[1],
      crime_type: values[2],
      amount_stolen: parseInt(values[3]) || 0,
      complainant_lat: parseFloat(values[4]) || 0,
      complainant_lon: parseFloat(values[5]) || 0,
      withdrawal_lat: parseFloat(values[6]) || 0,
      withdrawal_lon: parseFloat(values[7]) || 0
    };
  }).filter(record => record.timestamp && record.city);
}

export async function POST(request: NextRequest) {
  try {
    const { templateId, filters } = await request.json();
    
    // Load CSV data from the public directory
    let csvData = [];
    try {
      const csvPath = path.join(process.cwd(), 'public', 'data', 'cybercrime_complaints_complex.csv');
      const csvText = await fs.readFile(csvPath, 'utf-8');
      csvData = parseCSV(csvText);
    } catch (error) {
      console.error('Failed to load CSV:', error);
      // Return empty data if CSV loading fails
      return NextResponse.json({
        templateId,
        filters,
        generatedAt: new Date().toISOString(),
        data: {
          summary: {
            totalIncidents: 0,
            totalAmount: 0,
            averageAmount: 0,
            affectedUsers: 0,
            activeHotspots: 0,
            criticalAlerts: 0
          },
          trends: [],
          fraudTypeBreakdown: [],
          severityBreakdown: [],
          geographicData: [],
          topIncidents: []
        }
      });
    }

    // Process the data similar to the frontend processing
    const totalIncidents = csvData.length;
    const totalAmount = csvData.reduce((sum, item) => sum + item.amount_stolen, 0);
    const avgAmount = totalAmount / totalIncidents || 0;

    // Crime type breakdown
    const crimeTypeCounts = csvData.reduce((acc, item) => {
      acc[item.crime_type] = (acc[item.crime_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const fraudTypeBreakdown = Object.entries(crimeTypeCounts).map(([type, count]) => ({
      type,
      count,
      amount: Math.floor(totalAmount * (count / totalIncidents)),
      percentage: Math.round((count / totalIncidents) * 100)
    }));

    // Geographic breakdown
    const cityCounts = csvData.reduce((acc, item) => {
      acc[item.city] = (acc[item.city] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const geographicData = Object.entries(cityCounts).map(([location, incidents]) => ({
      location,
      incidents,
      amount: Math.floor(totalAmount * (incidents / totalIncidents)),
      riskLevel: incidents > totalIncidents * 0.3 ? 'HIGH' : 
                incidents > totalIncidents * 0.15 ? 'MEDIUM' : 'LOW'
    }));

    // Monthly trends
    const monthlyData = csvData.reduce((acc, item) => {
      const date = new Date(item.timestamp);
      const month = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      if (!acc[month]) {
        acc[month] = { month, incidents: 0, amount: 0 };
      }
      acc[month].incidents += 1;
      acc[month].amount += item.amount_stolen;
      return acc;
    }, {} as Record<string, { month: string; incidents: number; amount: number }>);

    const trends = Object.values(monthlyData)
      .sort((a, b) => new Date(a.month + ' 01').getTime() - new Date(b.month + ' 01').getTime())
      .map(item => ({
        period: item.month,
        incidents: item.incidents,
        amount: item.amount,
        resolved: Math.floor(item.incidents * 0.7)
      }));

    // Top incidents
    const topIncidents = csvData
      .sort((a, b) => b.amount_stolen - a.amount_stolen)
      .slice(0, 10)
      .map((incident, index) => ({
        id: `INC-${String(index + 1).padStart(3, '0')}`,
        type: incident.crime_type,
        amount: incident.amount_stolen,
        location: incident.city,
        date: new Date(incident.timestamp).toLocaleDateString(),
        severity: incident.amount_stolen > 40000 ? 'CRITICAL' :
                 incident.amount_stolen > 20000 ? 'HIGH' :
                 incident.amount_stolen > 10000 ? 'MEDIUM' : 'LOW'
      }));

    // Severity breakdown
    const severityBreakdown = [
      { severity: 'CRITICAL', count: topIncidents.filter(i => i.severity === 'CRITICAL').length, percentage: 0, color: '#ef4444' },
      { severity: 'HIGH', count: topIncidents.filter(i => i.severity === 'HIGH').length, percentage: 0, color: '#f97316' },
      { severity: 'MEDIUM', count: topIncidents.filter(i => i.severity === 'MEDIUM').length, percentage: 0, color: '#eab308' },
      { severity: 'LOW', count: topIncidents.filter(i => i.severity === 'LOW').length, percentage: 0, color: '#3b82f6' }
    ].map(item => ({
      ...item,
      percentage: Math.round((item.count / totalIncidents) * 100)
    }));

    const reportData = {
      templateId,
      filters,
      generatedAt: new Date().toISOString(),
      data: {
        summary: {
          totalIncidents,
          totalAmount,
          averageAmount: Math.round(avgAmount),
          affectedUsers: Math.floor(totalIncidents * 0.8),
          activeHotspots: Object.keys(cityCounts).length,
          criticalAlerts: severityBreakdown.find(s => s.severity === 'CRITICAL')?.count || 0
        },
        trends,
        fraudTypeBreakdown,
        severityBreakdown,
        geographicData,
        topIncidents
      }
    };

    return NextResponse.json(reportData);
  } catch (error) {
    console.error('Report generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}