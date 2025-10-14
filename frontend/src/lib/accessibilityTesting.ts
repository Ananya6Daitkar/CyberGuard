// Accessibility testing utilities for legal jurisdiction mapping
// Provides automated accessibility validation and testing

import {
  validateTouchTarget,
  validateColorContrast,
  ACCESSIBILITY_CONSTANTS,
  ARIA_PROPERTIES,
  KEYBOARD_KEYS
} from './accessibilityUtils';

export interface AccessibilityTestResult {
  passed: boolean;
  score: number; // 0-100
  issues: AccessibilityIssue[];
  recommendations: string[];
}

export interface AccessibilityIssue {
  severity: 'error' | 'warning' | 'info';
  type: 'touch-target' | 'color-contrast' | 'aria' | 'keyboard' | 'focus' | 'semantic';
  element: string;
  description: string;
  fix: string;
}

export class AccessibilityTester {
  private static issues: AccessibilityIssue[] = [];
  
  /**
   * Run comprehensive accessibility tests on the page
   */
  static async runFullAccessibilityTest(): Promise<AccessibilityTestResult> {
    this.issues = [];
    
    // Test touch targets
    await this.testTouchTargets();
    
    // Test color contrast
    await this.testColorContrast();
    
    // Test ARIA attributes
    await this.testAriaAttributes();
    
    // Test keyboard navigation
    await this.testKeyboardNavigation();
    
    // Test focus management
    await this.testFocusManagement();
    
    // Test semantic structure
    await this.testSemanticStructure();
    
    // Calculate score
    const score = this.calculateAccessibilityScore();
    
    // Generate recommendations
    const recommendations = this.generateRecommendations();
    
    return {
      passed: this.issues.filter(issue => issue.severity === 'error').length === 0,
      score,
      issues: [...this.issues],
      recommendations
    };
  }
  
  /**
   * Test touch target sizes
   */
  private static async testTouchTargets(): Promise<void> {
    const interactiveElements = document.querySelectorAll(
      'button, [role="button"], a, input, select, textarea, [tabindex]:not([tabindex="-1"]), .legal-service-marker'
    );
    
    interactiveElements.forEach((element) => {
      const htmlElement = element as HTMLElement;
      const validation = validateTouchTarget(htmlElement);
      
      if (!validation.isValid) {
        this.issues.push({
          severity: 'error',
          type: 'touch-target',
          element: this.getElementSelector(htmlElement),
          description: `Touch target too small: ${validation.actualSize.width}x${validation.actualSize.height}px`,
          fix: `Increase size to at least ${validation.requiredSize.width}x${validation.requiredSize.height}px`
        });
      }
    });
  }
  
  /**
   * Test color contrast ratios
   */
  private static async testColorContrast(): Promise<void> {
    const textElements = document.querySelectorAll('*');
    
    textElements.forEach((element) => {
      const htmlElement = element as HTMLElement;
      const computedStyle = window.getComputedStyle(htmlElement);
      const color = computedStyle.color;
      const backgroundColor = computedStyle.backgroundColor;
      
      // Skip if no text content or transparent background
      if (!htmlElement.textContent?.trim() || backgroundColor === 'rgba(0, 0, 0, 0)') {
        return;
      }
      
      try {
        const foreground = this.rgbToHex(color);
        const background = this.rgbToHex(backgroundColor);
        
        if (foreground && background) {
          const fontSize = parseFloat(computedStyle.fontSize);
          const fontWeight = computedStyle.fontWeight;
          const isLargeText = fontSize >= 18 || (fontSize >= 14 && (fontWeight === 'bold' || parseInt(fontWeight) >= 700));
          
          const validation = validateColorContrast(foreground, background, isLargeText);
          
          if (!validation.isAACompliant) {
            this.issues.push({
              severity: 'error',
              type: 'color-contrast',
              element: this.getElementSelector(htmlElement),
              description: `Insufficient color contrast: ${validation.ratio.toFixed(2)}:1`,
              fix: `Increase contrast ratio to at least ${isLargeText ? '3:1' : '4.5:1'}`
            });
          }
        }
      } catch (error) {
        // Skip elements with complex color values
      }
    });
  }
  
  /**
   * Test ARIA attributes
   */
  private static async testAriaAttributes(): Promise<void> {
    // Test for missing ARIA labels on interactive elements
    const interactiveElements = document.querySelectorAll(
      'button:not([aria-label]):not([aria-labelledby]), [role="button"]:not([aria-label]):not([aria-labelledby])'
    );
    
    interactiveElements.forEach((element) => {
      const htmlElement = element as HTMLElement;
      const hasVisibleText = htmlElement.textContent?.trim();
      
      if (!hasVisibleText) {
        this.issues.push({
          severity: 'error',
          type: 'aria',
          element: this.getElementSelector(htmlElement),
          description: 'Interactive element missing accessible name',
          fix: 'Add aria-label or aria-labelledby attribute'
        });
      }
    });
    
    // Test for proper ARIA roles
    const customElements = document.querySelectorAll('[role]');
    customElements.forEach((element) => {
      const htmlElement = element as HTMLElement;
      const role = htmlElement.getAttribute('role');
      
      // Check if role is valid (basic validation)
      const validRoles = [
        'button', 'link', 'dialog', 'navigation', 'main', 'complementary',
        'banner', 'contentinfo', 'region', 'application', 'tablist', 'tab',
        'tabpanel', 'listbox', 'option', 'combobox', 'searchbox'
      ];
      
      if (role && !validRoles.includes(role)) {
        this.issues.push({
          severity: 'warning',
          type: 'aria',
          element: this.getElementSelector(htmlElement),
          description: `Potentially invalid ARIA role: ${role}`,
          fix: 'Verify role is appropriate and properly supported'
        });
      }
    });
  }
  
  /**
   * Test keyboard navigation
   */
  private static async testKeyboardNavigation(): Promise<void> {
    const interactiveElements = document.querySelectorAll(
      'button, [role="button"], a, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    interactiveElements.forEach((element) => {
      const htmlElement = element as HTMLElement;
      const tabIndex = htmlElement.getAttribute('tabindex');
      
      // Check for positive tabindex (anti-pattern)
      if (tabIndex && parseInt(tabIndex) > 0) {
        this.issues.push({
          severity: 'warning',
          type: 'keyboard',
          element: this.getElementSelector(htmlElement),
          description: `Positive tabindex found: ${tabIndex}`,
          fix: 'Use tabindex="0" or rely on natural tab order'
        });
      }
      
      // Check if element is focusable
      const isFocusable = htmlElement.tabIndex >= 0 || 
        ['button', 'a', 'input', 'select', 'textarea'].includes(htmlElement.tagName.toLowerCase());
      
      if (!isFocusable && htmlElement.getAttribute('role') === 'button') {
        this.issues.push({
          severity: 'error',
          type: 'keyboard',
          element: this.getElementSelector(htmlElement),
          description: 'Button role element is not keyboard focusable',
          fix: 'Add tabindex="0" to make element focusable'
        });
      }
    });
  }
  
  /**
   * Test focus management
   */
  private static async testFocusManagement(): Promise<void> {
    const focusableElements = document.querySelectorAll(
      'button, [role="button"], a, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    focusableElements.forEach((element) => {
      const htmlElement = element as HTMLElement;
      const computedStyle = window.getComputedStyle(htmlElement);
      
      // Check for focus indicators
      if (computedStyle.outline === 'none' && !computedStyle.boxShadow.includes('inset')) {
        // Check if element has custom focus styles
        const hasCustomFocus = htmlElement.classList.contains('focus-visible') ||
          htmlElement.style.outline ||
          htmlElement.style.boxShadow;
        
        if (!hasCustomFocus) {
          this.issues.push({
            severity: 'warning',
            type: 'focus',
            element: this.getElementSelector(htmlElement),
            description: 'Element may lack visible focus indicator',
            fix: 'Ensure element has visible focus indicator (outline or box-shadow)'
          });
        }
      }
    });
  }
  
  /**
   * Test semantic structure
   */
  private static async testSemanticStructure(): Promise<void> {
    // Check for heading hierarchy
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    let previousLevel = 0;
    
    headings.forEach((heading) => {
      const level = parseInt(heading.tagName.charAt(1));
      
      if (level > previousLevel + 1) {
        this.issues.push({
          severity: 'warning',
          type: 'semantic',
          element: this.getElementSelector(heading as HTMLElement),
          description: `Heading level skipped: ${heading.tagName} after h${previousLevel}`,
          fix: 'Use proper heading hierarchy (h1, h2, h3, etc.)'
        });
      }
      
      previousLevel = level;
    });
    
    // Check for landmark regions
    const main = document.querySelector('main, [role="main"]');
    if (!main) {
      this.issues.push({
        severity: 'warning',
        type: 'semantic',
        element: 'document',
        description: 'Missing main landmark',
        fix: 'Add <main> element or role="main" to identify main content'
      });
    }
    
    // Check for skip links
    const skipLink = document.querySelector('a[href^="#"]:first-child');
    if (!skipLink || !skipLink.textContent?.toLowerCase().includes('skip')) {
      this.issues.push({
        severity: 'info',
        type: 'semantic',
        element: 'document',
        description: 'Missing skip link',
        fix: 'Add skip link as first focusable element for keyboard users'
      });
    }
  }
  
  /**
   * Calculate accessibility score
   */
  private static calculateAccessibilityScore(): number {
    const errorWeight = 10;
    const warningWeight = 5;
    const infoWeight = 1;
    
    const totalDeductions = this.issues.reduce((total, issue) => {
      switch (issue.severity) {
        case 'error': return total + errorWeight;
        case 'warning': return total + warningWeight;
        case 'info': return total + infoWeight;
        default: return total;
      }
    }, 0);
    
    return Math.max(0, 100 - totalDeductions);
  }
  
  /**
   * Generate accessibility recommendations
   */
  private static generateRecommendations(): string[] {
    const recommendations: string[] = [];
    
    const errorCount = this.issues.filter(i => i.severity === 'error').length;
    const warningCount = this.issues.filter(i => i.severity === 'warning').length;
    
    if (errorCount > 0) {
      recommendations.push(`Fix ${errorCount} critical accessibility error${errorCount > 1 ? 's' : ''}`);
    }
    
    if (warningCount > 0) {
      recommendations.push(`Address ${warningCount} accessibility warning${warningCount > 1 ? 's' : ''}`);
    }
    
    // Specific recommendations based on issue types
    const touchTargetIssues = this.issues.filter(i => i.type === 'touch-target').length;
    if (touchTargetIssues > 0) {
      recommendations.push('Ensure all interactive elements meet minimum 44px touch target size');
    }
    
    const contrastIssues = this.issues.filter(i => i.type === 'color-contrast').length;
    if (contrastIssues > 0) {
      recommendations.push('Improve color contrast ratios to meet WCAG AA standards');
    }
    
    const ariaIssues = this.issues.filter(i => i.type === 'aria').length;
    if (ariaIssues > 0) {
      recommendations.push('Add proper ARIA labels and attributes for screen reader users');
    }
    
    const keyboardIssues = this.issues.filter(i => i.type === 'keyboard').length;
    if (keyboardIssues > 0) {
      recommendations.push('Ensure all interactive elements are keyboard accessible');
    }
    
    return recommendations;
  }
  
  /**
   * Get CSS selector for an element
   */
  private static getElementSelector(element: HTMLElement): string {
    if (element.id) {
      return `#${element.id}`;
    }
    
    if (element.className) {
      const classes = element.className.split(' ').filter(c => c.trim());
      if (classes.length > 0) {
        return `${element.tagName.toLowerCase()}.${classes[0]}`;
      }
    }
    
    return element.tagName.toLowerCase();
  }
  
  /**
   * Convert RGB color to hex
   */
  private static rgbToHex(rgb: string): string | null {
    const match = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (!match) return null;
    
    const r = parseInt(match[1]);
    const g = parseInt(match[2]);
    const b = parseInt(match[3]);
    
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }
  
  /**
   * Test specific component accessibility
   */
  static async testComponent(selector: string): Promise<AccessibilityTestResult> {
    const component = document.querySelector(selector);
    if (!component) {
      return {
        passed: false,
        score: 0,
        issues: [{
          severity: 'error',
          type: 'semantic',
          element: selector,
          description: 'Component not found',
          fix: 'Ensure component is rendered before testing'
        }],
        recommendations: ['Component must be present in DOM for testing']
      };
    }
    
    // Run tests scoped to component
    const originalIssues = this.issues;
    this.issues = [];
    
    // Test only within component
    const originalQuerySelector = document.querySelectorAll;
    document.querySelectorAll = (sel: string) => component.querySelectorAll(sel);
    
    try {
      await this.runFullAccessibilityTest();
    } finally {
      document.querySelectorAll = originalQuerySelector;
    }
    
    const result = {
      passed: this.issues.filter(issue => issue.severity === 'error').length === 0,
      score: this.calculateAccessibilityScore(),
      issues: [...this.issues],
      recommendations: this.generateRecommendations()
    };
    
    this.issues = originalIssues;
    return result;
  }
}

/**
 * Quick accessibility check for development
 */
export async function quickAccessibilityCheck(): Promise<void> {
  const result = await AccessibilityTester.runFullAccessibilityTest();
  
  console.group('🔍 Accessibility Check Results');
  console.log(`Score: ${result.score}/100`);
  console.log(`Status: ${result.passed ? '✅ Passed' : '❌ Failed'}`);
  
  if (result.issues.length > 0) {
    console.group('Issues Found:');
    result.issues.forEach(issue => {
      const icon = issue.severity === 'error' ? '🚨' : issue.severity === 'warning' ? '⚠️' : 'ℹ️';
      console.log(`${icon} ${issue.element}: ${issue.description}`);
      console.log(`   Fix: ${issue.fix}`);
    });
    console.groupEnd();
  }
  
  if (result.recommendations.length > 0) {
    console.group('Recommendations:');
    result.recommendations.forEach(rec => console.log(`• ${rec}`));
    console.groupEnd();
  }
  
  console.groupEnd();
}

// Export for use in development
if (process.env.NODE_ENV === 'development') {
  (window as any).accessibilityCheck = quickAccessibilityCheck;
  (window as any).AccessibilityTester = AccessibilityTester;
}