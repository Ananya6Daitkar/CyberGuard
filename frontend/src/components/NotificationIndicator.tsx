'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, AlertTriangle } from 'lucide-react';

interface NotificationIndicatorProps {
  unreadCount: number;
  criticalCount: number;
  onClick?: () => void;
}

export default function NotificationIndicator({ 
  unreadCount, 
  criticalCount, 
  onClick 
}: NotificationIndicatorProps) {
  return (
    <motion.button
      onClick={onClick}
      className="relative p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
      title={`${unreadCount} unread alerts (${criticalCount} critical)`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        animate={criticalCount > 0 ? { 
          rotate: [0, -10, 10, -10, 0],
        } : {}}
        transition={{ 
          duration: 0.5,
          repeat: criticalCount > 0 ? Infinity : 0,
          repeatDelay: 2
        }}
      >
        <Bell className="w-5 h-5" />
      </motion.div>
      
      {/* Unread count badge */}
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.span 
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </motion.span>
        )}
      </AnimatePresence>
      
      {/* Critical alert indicator */}
      <AnimatePresence>
        {criticalCount > 0 && (
          <motion.div 
            className="absolute -bottom-1 -right-1"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
          >
            <motion.div 
              className="flex items-center justify-center w-4 h-4 bg-red-600 rounded-full"
              animate={{ 
                scale: [1, 1.2, 1],
              }}
              transition={{ 
                duration: 1,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <AlertTriangle className="w-2.5 h-2.5 text-white" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Pulse animation for critical alerts */}
      <AnimatePresence>
        {criticalCount > 0 && (
          <motion.div 
            className="absolute inset-0 rounded-lg bg-red-500/20"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0.2, 0.5, 0.2],
            }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  );
}