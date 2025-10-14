import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';

// In-memory storage for generated reports (shared with generate route)
const generatedReports = new Map<string, any>();

// Helper function to convert data to CSV
function convertToCSV(data: any, reportType: string): string {
  let csvContent = '';
  
  switch (reportType) {
    case 'fraud-summary':
      // Executive Summary
      csvContent += 'Fraud Summary Report\n';
      csvContent += `Report Period,${data.executiveSummary.reportPeriod}\n`;
      csvContent += `Total Incidents,${data.executiveSummary.totalIncidents}\n`;
      csvContent += `Total Amount,${data.executiveSummary.totalAmount}\n`;
      csvContent += `Average Amount,${data.executiveSummary.averageAmount}\n\n`;
      
      // Fraud Types
      csvContent += 'Fraud Type,Count\n';
      Object.entries(data.incidentOverview.byType).forEach(([type, count]) => {
        csvContent += `${type},${count}\n`;
      });
      csvContent += '\n';
      
      // Severity Distribution
      csvContent += 'Severity,Count\n';
      Object.entries(data.incidentOverview.bySeverity).forEach(([severity, count]) => {
        csvContent += `${severity},${count}\n`;
      });
      csvContent += '\n';
      
      // Geographic Distribution
      csvContent += 'State,Incident Count,Total Amount\n';
      Object.entries(data.geographicDistribution).forEach(([state, info]: [string, any]) => {
        csvContent += `${state},${info.count},${info.amount}\n`;
      });
      break;
      
    case 'hotspot-analysis':
      csvContent += 'Hotspot Analysis Report\n';
      csvContent += `Total Hotspots,${data.hotspotOverview.totalHotspots}\n`;
      csvContent += `Active Hotspots,${data.hotspotOverview.activeHotspots}\n`;
      csvContent += `Total Incidents,${data.hotspotOverview.totalIncidents}\n`;
      csvContent += `Total Amount,${data.hotspotOverview.totalAmount}\n\n`;
      
      // Risk Distribution
      csvContent += 'Risk Level,Count\n';
      Object.entries(data.hotspotOverview.riskDistribution).forEach(([risk, count]) => {
        csvContent += `${risk},${count}\n`;
      });
      csvContent += '\n';
      
      // Geographic Distribution
      csvContent += 'State,Hotspot Count,Total Incidents,Total Amount\n';
      Object.entries(data.geographicDistribution).forEach(([state, info]: [string, any]) => {
        csvContent += `${state},${info.count},${info.totalIncidents},${info.totalAmount}\n`;
      });
      break;
      
    case 'alert-summary':
      csvContent += 'Alert Summary Report\n';
      csvContent += `Total Alerts,${data.alertOverview.totalAlerts}\n`;
      csvContent += `Active Alerts,${data.alertOverview.activeAlerts}\n`;
      csvContent += `Critical Alerts,${data.alertOverview.criticalAlerts}\n`;
      csvContent += `Average Response Time,${data.responseMetrics.averageResponseTime} minutes\n`;
      csvContent += `Response Rate,${data.responseMetrics.responseRate}%\n`;
      csvContent += `Resolution Rate,${data.responseMetrics.resolutionRate}%\n\n`;
      
      // Alert by Severity
      csvContent += 'Severity,Count\n';
      Object.entries(data.alertTrends.bySeverity).forEach(([severity, count]) => {
        csvContent += `${severity},${count}\n`;
      });
      csvContent += '\n';
      
      // Alert by Status
      csvContent += 'Status,Count\n';
      Object.entries(data.alertTrends.byStatus).forEach(([status, count]) => {
        csvContent += `${status},${count}\n`;
      });
      break;
      
    default:
      csvContent = 'Report Type,Data\n';
      csvContent += `${reportType},${JSON.stringify(data)}\n`;
  }
  
  return csvContent;
}

// Helper function to generate PDF content (simplified HTML for PDF conversion)
function generatePDFContent(report: any): string {
  const { templateId, title, data, metadata } = report;
  
  let htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
        .header { border-bottom: 2px solid #0066cc; padding-bottom: 20px; margin-bottom: 30px; }
        .title { color: #0066cc; font-size: 24px; font-weight: bold; margin: 0; }
        .subtitle { color: #666; font-size: 14px; margin: 5px 0; }
        .section { margin: 30px 0; }
        .section-title { color: #0066cc; font-size: 18px; font-weight: bold; margin-bottom: 15px; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
        .metric { display: inline-block; margin: 10px 20px 10px 0; padding: 15px; background: #f8f9fa; border-radius: 5px; min-width: 150px; }
        .metric-value { font-size: 24px; font-weight: bold; color: #0066cc; }
        .metric-label { font-size: 12px; color: #666; text-transform: uppercase; }
        .table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .table th { background-color: #f8f9fa; font-weight: bold; }
        .recommendations { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px; padding: 15px; margin: 20px 0; }
        .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1 class="title">${title}</h1>
        <div class="subtitle">Generated on ${metadata.generatedAt.toLocaleDateString()} by ${metadata.generatedBy}</div>
        <div class="subtitle">Report ID: ${report.id}</div>
      </div>
  `;

  switch (templateId) {
    case 'fraud-summary':
      htmlContent += `
        <div class="section">
          <h2 class="section-title">Executive Summary</h2>
          <div class="metric">
            <div class="metric-value">${data.executiveSummary.totalIncidents}</div>
            <div class="metric-label">Total Incidents</div>
          </div>
          <div class="metric">
            <div class="metric-value">₹${data.executiveSummary.totalAmount.toLocaleString()}</div>
            <div class="metric-label">Total Amount</div>
          </div>
          <div class="metric">
            <div class="metric-value">₹${data.executiveSummary.averageAmount.toLocaleString()}</div>
            <div class="metric-label">Average Amount</div>
          </div>
        </div>
        
        <div class="section">
          <h2 class="section-title">Fraud Type Distribution</h2>
          <table class="table">
            <thead>
              <tr><th>Fraud Type</th><th>Count</th><th>Percentage</th></tr>
            </thead>
            <tbody>
              ${Object.entries(data.incidentOverview.byType).map(([type, count]: [string, any]) => `
                <tr>
                  <td>${type}</td>
                  <td>${count}</td>
                  <td>${((count / data.executiveSummary.totalIncidents) * 100).toFixed(1)}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div class="section">
          <h2 class="section-title">Geographic Distribution</h2>
          <table class="table">
            <thead>
              <tr><th>State</th><th>Incidents</th><th>Total Amount</th></tr>
            </thead>
            <tbody>
              ${Object.entries(data.geographicDistribution).slice(0, 10).map(([state, info]: [string, any]) => `
                <tr>
                  <td>${state}</td>
                  <td>${info.count}</td>
                  <td>₹${info.amount.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      break;
      
    case 'hotspot-analysis':
      htmlContent += `
        <div class="section">
          <h2 class="section-title">Hotspot Overview</h2>
          <div class="metric">
            <div class="metric-value">${data.hotspotOverview.totalHotspots}</div>
            <div class="metric-label">Total Hotspots</div>
          </div>
          <div class="metric">
            <div class="metric-value">${data.hotspotOverview.activeHotspots}</div>
            <div class="metric-label">Active Hotspots</div>
          </div>
          <div class="metric">
            <div class="metric-value">${data.hotspotOverview.totalIncidents}</div>
            <div class="metric-label">Total Incidents</div>
          </div>
        </div>
        
        <div class="section">
          <h2 class="section-title">Risk Assessment</h2>
          <table class="table">
            <thead>
              <tr><th>Risk Level</th><th>Count</th></tr>
            </thead>
            <tbody>
              ${Object.entries(data.hotspotOverview.riskDistribution).map(([risk, count]) => `
                <tr>
                  <td>${risk}</td>
                  <td>${count}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      break;
      
    case 'alert-summary':
      htmlContent += `
        <div class="section">
          <h2 class="section-title">Alert Metrics</h2>
          <div class="metric">
            <div class="metric-value">${data.alertOverview.totalAlerts}</div>
            <div class="metric-label">Total Alerts</div>
          </div>
          <div class="metric">
            <div class="metric-value">${data.alertOverview.activeAlerts}</div>
            <div class="metric-label">Active Alerts</div>
          </div>
          <div class="metric">
            <div class="metric-value">${data.responseMetrics.averageResponseTime}m</div>
            <div class="metric-label">Avg Response Time</div>
          </div>
          <div class="metric">
            <div class="metric-value">${data.responseMetrics.resolutionRate.toFixed(1)}%</div>
            <div class="metric-label">Resolution Rate</div>
          </div>
        </div>
      `;
      break;
  }

  // Add recommendations if available
  if (data.recommendations && data.recommendations.length > 0) {
    htmlContent += `
      <div class="section">
        <h2 class="section-title">Recommendations</h2>
        <div class="recommendations">
          <ul>
            ${data.recommendations.map((rec: string) => `<li>${rec}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  htmlContent += `
      <div class="footer">
        <p>This report was generated automatically by the Cyber Fraud Dashboard system.</p>
        <p>Report expires on: ${report.expiresAt.toLocaleDateString()}</p>
      </div>
    </body>
    </html>
  `;

  return htmlContent;
}

// GET - Export report in specified format
async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reportId = searchParams.get('reportId');
    const format = searchParams.get('format') || 'json';

    if (!reportId) {
      return NextResponse.json(
        { success: false, message: 'Report ID is required' },
        { status: 400 }
      );
    }

    const report = generatedReports.get(reportId);

    if (!report) {
      return NextResponse.json(
        { success: false, message: 'Report not found' },
        { status: 404 }
      );
    }

    // Check if report has expired
    if (new Date() > report.expiresAt) {
      generatedReports.delete(reportId);
      return NextResponse.json(
        { success: false, message: 'Report has expired' },
        { status: 410 }
      );
    }

    const filename = `${report.title.replace(/[^a-zA-Z0-9]/g, '_')}_${reportId}`;

    switch (format.toLowerCase()) {
      case 'json':
        return NextResponse.json(report.data, {
          headers: {
            'Content-Disposition': `attachment; filename="${filename}.json"`,
            'Content-Type': 'application/json'
          }
        });

      case 'csv':
        const csvContent = convertToCSV(report.data, report.templateId);
        return new NextResponse(csvContent, {
          headers: {
            'Content-Disposition': `attachment; filename="${filename}.csv"`,
            'Content-Type': 'text/csv'
          }
        });

      case 'pdf':
        // In a real implementation, you would use a PDF generation library
        // For now, return HTML content that can be converted to PDF client-side
        const htmlContent = generatePDFContent(report);
        return new NextResponse(htmlContent, {
          headers: {
            'Content-Disposition': `attachment; filename="${filename}.html"`,
            'Content-Type': 'text/html'
          }
        });

      default:
        return NextResponse.json(
          { success: false, message: 'Unsupported export format' },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Export report error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to export report' },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };