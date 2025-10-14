'use client';

import { motion } from 'framer-motion';
import DashboardLayout from '@/components/DashboardLayout';
import CybercrimeAnalytics from '@/components/CybercrimeAnalytics';

export default function AnalyticsPage() {
  return (
    <DashboardLayout currentPage="analytics">
      <motion.div 
        className="space-y-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <CybercrimeAnalytics />
      </motion.div>
    </DashboardLayout>
  );
}