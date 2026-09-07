import React from 'react';
import { Bot, Activity, Zap, Server, Database, ShieldCheck, Terminal, Cpu } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  systemHealth: any;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, systemHealth }) => {
  const tabs = [
    { id: 'dashboard', label: 'Overview & Metrics', icon: Activity },
    { id: 'queue', label: 'Live Triage Queue', icon: Zap },
    { id: 'ai', label: 'AI & NER Engine', icon: Bot },
    { id: 'rpa', label: 'UiPath RPA Robots', icon: Terminal },
    { id: 'audit', label: 'Audit & PostgreSQL Logs', icon: Database },
  ];

  return (
    <header className="bg-[#F8F7F4] border-b-2 border-[#1B1B1B] text-[#1B1B1B] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          {/* Logo & Title */}
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight uppercase font-sans">
              TRIA.GE
            </h1>
            <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60 mt-0.5">
              v4.0.2 / Autonomous Engine • GPT-4 + UiPath
            </div>
          </div>

          {/* System Health Status Badges */}
          <div className="flex items-center space-x-4 border border-[#1B1B1B]/20 px-4 py-2 bg-white/50 text-xs font-mono">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-[#E34A33] rounded-full animate-pulse" />
              <span>SYSTEM STATUS: <strong className="text-[#E34A33]">ACTIVE_PROD</strong></span>
            </div>
            <span className="opacity-30">|</span>
            <div className="opacity-70 hidden sm:block">
              FastAPI + Redis + PostgreSQL
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-mono uppercase transition-all whitespace-nowrap border ${
                  isActive
                    ? 'bg-[#1B1B1B] text-[#F8F7F4] border-[#1B1B1B]'
                    : 'bg-transparent text-[#1B1B1B] border-[#1B1B1B]/20 hover:border-[#1B1B1B]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#E34A33]' : 'opacity-60'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

