'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  MapPin, 
  AlertTriangle, 
  FileText, 
  X, 
  Shield,
  LogOut,
  User,
  Briefcase,
  TrendingUp,
  Scale
} from 'lucide-react';
import { authUtils } from '@/lib/auth';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: BarChart3,
    description: 'Legal Services Overview'
  },
  {
    name: 'Legal Services',
    href: '/hotspots',
    icon: MapPin,
    description: 'Service Locations'
  },
  {
    name: 'Jurisdiction Map',
    href: '/legal-jurisdiction-map',
    icon: Scale,
    description: 'Complete India Legal Map'
  },
  {
    name: 'Alerts',
    href: '/alerts',
    icon: AlertTriangle,
    description: 'Service Alerts'
  },
  {
    name: 'Cases',
    href: '/cases',
    icon: Briefcase,
    description: 'Legal Case Management'
  },
  {
    name: 'Analytics',
    href: '/analytics',
    icon: TrendingUp,
    description: 'Legal Data Insights'
  },
  {
    name: 'Reports',
    href: '/reports',
    icon: FileText,
    description: 'Legal Reports'
  }
];

export default function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = authUtils.getUser();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      authUtils.removeToken();
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Still remove token and redirect on error
      authUtils.removeToken();
      router.push('/login');
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            data-testid="mobile-sidebar"
            onClick={onToggle}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div 
        data-tour="sidebar"
        data-testid="sidebar"
        className={`
          fixed top-0 left-0 h-full bg-gray-800/95 backdrop-blur-sm border-r border-gray-700/50 z-50
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
          w-64
        `}
        initial={{ x: -256 }}
        animate={{ 
          x: isOpen ? 0 : -256,
        }}
        transition={{ 
          type: "spring",
          stiffness: 300,
          damping: 30,
          duration: 0.3
        }}
        style={{
          // Override for large screens
          transform: typeof window !== 'undefined' && window.innerWidth >= 1024 ? 'translateX(0)' : undefined
        }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-cyan-400">LegalMap</h1>
                <p className="text-xs text-gray-400">Legal Jurisdiction</p>
              </div>
            </div>
            <button
              onClick={onToggle}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-700/50 transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navigation.map((item, index) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              
              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  whileHover={{ 
                    scale: 1.02,
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => {
                      // Close mobile menu when navigating
                      if (window.innerWidth < 1024) {
                        onToggle();
                      }
                    }}
                    className={`
                      flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group relative overflow-hidden
                      ${isActive 
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                        : 'text-gray-300 hover:bg-gray-700/50 hover:text-cyan-400'
                      }
                    `}
                    data-testid={
                      item.href === '/dashboard' ? 'nav-dashboard' :
                      item.href === '/hotspots' ? 'nav-hotspots' :
                      item.href === '/alerts' ? 'nav-alerts' :
                      item.href === '/reports' ? 'nav-reports' : undefined
                    }
                  >
                    {/* Hover glow effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 opacity-0"
                      whileHover={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                    
                    <motion.div
                      whileHover={{ rotate: 5, scale: 1.1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-gray-400 group-hover:text-cyan-400'}`} />
                    </motion.div>
                    <div className="flex-1 relative z-10">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-gray-500 group-hover:text-gray-400">
                        {item.description}
                      </div>
                    </div>
                    {isActive && (
                      <motion.div 
                        className="w-2 h-2 bg-cyan-400 rounded-full"
                        animate={{ 
                          scale: [1, 1.2, 1],
                          opacity: [0.7, 1, 0.7]
                        }}
                        transition={{ 
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      />
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </nav>

          {/* User Profile & Logout */}
          <div className="p-4 border-t border-gray-700/50">
            <div className="flex items-center space-x-3 p-3 rounded-lg bg-gray-700/30 mb-3">
              <div className="w-8 h-8 bg-cyan-500/20 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-200 truncate">
                  {user?.name || 'User'}
                </div>
                <div className="text-xs text-gray-400 truncate">
                  {user?.role || 'Role'}
                </div>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 group"
            >
              <LogOut className="w-5 h-5 text-gray-400 group-hover:text-red-400" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}