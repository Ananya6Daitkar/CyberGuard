/**
 * Comprehensive E2E Test Runner
 * 
 * This script runs all end-to-end tests and generates a comprehensive report
 * covering all user flows, demo functionality, and responsive design testing.
 */

import { execSync } from 'child_process';
import { writeFileSync } from 'fs';

interface TestResult {
  suite: string;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
}

class E2ETestRunner {
  private results: TestResult[] = [];
  private startTime: number = Date.now();

  async runAllTests(): Promise<void> {
    console.log('🚀 Starting comprehensive E2E test suite...\n');

    const testSuites = [
      { name: 'Authentication Flow', file: 'auth-flow.spec.ts' },
      { name: 'Dashboard Flow', file: 'dashboard-flow.spec.ts' },
      { name: 'Hotspots Flow', file: 'hotspots-flow.spec.ts' },
      { name: 'Alerts Flow', file: 'alerts-flow.spec.ts' },
      { name: 'Reports Flow', file: 'reports-flow.spec.ts' },
      { name: 'Demo Walkthrough', file: 'demo-walkthrough.spec.ts' },
      { name: 'Responsive Design', file: 'responsive-design.spec.ts' }
    ];

    for (const suite of testSuites) {
      await this.runTestSuite(suite.name, suite.file);
    }

    this.generateReport();
  }

  private async runTestSuite(suiteName: string, fileName: string): Promise<void> {
    console.log(`📋 Running ${suiteName} tests...`);
    const suiteStartTime = Date.now();

    try {
      const output = execSync(`npx playwright test e2e/${fileName} --reporter=json`, {
        encoding: 'utf-8',
        cwd: process.cwd()
      });

      const result = JSON.parse(output);
      const stats = this.parseTestResults(result);

      this.results.push({
        suite: suiteName,
        passed: stats.passed,
        failed: stats.failed,
        skipped: stats.skipped,
        duration: Date.now() - suiteStartTime
      });

      console.log(`✅ ${suiteName}: ${stats.passed} passed, ${stats.failed} failed, ${stats.skipped} skipped\n`);

    } catch (error) {
      console.error(`❌ ${suiteName} failed to run:`, error);
      this.results.push({
        suite: suiteName,
        passed: 0,
        failed: 1,
        skipped: 0,
        duration: Date.now() - suiteStartTime
      });
    }
  }

  private parseTestResults(result: any): { passed: number; failed: number; skipped: number } {
    let passed = 0;
    let failed = 0;
    let skipped = 0;

    if (result.suites) {
      result.suites.forEach((suite: any) => {
        suite.specs?.forEach((spec: any) => {
          spec.tests?.forEach((test: any) => {
            test.results?.forEach((testResult: any) => {
              switch (testResult.status) {
                case 'passed':
                  passed++;
                  break;
                case 'failed':
                  failed++;
                  break;
                case 'skipped':
                  skipped++;
                  break;
              }
            });
          });
        });
      });
    }

    return { passed, failed, skipped };
  }

  private generateReport(): void {
    const totalDuration = Date.now() - this.startTime;
    const totalPassed = this.results.reduce((sum, r) => sum + r.passed, 0);
    const totalFailed = this.results.reduce((sum, r) => sum + r.failed, 0);
    const totalSkipped = this.results.reduce((sum, r) => sum + r.skipped, 0);
    const totalTests = totalPassed + totalFailed + totalSkipped;

    const report = `
# End-to-End Test Report

**Generated:** ${new Date().toISOString()}
**Total Duration:** ${(totalDuration / 1000).toFixed(2)}s
**Total Tests:** ${totalTests}
**Passed:** ${totalPassed}
**Failed:** ${totalFailed}
**Skipped:** ${totalSkipped}
**Success Rate:** ${totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(2) : 0}%

## Test Suite Results

${this.results.map(result => `
### ${result.suite}
- **Passed:** ${result.passed}
- **Failed:** ${result.failed}
- **Skipped:** ${result.skipped}
- **Duration:** ${(result.duration / 1000).toFixed(2)}s
- **Status:** ${result.failed === 0 ? '✅ PASSED' : '❌ FAILED'}
`).join('\n')}

## Coverage Summary

This E2E test suite covers:

### 🔐 Authentication & Security (Requirements: 5.1, 5.2, 5.3)
- Login flow with valid credentials
- Invalid credential handling
- Logout functionality
- Protected route access control
- Session management

### 📊 Dashboard Analytics (Requirements: 1.1, 1.2, 1.3, 1.4)
- Metrics cards display and animations
- Fraud trend charts interactions
- Recent alerts preview
- Real-time data updates
- Navigation between sections

### 🗺️ Interactive Map & Hotspots (Requirements: 2.1, 2.2, 2.3, 2.4, 2.5)
- Map rendering with India boundaries
- Fraud incident markers and clustering
- Heatmap overlay functionality
- Hotspot detail modals
- Map controls and interactions

### 🚨 Alerts Management (Requirements: 3.1, 3.2, 3.3, 3.4, 3.5)
- Alerts list with filtering and sorting
- Alert detail modal interactions
- Status updates and bulk actions
- Real-time alert notifications
- Search functionality

### 📈 Reports Generation (Requirements: 4.1, 4.2, 4.3, 4.4, 4.5)
- Report builder interface
- Date range and filter selection
- Report generation with charts
- PDF and CSV export functionality
- Template selection

### 🎯 Demo & Walkthrough (Requirements: 6.1, 6.2, 6.3, 6.4, 6.5)
- Guided tour functionality
- Step-by-step navigation
- Element highlighting
- Demo scenario simulation
- Demo controls and exit options

### 📱 Responsive Design (Requirements: 7.1, 7.2)
- Mobile device compatibility
- Tablet layout adaptation
- Desktop optimization
- Touch interactions
- Cross-browser functionality

## Browser Coverage

Tests are executed across:
- ✅ Chromium (Desktop)
- ✅ Firefox (Desktop)
- ✅ WebKit/Safari (Desktop)
- ✅ Mobile Chrome (Pixel 5)
- ✅ Mobile Safari (iPhone 12)

## Recommendations

${totalFailed > 0 ? `
⚠️ **Action Required:** ${totalFailed} test(s) failed. Please review the detailed test results and fix the failing tests before deployment.
` : `
🎉 **All tests passed!** The application is ready for deployment with comprehensive E2E test coverage.
`}

---
*Report generated by Cyber Fraud Dashboard E2E Test Suite*
`;

    writeFileSync('e2e-test-report.md', report);
    console.log('\n📄 Comprehensive E2E test report generated: e2e-test-report.md');
    console.log(`\n🎯 Test Summary: ${totalPassed}/${totalTests} tests passed (${totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(1) : 0}%)`);
  }
}

// Run the test suite
if (require.main === module) {
  const runner = new E2ETestRunner();
  runner.runAllTests().catch(console.error);
}

export default E2ETestRunner;