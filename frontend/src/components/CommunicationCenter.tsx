'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, 
  Phone, 
  Mail, 
  Users, 
  Send, 
  Bell,
  AlertTriangle,
  Shield,
  Headphones,
  Radio,
  Satellite,
  X
} from 'lucide-react';

interface CommunicationProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: Date;
  type: 'alert' | 'update' | 'coordination' | 'emergency';
  priority: 'low' | 'medium' | 'high' | 'critical';
}

interface Contact {
  id: string;
  name: string;
  role: string;
  department: string;
  status: 'online' | 'offline' | 'busy';
  avatar?: string;
}

const CommunicationCenter: React.FC<CommunicationProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'messages' | 'contacts' | 'emergency'>('messages');
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedContact, setSelectedContact] = useState<string | null>(null);

  // Mock data for demonstration
  const contacts: Contact[] = [
    { id: '1', name: 'DCP Cyber Crime', role: 'Deputy Commissioner', department: 'Delhi Police', status: 'online' },
    { id: '2', name: 'SP Investigation', role: 'Superintendent', department: 'Mumbai Police', status: 'online' },
    { id: '3', name: 'ACP Fraud Unit', role: 'Assistant Commissioner', department: 'Bangalore Police', status: 'busy' },
    { id: '4', name: 'Inspector Cyber Cell', role: 'Inspector', department: 'Hyderabad Police', status: 'online' },
    { id: '5', name: 'CERT-In Team', role: 'Incident Response', department: 'CERT-In', status: 'online' },
    { id: '6', name: 'RBI Fraud Monitoring', role: 'Senior Analyst', department: 'Reserve Bank of India', status: 'offline' },
    { id: '7', name: 'NPCI Security', role: 'Security Head', department: 'NPCI', status: 'online' },
    { id: '8', name: 'CBI Cyber Division', role: 'Joint Director', department: 'CBI', status: 'busy' }
  ];

  const emergencyContacts = [
    { name: 'National Cyber Crime Helpline', number: '1930', type: 'emergency' },
    { name: 'Police Control Room', number: '100', type: 'emergency' },
    { name: 'CERT-In Incident Response', number: '+91-11-24368572', type: 'technical' },
    { name: 'RBI Banking Ombudsman', number: '14448', type: 'banking' },
    { name: 'NPCI Customer Care', number: '1800-1201-740', type: 'payment' }
  ];

  useEffect(() => {
    // Simulate incoming messages
    const mockMessages: Message[] = [
      {
        id: '1',
        sender: 'DCP Cyber Crime',
        content: 'High-priority UPI fraud case detected in Connaught Place area. Requesting immediate coordination.',
        timestamp: new Date(Date.now() - 300000),
        type: 'alert',
        priority: 'high'
      },
      {
        id: '2', 
        sender: 'CERT-In Team',
        content: 'New phishing campaign targeting banking customers. Updated IOCs shared in the system.',
        timestamp: new Date(Date.now() - 600000),
        type: 'update',
        priority: 'medium'
      },
      {
        id: '3',
        sender: 'SP Investigation',
        content: 'Coordinated operation successful. 15 suspects apprehended in Mumbai fraud ring.',
        timestamp: new Date(Date.now() - 900000),
        type: 'coordination',
        priority: 'medium'
      }
    ];
    setMessages(mockMessages);
  }, []);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedContact) return;

    const message: Message = {
      id: Date.now().toString(),
      sender: 'You',
      content: newMessage,
      timestamp: new Date(),
      type: 'coordination',
      priority: 'medium'
    };

    setMessages(prev => [message, ...prev]);
    setNewMessage('');
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'high': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'low': return 'text-green-400 bg-green-500/20 border-green-500/30';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-400';
      case 'busy': return 'bg-yellow-400';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-slate-800 rounded-lg border border-gray-700 w-full max-w-4xl h-[80vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <Radio className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Communication Center</h2>
                <p className="text-sm text-gray-400">Inter-agency coordination & alerts</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-gray-700">
            {[
              { id: 'messages', label: 'Messages', icon: MessageCircle },
              { id: 'contacts', label: 'Contacts', icon: Users },
              { id: 'emergency', label: 'Emergency', icon: AlertTriangle }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-3 transition-colors ${
                  activeTab === tab.id
                    ? 'text-cyan-400 border-b-2 border-cyan-400'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'messages' && (
              <div className="h-full flex">
                {/* Messages List */}
                <div className="flex-1 flex flex-col">
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-slate-700/50 rounded-lg p-4 border border-gray-600/50"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-white">{message.sender}</span>
                            <span className={`px-2 py-1 text-xs rounded-full border ${getPriorityColor(message.priority)}`}>
                              {message.priority.toUpperCase()}
                            </span>
                          </div>
                          <span className="text-xs text-gray-400">
                            {message.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-gray-300 text-sm">{message.content}</p>
                      </motion.div>
                    ))}
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t border-gray-700">
                    <div className="flex space-x-2">
                      <select
                        value={selectedContact || ''}
                        onChange={(e) => setSelectedContact(e.target.value)}
                        className="px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500"
                      >
                        <option value="">Select recipient...</option>
                        {contacts.filter(c => c.status === 'online').map((contact) => (
                          <option key={contact.id} value={contact.id}>
                            {contact.name} - {contact.department}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500"
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim() || !selectedContact}
                        className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'contacts' && (
              <div className="p-4 space-y-3 overflow-y-auto h-full">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg border border-gray-600/50"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <div className="w-10 h-10 bg-cyan-500/20 rounded-full flex items-center justify-center">
                          <Shield className="w-5 h-5 text-cyan-400" />
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-800 ${getStatusColor(contact.status)}`} />
                      </div>
                      <div>
                        <p className="font-medium text-white">{contact.name}</p>
                        <p className="text-sm text-gray-400">{contact.role}</p>
                        <p className="text-xs text-gray-500">{contact.department}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="p-2 text-gray-400 hover:text-cyan-400 transition-colors">
                        <MessageCircle className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-green-400 transition-colors">
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'emergency' && (
              <div className="p-4 space-y-4 overflow-y-auto h-full">
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    <h3 className="font-semibold text-red-400">Emergency Protocols</h3>
                  </div>
                  <p className="text-sm text-gray-300">
                    Use these contacts for immediate assistance during critical cybercrime incidents.
                  </p>
                </div>

                {emergencyContacts.map((contact, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg border border-gray-600/50"
                  >
                    <div>
                      <p className="font-medium text-white">{contact.name}</p>
                      <p className="text-sm text-gray-400 capitalize">{contact.type} Support</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-cyan-400 font-mono">{contact.number}</span>
                      <button className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors">
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CommunicationCenter;