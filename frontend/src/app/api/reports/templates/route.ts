import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';

// Report templates configuration
const REPORT_TEMPLATES = [
  {
    id: 'fraud-summary',
    name: 'Fraud Summary Report',
    description: 'Comprehensive overview of fraud incidents, trends, and key metrics',
    category: 'summary',
    sections: [
      'executive_summary',
      'incident_overview',
      'trend_analysis',
      'geographic_distribution',
      'fraud_type_analysis',
      'severity_breakdown',
      'financial_impact',
      'recommendations'
    ],
    defaultFilters: {
      timeRange: '30days',
      includeSeverity: ['HIGH', 'CRITICAL'],
      includeStatus: ['REPORTED', 'INVESTIGATING']
    },
    estimatedGenerationTime: 30, // seconds
    supportedFormats: ['pdf', 'csv', 'json']
  },
  {
    id: 'incident-details',
    name: 'Detailed Incident Report',
    description: 'In-depth analysis of specific fraud incidents with full details',
    category: 'detailed',
    sections: [
      'incident_list',
      'incident_details',
      'timeline_analysis',
      'evidence_summary',
      'investigation_status',
      'related_incidents',
      'action_items'
    ],
    defaultFilters: {
      timeRange: '7days',
      includeEvidence: true,
      includeRelated: true
    },
    estimatedGenerationTime: 45,
    supportedFormats: ['pdf', 'json']
  },
  {
    id: 'trend-analysis',
    name: 'Fraud Trend Analysis',
    description: 'Statistical analysis of fraud patterns and trends over time',
    category: 'analytics',
    sections: [
      'trend_overview',
      'time_series_analysis',
      'seasonal_patterns',
      'fraud_type_trends',
      'geographic_trends',
      'predictive_insights',
      'risk_assessment'
    ],
    defaultFilters: {
      timeRange: '12months',
      includeForecasting: true,
      granularity: 'monthly'
    },
    estimatedGenerationTime: 60,
    supportedFormats: ['pdf', 'csv', 'json']
  },
  {
    id: 'hotspot-analysis',
    name: 'Hotspot Analysis Report',
    description: 'Geographic analysis of fraud hotspots and risk areas',
    category: 'geographic',
    sections: [
      'hotspot_overview',
      'risk_assessment',
      'geographic_distribution',
      'hotspot_details',
      'trend_analysis',
      'mitigation_recommendations'
    ],
    defaultFilters: {
      timeRange: '30days',
      minRiskLevel: 'MEDIUM',
      includeInactive: false
    },
    estimatedGenerationTime: 40,
    supportedFormats: ['pdf', 'csv', 'json']
  },
  {
    id: 'alert-summary',
    name: 'Alert Management Report',
    description: 'Summary of alert generation, response times, and resolution status',
    category: 'operational',
    sections: [
      'alert_overview',
      'response_metrics',
      'resolution_analysis',
      'alert_trends',
      'performance_metrics',
      'team_performance',
      'improvement_recommendations'
    ],
    defaultFilters: {
      timeRange: '30days',
      includeResolved: true,
      includeMetrics: true
    },
    estimatedGenerationTime: 25,
    supportedFormats: ['pdf', 'csv', 'json']
  },
  {
    id: 'financial-impact',
    name: 'Financial Impact Assessment',
    description: 'Analysis of financial losses and recovery metrics',
    category: 'financial',
    sections: [
      'financial_overview',
      'loss_analysis',
      'recovery_metrics',
      'cost_breakdown',
      'roi_analysis',
      'budget_impact',
      'financial_recommendations'
    ],
    defaultFilters: {
      timeRange: '6months',
      includeRecovery: true,
      includeCosts: true
    },
    estimatedGenerationTime: 35,
    supportedFormats: ['pdf', 'csv', 'json']
  },
  {
    id: 'compliance-report',
    name: 'Regulatory Compliance Report',
    description: 'Compliance status and regulatory reporting requirements',
    category: 'compliance',
    sections: [
      'compliance_overview',
      'regulatory_requirements',
      'incident_reporting',
      'audit_trail',
      'compliance_metrics',
      'gap_analysis',
      'remediation_plan'
    ],
    defaultFilters: {
      timeRange: '3months',
      includeAuditTrail: true,
      includeEvidence: true
    },
    estimatedGenerationTime: 50,
    supportedFormats: ['pdf', 'json']
  },
  {
    id: 'executive-dashboard',
    name: 'Executive Dashboard Report',
    description: 'High-level summary for executive leadership and stakeholders',
    category: 'executive',
    sections: [
      'executive_summary',
      'key_metrics',
      'trend_highlights',
      'risk_overview',
      'financial_summary',
      'strategic_recommendations',
      'next_steps'
    ],
    defaultFilters: {
      timeRange: '3months',
      highlightsOnly: true,
      includeForecasting: true
    },
    estimatedGenerationTime: 20,
    supportedFormats: ['pdf', 'json']
  }
];

// GET - List available report templates
async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const format = searchParams.get('format');

    let filteredTemplates = [...REPORT_TEMPLATES];

    // Filter by category if specified
    if (category) {
      filteredTemplates = filteredTemplates.filter(template => 
        template.category === category
      );
    }

    // Filter by supported format if specified
    if (format) {
      filteredTemplates = filteredTemplates.filter(template => 
        template.supportedFormats.includes(format)
      );
    }

    // Get unique categories for filtering
    const categories = Array.from(new Set(REPORT_TEMPLATES.map(t => t.category)));

    // Get all supported formats
    const allFormats = Array.from(new Set(REPORT_TEMPLATES.flatMap(t => t.supportedFormats)));

    const responseData = {
      templates: filteredTemplates.map(template => ({
        ...template,
        // Add computed fields
        isQuickGeneration: template.estimatedGenerationTime <= 30,
        complexity: template.sections.length > 6 ? 'high' : 
                   template.sections.length > 4 ? 'medium' : 'low'
      })),
      metadata: {
        totalTemplates: filteredTemplates.length,
        categories: categories.map(cat => ({
          id: cat,
          name: cat.charAt(0).toUpperCase() + cat.slice(1).replace('_', ' '),
          count: REPORT_TEMPLATES.filter(t => t.category === cat).length
        })),
        supportedFormats: allFormats,
        averageGenerationTime: Math.round(
          REPORT_TEMPLATES.reduce((sum, t) => sum + t.estimatedGenerationTime, 0) / REPORT_TEMPLATES.length
        )
      },
      filters: {
        category,
        format
      },
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: responseData
    });

  } catch (error) {
    console.error('Get report templates error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch report templates' },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };