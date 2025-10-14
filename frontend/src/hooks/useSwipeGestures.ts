'use client';

import { useEffect, useRef, useState } from 'react';

interface SwipeGestureOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number; // Minimum distance for swipe
  restraint?: number; // Maximum distance perpendicular to swipe direction
  allowedTime?: number; // Maximum time allowed for swipe
}

interface TouchPosition {
  x: number;
  y: number;
  time: number;
}

export const useSwipeGestures = (options: SwipeGestureOptions) => {
  const {
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    threshold = 100,
    restraint = 100,
    allowedTime = 300
  } = options;

  const touchStartRef = useRef<TouchPosition | null>(null);
  const elementRef = useRef<HTMLElement | null>(null);

  const handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    };
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (!touchStartRef.current) return;

    const touch = e.changedTouches[0];
    const touchEnd = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    };

    const distX = touchEnd.x - touchStartRef.current.x;
    const distY = touchEnd.y - touchStartRef.current.y;
    const elapsedTime = touchEnd.time - touchStartRef.current.time;

    // Check if swipe was fast enough
    if (elapsedTime > allowedTime) {
      touchStartRef.current = null;
      return;
    }

    // Check for horizontal swipe
    if (Math.abs(distX) >= threshold && Math.abs(distY) <= restraint) {
      if (distX > 0 && onSwipeRight) {
        onSwipeRight();
      } else if (distX < 0 && onSwipeLeft) {
        onSwipeLeft();
      }
    }
    // Check for vertical swipe
    else if (Math.abs(distY) >= threshold && Math.abs(distX) <= restraint) {
      if (distY > 0 && onSwipeDown) {
        onSwipeDown();
      } else if (distY < 0 && onSwipeUp) {
        onSwipeUp();
      }
    }

    touchStartRef.current = null;
  };

  const attachListeners = (element: HTMLElement) => {
    elementRef.current = element;
    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });
  };

  const detachListeners = () => {
    if (elementRef.current) {
      elementRef.current.removeEventListener('touchstart', handleTouchStart);
      elementRef.current.removeEventListener('touchend', handleTouchEnd);
      elementRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      detachListeners();
    };
  }, []);

  return { attachListeners, detachListeners };
};

export default useSwipeGestures;