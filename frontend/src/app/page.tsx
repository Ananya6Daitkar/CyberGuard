'use client';

import React from 'react';
import Link from 'next/link';
import { Scale, MapPin, BarChart3, FileText, Users, Shield, ArrowRight, Globe, Building, Gavel } from 'lucide-react';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

function HomeContent() {
  const { t } = useLanguage();

  const features = [
    {
      icon: <MapPin className="w-8 h-8" />,
      title: t.features.interactiveMapping,
      description: t.features.interactiveMappingDesc,
      href: '/legal-map'
    },
    {
      icon: <Scale className="w-8 h-8" />,
      title: t.features.legalJurisdictions,
      description: t.features.legalJurisdictionsDesc,
      href: '/legal-map'
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: t.features.analyticsDashboard,
      description: t.features.analyticsDashboardDesc,
      href: '/legal-map/analytics'
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: t.features.advancedSearch,
      description: t.features.advancedSearchDesc,
      href: '/legal-map'
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: t.features.hotspotAnalysis,
      description: t.features.hotspotAnalysisDesc,
      href: '/legal-map'
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: t.features.mobileReady,
      description: t.features.mobileReadyDesc,
      href: '/legal-map'
    }
  ];

  const territories = [
    {
      title: t.territories.jammukashmir,
      description: t.territories.jammukashmirDesc,
      icon: '🏔️'
    },
    {
      title: t.territories.ladakh,
      description: t.territories.ladakhDesc,
      icon: '🏔️'
    },
    {
      title: t.territories.arunachalPradesh,
      description: t.territories.arunachalPradeshDesc,
      icon: '🌲'
    }
  ];

  const stats = [
    { label: 'States & UTs', value: '36', icon: <Building className="w-5 h-5" /> },
    { label: 'Districts', value: '766', icon: <MapPin className="w-5 h-5" /> },
    { label: 'High Courts', value: '25', icon: <Gavel className="w-5 h-5" /> },
    { label: 'Coverage', value: '100%', icon: <Shield className="w-5 h-5" /> }
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Navigation Header */}
      <nav className="bg-slate-800 border-b border-cyan-500/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🇮🇳</span>
                <h1 className="text-xl font-bold text-cyan-400">{t.nav.title}</h1>
              </div>
              <div className="hidden md:flex items-center space-x-1 text-sm text-gray-400">
                <span>•</span>
                <span>{t.nav.subtitle}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <LanguageSwitcher />
              
              <Link 
                href="/legal-map/about"
                className="text-gray-300 hover:text-cyan-400 transition-colors text-sm"
              >
                {t.nav.about}
              </Link>
              
              <Link 
                href="/legal-map/documentation"
                className="text-gray-300 hover:text-cyan-400 transition-colors text-sm"
              >
                {t.nav.documentation}
              </Link>
              
              <Link 
                href="/legal-map/analytics"
                className="text-gray-300 hover:text-cyan-400 transition-colors text-sm"
              >
                {t.nav.analytics}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-cyan-500/20 rounded-full mb-6 animate-pulse">
            <Scale className="w-10 h-10 text-cyan-400" />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              {t.pages.home.title}
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-4 max-w-4xl mx-auto">
            {t.pages.home.subtitle}
          </p>
          
          <p className="text-lg text-gray-400 mb-8 max-w-3xl mx-auto">
            {t.pages.home.content.welcomeMessage}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link 
              href="/legal-map"
              className="inline-flex items-center px-8 py-4 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold rounded-lg transition-colors group"
            >
              {t.pages.home.content.launchMap}
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <Link 
              href="/legal-map/analytics"
              className="inline-flex items-center px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors"
            >
              {t.pages.home.content.viewAnalytics}
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="bg-slate-800/50 rounded-lg p-6 text-center border border-slate-700">
                <div className="flex items-center justify-center text-cyan-400 mb-2">
                  {stat.icon}
                </div>
                <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              {t.pages.home.content.keyFeatures}
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              {t.pages.home.content.comprehensiveTools}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Link 
                key={index}
                href={feature.href}
                className="group bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-cyan-500/50 transition-all duration-300 hover:transform hover:scale-105"
              >
                <div className="text-cyan-400 mb-4 group-hover:text-cyan-300 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors">
                  {feature.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Territorial Coverage Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              {t.pages.home.content.territorialCoverage}
            </h2>
            <p className="text-lg text-gray-400 max-w-3xl mx-auto">
              {t.pages.home.content.officialBoundaries}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {territories.map((territory, index) => (
              <div key={index} className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                <div className="text-4xl mb-4">{territory.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  {territory.title}
                </h3>
                <p className="text-gray-400">
                  {territory.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-cyan-500/10 to-blue-500/10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {t.pages.home.content.readyToExplore}
          </h2>
          <p className="text-lg text-gray-300 mb-8">
            {t.pages.home.content.startExploring}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/legal-map"
              className="inline-flex items-center px-8 py-4 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold rounded-lg transition-colors group"
            >
              {t.pages.home.content.launchMap}
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <Link 
              href="/legal-map/about"
              className="inline-flex items-center px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors"
            >
              {t.about.exploreMap}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 border-t border-slate-700 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <span className="text-2xl">🇮🇳</span>
                <h3 className="text-xl font-bold text-cyan-400">{t.nav.title}</h3>
              </div>
              <p className="text-gray-400 mb-4">
                {t.pages.home.description}
              </p>
              <div className="text-sm text-gray-500">
                {t.footer.copyright}
              </div>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <div className="space-y-2">
                <Link href="/legal-map" className="block text-gray-400 hover:text-cyan-400 transition-colors">
                  Interactive Map
                </Link>
                <Link href="/legal-map/analytics" className="block text-gray-400 hover:text-cyan-400 transition-colors">
                  {t.nav.analytics}
                </Link>
                <Link href="/legal-map/about" className="block text-gray-400 hover:text-cyan-400 transition-colors">
                  {t.nav.about}
                </Link>
                <Link href="/legal-map/documentation" className="block text-gray-400 hover:text-cyan-400 transition-colors">
                  {t.nav.documentation}
                </Link>
              </div>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <div className="space-y-2">
                <Link href="/legal-map/privacy" className="block text-gray-400 hover:text-cyan-400 transition-colors">
                  {t.footer.privacyPolicy}
                </Link>
                <Link href="/legal-map/terms" className="block text-gray-400 hover:text-cyan-400 transition-colors">
                  {t.footer.termsOfUse}
                </Link>
                <Link href="/legal-map/contact" className="block text-gray-400 hover:text-cyan-400 transition-colors">
                  {t.footer.contact}
                </Link>
              </div>
            </div>
          </div>
          
          <div className="border-t border-slate-700 pt-8 text-center">
            <p className="text-gray-400 text-sm">
              {t.footer.completeTerritorialIntegrity} • {t.footer.officialBoundaries}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function Home() {
  return (
    <LanguageProvider>
      <HomeContent />
    </LanguageProvider>
  );
}