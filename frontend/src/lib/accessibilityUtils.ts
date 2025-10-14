// Accessibility utilities for legal jurisdiction mapping
// Ensures WCAG 2.1 AA compliance across all components

import { Language } from './translations';

// Touch target size constants (WCAG 2.1 AA requirements)
export const ACCESSIBILITY_CONSTANTS = {
  MIN_TOUCH_TARGET_SIZE: 44, // 44px minimum for touch targets
  MIN_CONTRAST_RATIO: 4.5, // WCAG AA contrast ratio
  MIN_LARGE_TEXT_CONTRAST: 3, // For text 18pt+ or 14pt+ bold
  FOCUS_OUTLINE_WIDTH: 2, // Minimum focus outline width
  ANIMATION_DURATION_LIMIT: 5000, // Maximum animation duration (5s)
  REDUCED_MOTION_THRESHOLD: 0.2, // Threshold for reduced motion
};

// ARIA roles and properties
export const ARIA_ROLES = {
  APPLICATION: 'application',
  BUTTON: 'button',
  DIALOG: 'dialog',
  NAVIGATION: 'navigation',
  MAIN: 'main',
  COMPLEMENTARY: 'complementary',
  BANNER: 'banner',
  CONTENTINFO: 'contentinfo',
  REGION: 'region',
  TABLIST: 'tablist',
  TAB: 'tab',
  TABPANEL: 'tabpanel',
  LISTBOX: 'listbox',
  OPTION: 'option',
  COMBOBOX: 'combobox',
  SEARCHBOX: 'searchbox',
  SLIDER: 'slider',
  PROGRESSBAR: 'progressbar',
  ALERT: 'alert',
  ALERTDIALOG: 'alertdialog',
  STATUS: 'status',
  LOG: 'log',
  MARQUEE: 'marquee',
  TIMER: 'timer'
} as const;

export const ARIA_PROPERTIES = {
  LABEL: 'aria-label',
  LABELLEDBY: 'aria-labelledby',
  DESCRIBEDBY: 'aria-describedby',
  EXPANDED: 'aria-expanded',
  HIDDEN: 'aria-hidden',
  LIVE: 'aria-live',
  ATOMIC: 'aria-atomic',
  RELEVANT: 'aria-relevant',
  BUSY: 'aria-busy',
  DISABLED: 'aria-disabled',
  READONLY: 'aria-readonly',
  REQUIRED: 'aria-required',
  INVALID: 'aria-invalid',
  SELECTED: 'aria-selected',
  CHECKED: 'aria-checked',
  PRESSED: 'aria-pressed',
  CURRENT: 'aria-current',
  LEVEL: 'aria-level',
  SETSIZE: 'aria-setsize',
  POSINSET: 'aria-posinset',
  CONTROLS: 'aria-controls',
  OWNS: 'aria-owns',
  FLOWTO: 'aria-flowto',
  ACTIVEDESCENDANT: 'aria-activedescendant'
} as const;

// Keyboard navigation constants
export const KEYBOARD_KEYS = {
  ENTER: 'Enter',
  SPACE: ' ',
  ESCAPE: 'Escape',
  TAB: 'Tab',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
  HOME: 'Home',
  END: 'End',
  PAGE_UP: 'PageUp',
  PAGE_DOWN: 'PageDown'
} as const;

// Touch target validation
export interface TouchTargetValidation {
  isValid: boolean;
  actualSize: { width: number; height: number };
  requiredSize: { width: number; height: number };
  recommendations: string[];
}

/**
 * Validate touch target size for accessibility compliance
 */
export function validateTouchTarget(element: HTMLElement): TouchTargetValidation {
  const rect = element.getBoundingClientRect();
  const actualSize = { width: rect.width, height: rect.height };
  const requiredSize = { 
    width: ACCESSIBILITY_CONSTANTS.MIN_TOUCH_TARGET_SIZE, 
    height: ACCESSIBILITY_CONSTANTS.MIN_TOUCH_TARGET_SIZE 
  };
  
  const isValid = actualSize.width >= requiredSize.width && actualSize.height >= requiredSize.height;
  const recommendations: string[] = [];
  
  if (!isValid) {
    if (actualSize.width < requiredSize.width) {
      recommendations.push(`Increase width from ${actualSize.width}px to at least ${requiredSize.width}px`);
    }
    if (actualSize.height < requiredSize.height) {
      recommendations.push(`Increase height from ${actualSize.height}px to at least ${requiredSize.height}px`);
    }
  }
  
  return {
    isValid,
    actualSize,
    requiredSize,
    recommendations
  };
}

/**
 * Ensure minimum touch target size for markers
 */
export function ensureMinimumTouchTarget(size: number, isTouchDevice: boolean = false): number {
  if (!isTouchDevice) return size;
  
  // Ensure minimum 44px touch target
  return Math.max(size, ACCESSIBILITY_CONSTANTS.MIN_TOUCH_TARGET_SIZE);
}

// Color contrast utilities
export interface ColorContrastResult {
  ratio: number;
  isAACompliant: boolean;
  isAAACompliant: boolean;
  recommendations: string[];
}

/**
 * Calculate color contrast ratio
 */
export function calculateContrastRatio(foreground: string, background: string): number {
  const getLuminance = (color: string): number => {
    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;
    
    // Calculate relative luminance
    const sRGB = [r, g, b].map(c => {
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    
    return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
  };
  
  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);
  
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Validate color contrast for accessibility compliance
 */
export function validateColorContrast(
  foreground: string, 
  background: string, 
  isLargeText: boolean = false
): ColorContrastResult {
  const ratio = calculateContrastRatio(foreground, background);
  const minRatio = isLargeText ? ACCESSIBILITY_CONSTANTS.MIN_LARGE_TEXT_CONTRAST : ACCESSIBILITY_CONSTANTS.MIN_CONTRAST_RATIO;
  
  const isAACompliant = ratio >= minRatio;
  const isAAACompliant = ratio >= (isLargeText ? 4.5 : 7);
  
  const recommendations: string[] = [];
  if (!isAACompliant) {
    recommendations.push(`Increase contrast ratio from ${ratio.toFixed(2)} to at least ${minRatio}`);
  }
  
  return {
    ratio,
    isAACompliant,
    isAAACompliant,
    recommendations
  };
}

// ARIA label utilities
export interface AriaLabelConfig {
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  role?: string;
  expanded?: boolean;
  hidden?: boolean;
  live?: 'off' | 'polite' | 'assertive';
  atomic?: boolean;
  current?: boolean | 'page' | 'step' | 'location' | 'date' | 'time';
}

/**
 * Generate ARIA attributes for an element
 */
export function generateAriaAttributes(config: AriaLabelConfig): Record<string, string | boolean> {
  const attributes: Record<string, string | boolean> = {};
  
  if (config.label) attributes[ARIA_PROPERTIES.LABEL] = config.label;
  if (config.labelledBy) attributes[ARIA_PROPERTIES.LABELLEDBY] = config.labelledBy;
  if (config.describedBy) attributes[ARIA_PROPERTIES.DESCRIBEDBY] = config.describedBy;
  if (config.role) attributes['role'] = config.role;
  if (config.expanded !== undefined) attributes[ARIA_PROPERTIES.EXPANDED] = config.expanded.toString();
  if (config.hidden !== undefined) attributes[ARIA_PROPERTIES.HIDDEN] = config.hidden.toString();
  if (config.live) attributes[ARIA_PROPERTIES.LIVE] = config.live;
  if (config.atomic !== undefined) attributes[ARIA_PROPERTIES.ATOMIC] = config.atomic.toString();
  if (config.current !== undefined) {
    attributes[ARIA_PROPERTIES.CURRENT] = typeof config.current === 'boolean' 
      ? config.current.toString() 
      : config.current;
  }
  
  return attributes;
}

/**
 * Create accessible marker label
 */
export function createAccessibleMarkerLabel(
  name: string,
  serviceType: string,
  serviceLevel: string,
  language: Language = 'en'
): string {
  const templates = {
    en: `${name}, ${serviceType}, ${serviceLevel} service level`,
    hi: `${name}, ${serviceType}, ${serviceLevel} सेवा स्तर`,
    bn: `${name}, ${serviceType}, ${serviceLevel} সেবার স্তর`
  };
  
  return templates[language] || templates.en;
}

/**
 * Create accessible jurisdiction label
 */
export function createAccessibleJurisdictionLabel(
  name: string,
  type: string,
  population?: number,
  language: Language = 'en'
): string {
  const templates = {
    en: population 
      ? `${name} ${type}, population ${population.toLocaleString()}`
      : `${name} ${type}`,
    hi: population
      ? `${name} ${type}, जनसंख्या ${population.toLocaleString()}`
      : `${name} ${type}`,
    bn: population
      ? `${name} ${type}, জনসংখ্যা ${population.toLocaleString()}`
      : `${name} ${type}`
  };
  
  return templates[language] || templates.en;
}

// Keyboard navigation utilities
export interface KeyboardNavigationConfig {
  enableArrowKeys?: boolean;
  enableTabNavigation?: boolean;
  enableEnterActivation?: boolean;
  enableSpaceActivation?: boolean;
  enableEscapeClose?: boolean;
  customKeyHandlers?: Record<string, (event: KeyboardEvent) => void>;
}

/**
 * Setup keyboard navigation for an element
 */
export function setupKeyboardNavigation(
  element: HTMLElement,
  config: KeyboardNavigationConfig,
  onActivate?: () => void,
  onClose?: () => void
): () => void {
  const handleKeyDown = (event: KeyboardEvent) => {
    const { key, ctrlKey, shiftKey, altKey } = event;
    
    // Handle custom key handlers first
    if (config.customKeyHandlers && config.customKeyHandlers[key]) {
      config.customKeyHandlers[key](event);
      return;
    }
    
    switch (key) {
      case KEYBOARD_KEYS.ENTER:
        if (config.enableEnterActivation && onActivate) {
          event.preventDefault();
          onActivate();
        }
        break;
        
      case KEYBOARD_KEYS.SPACE:
        if (config.enableSpaceActivation && onActivate) {
          event.preventDefault();
          onActivate();
        }
        break;
        
      case KEYBOARD_KEYS.ESCAPE:
        if (config.enableEscapeClose && onClose) {
          event.preventDefault();
          onClose();
        }
        break;
        
      case KEYBOARD_KEYS.TAB:
        if (config.enableTabNavigation) {
          // Let default tab behavior work
          // Can be customized if needed
        }
        break;
        
      case KEYBOARD_KEYS.ARROW_UP:
      case KEYBOARD_KEYS.ARROW_DOWN:
      case KEYBOARD_KEYS.ARROW_LEFT:
      case KEYBOARD_KEYS.ARROW_RIGHT:
        if (config.enableArrowKeys) {
          event.preventDefault();
          // Arrow key navigation logic would be handled by parent component
        }
        break;
    }
  };
  
  element.addEventListener('keydown', handleKeyDown);
  
  // Return cleanup function
  return () => {
    element.removeEventListener('keydown', handleKeyDown);
  };
}

// Focus management utilities
export class FocusManager {
  private static focusStack: HTMLElement[] = [];
  private static trapStack: { element: HTMLElement; cleanup: () => void }[] = [];
  
  /**
   * Set focus to an element and add to focus stack
   */
  static setFocus(element: HTMLElement, options?: FocusOptions): void {
    this.focusStack.push(document.activeElement as HTMLElement);
    element.focus(options);
  }
  
  /**
   * Restore focus to previous element
   */
  static restoreFocus(): void {
    const previousElement = this.focusStack.pop();
    if (previousElement && previousElement.focus) {
      previousElement.focus();
    }
  }
  
  /**
   * Trap focus within a container
   */
  static trapFocus(container: HTMLElement): () => void {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== KEYBOARD_KEYS.TAB) return;
      
      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };
    
    container.addEventListener('keydown', handleTabKey);
    
    // Focus first element
    if (firstElement) {
      firstElement.focus();
    }
    
    const cleanup = () => {
      container.removeEventListener('keydown', handleTabKey);
    };
    
    this.trapStack.push({ element: container, cleanup });
    
    return cleanup;
  }
  
  /**
   * Remove focus trap
   */
  static removeFocusTrap(container?: HTMLElement): void {
    if (container) {
      const trapIndex = this.trapStack.findIndex(trap => trap.element === container);
      if (trapIndex !== -1) {
        const trap = this.trapStack[trapIndex];
        trap.cleanup();
        this.trapStack.splice(trapIndex, 1);
      }
    } else {
      // Remove last trap
      const trap = this.trapStack.pop();
      if (trap) {
        trap.cleanup();
      }
    }
  }
  
  /**
   * Clear all focus traps
   */
  static clearAllFocusTraps(): void {
    this.trapStack.forEach(trap => trap.cleanup());
    this.trapStack = [];
  }
}

// Screen reader utilities
export class ScreenReaderUtils {
  private static announceElement: HTMLElement | null = null;
  
  /**
   * Initialize screen reader announcement element
   */
  static initialize(): void {
    if (this.announceElement) return;
    
    this.announceElement = document.createElement('div');
    this.announceElement.setAttribute('aria-live', 'polite');
    this.announceElement.setAttribute('aria-atomic', 'true');
    this.announceElement.className = 'sr-only';
    this.announceElement.style.cssText = `
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      padding: 0 !important;
      margin: -1px !important;
      overflow: hidden !important;
      clip: rect(0, 0, 0, 0) !important;
      white-space: nowrap !important;
      border: 0 !important;
    `;
    
    document.body.appendChild(this.announceElement);
  }
  
  /**
   * Announce message to screen readers
   */
  static announce(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
    if (!this.announceElement) {
      this.initialize();
    }
    
    if (this.announceElement) {
      this.announceElement.setAttribute('aria-live', priority);
      this.announceElement.textContent = message;
      
      // Clear after announcement
      setTimeout(() => {
        if (this.announceElement) {
          this.announceElement.textContent = '';
        }
      }, 1000);
    }
  }
  
  /**
   * Create screen reader only text
   */
  static createSROnlyText(text: string): HTMLSpanElement {
    const span = document.createElement('span');
    span.className = 'sr-only';
    span.textContent = text;
    span.style.cssText = `
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      padding: 0 !important;
      margin: -1px !important;
      overflow: hidden !important;
      clip: rect(0, 0, 0, 0) !important;
      white-space: nowrap !important;
      border: 0 !important;
    `;
    return span;
  }
}

// Reduced motion utilities
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getAnimationDuration(defaultDuration: number): number {
  return prefersReducedMotion() ? 0 : Math.min(defaultDuration, ACCESSIBILITY_CONSTANTS.ANIMATION_DURATION_LIMIT);
}

// High contrast mode detection
export function prefersHighContrast(): boolean {
  return window.matchMedia('(prefers-contrast: high)').matches;
}

// Initialize accessibility utilities
export function initializeAccessibility(): void {
  ScreenReaderUtils.initialize();
  
  // Add global styles for accessibility
  const style = document.createElement('style');
  style.textContent = `
    .sr-only {
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      padding: 0 !important;
      margin: -1px !important;
      overflow: hidden !important;
      clip: rect(0, 0, 0, 0) !important;
      white-space: nowrap !important;
      border: 0 !important;
    }
    
    .focus-visible {
      outline: 2px solid #06b6d4 !important;
      outline-offset: 2px !important;
    }
    
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    }
    
    @media (prefers-contrast: high) {
      .legal-service-marker {
        border-width: 3px !important;
      }
    }
  `;
  document.head.appendChild(style);
}

export default {
  ACCESSIBILITY_CONSTANTS,
  ARIA_ROLES,
  ARIA_PROPERTIES,
  KEYBOARD_KEYS,
  validateTouchTarget,
  ensureMinimumTouchTarget,
  calculateContrastRatio,
  validateColorContrast,
  generateAriaAttributes,
  createAccessibleMarkerLabel,
  createAccessibleJurisdictionLabel,
  setupKeyboardNavigation,
  FocusManager,
  ScreenReaderUtils,
  prefersReducedMotion,
  getAnimationDuration,
  prefersHighContrast,
  initializeAccessibility
};