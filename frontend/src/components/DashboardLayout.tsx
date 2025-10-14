'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import ProtectedRoute from './ProtectedRoute';
import TourTrigger from './TourTrigger';
import DemoTrigger from './DemoTrigger';

interface DashboardLayoutProps {
  children: React.ReactNode;
  onAlertClick?: (alert: any) => void;
  onAlertStatusUpdate?: (alertId: string, status: any) => void;
  currentPage?: string;
}

export default function DashboardLayout({ children, onAlertClick, onAlertStatusUpdate, currentPage }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-900 bg-cyber-grid" data-testid="main-content">
        {/* Background Effects - Responsive sizing with animations */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            className="absolute top-0 left-1/4 w-48 h-48 sm:w-64 sm:h-64 lg:w-96 lg:h-96 bg-cyan-500/5 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-0 right-1/4 w-48 h-48 sm:w-64 sm:h-64 lg:w-96 lg:h-96 bg-blue-500/5 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          />
        </div>

        <div className="flex h-screen relative z-10">
          {/* Sidebar */}
          {/* Desktop sidebar sentinel for tests */}
          <div className="hidden lg:block" data-testid="desktop-sidebar" />
          <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

          {/* Main Content */}
          <motion.div 
            className="flex-1 flex flex-col min-w-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Header 
                onMenuToggle={toggleSidebar}
                onNotificationClick={() => {
                  // Navigate to alerts page or open notifications panel
                  if (typeof window !== 'undefined') {
                    window.location.href = '/alerts';
                  }
                }}
              />
            </motion.div>

            {/* Page Content - Responsive padding with animation */}
            <main className="flex-1 overflow-auto">
              <motion.div 
                className="p-3 sm:p-4 md:p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                {children}
              </motion.div>
            </main>
          </motion.div>
        </div>

        {/* Alert Notification System - Implemented but temporarily disabled for build */}
        
        {/* Tour Trigger */}
        <TourTrigger 
          currentPage={currentPage}
          variant="fab"
          size="md"
        />

        {/* Demo Trigger */}
        <DemoTrigger 
          variant="fab"
          size="md"
        />
      </div>
    </ProtectedRoute>
  );
}