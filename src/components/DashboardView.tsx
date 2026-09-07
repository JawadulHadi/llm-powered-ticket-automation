import React from 'react';
import { SystemMetrics, Ticket } from '../types';
import { Zap, Clock, ShieldCheck, Users, Smile, TrendingUp, ArrowUpRight, Cpu, CheckCircle2, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface DashboardViewProps {
  metrics: SystemMetrics | null;
  tickets: Ticket[];
  onOpenIngestModal: () => void;
  setActiveTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ metrics, tickets, onOpenIngestModal, setActiveTab }) => {
  const automationRate = metrics ? metrics.tier1AutomationRate : 45;
  const mttr = metrics ? metrics.meanTimeToResolutionMinutes : 8.2;
  const hoursSaved = metrics ? metrics.agentHoursSavedMonthly : 1240;
  const csat = metrics ? metrics.csatIncreasePercentage : 24;

  const trendData = [
    { time: '08:00', volume: 14, autoResolved: 7 },
    { time: '10:00', volume: 42, autoResolved: 21 },
    { time: '12:00', volume: 88, autoResolved: 44 },
    { time: '14:00', volume: 76, autoResolved: 35 },
    { time: '16:00', volume: 54, autoResolved: 26 },
    { time: '18:00', volume: 32, autoResolved: 15 },
  ];

  const intentData = [
    { name: 'Billing / Invoice', count: 48, color: '#E34A33' },
    { name: 'Technical / API', count: 32, color: '#1B1B1B' },
    { name: 'Order Tracking', count: 24, color: '#666666' },
    { name: 'Enterprise Sales', count: 12, color: '#999999' },
  ];

  const recentResolved = tickets.filter(t => t.status === 'resolved_tier1').slice(0, 4);

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center border-b-2 border-[#1B1B1B] pb-12">
        <div className="lg:col-span-2 space-y-6">
          <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">
            [00] Core Architecture & Overview
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight uppercase leading-[0.95]">
            ELIMINATING<br />MANUAL<br />SUPPORT.
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl opacity-80 font-sans">
            By coupling GPT-4 generative reasoning with FastAPI asynchronous workers, Redis event queues, and UiPath unattended robotics, AutoTriage AI resolves routine tier-1 support requests in 8 minutes.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={onOpenIngestModal}
              className="bg-[#1B1B1B] text-[#F8F7F4] px-6 py-3 font-mono text-xs uppercase tracking-wider hover:bg-[#E34A33] transition-colors"
            >
              Simulate Webhook
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className="bg-transparent text-[#1B1B1B] border border-[#1B1B1B] px-6 py-3 font-mono text-xs uppercase tracking-wider hover:bg-[#1B1B1B] hover:text-[#F8F7F4] transition-colors"
            >
              Test AI Playground
            </button>
          </div>
        </div>
        <div className="border border-[#1B1B1B]/20 bg-[#EFECE9] p-6 space-y-4">
          <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">Active Modules</div>
          <ul className="list-none p-0 m-0 space-y-2 font-mono text-xs">
            <li className="flex items-center justify-between border-b border-[#1B1B1B]/10 pb-2">
              <span>[01] GPT-4 Reasoning</span>
              <span className="text-emerald-600 font-bold">ONLINE</span>
            </li>
            <li className="flex items-center justify-between border-b border-[#1B1B1B]/10 pb-2">
              <span>[02] Redis Event Queue</span>
              <span className="text-emerald-600 font-bold">HEALTHY</span>
            </li>
            <li className="flex items-center justify-between border-b border-[#1B1B1B]/10 pb-2">
              <span>[03] FastAPI Worker</span>
              <span className="text-emerald-600 font-bold">ACTIVE</span>
            </li>
            <li className="flex items-center justify-between">
              <span>[04] UiPath Robotics</span>
              <span className="text-emerald-600 font-bold">CONNECTED</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Stat Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm">
          <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">Automation Rate</div>
          <div className="text-4xl font-extrabold tracking-tight mt-3 text-[#1B1B1B]">{automationRate}%</div>
          <div className="font-mono text-[0.6rem] text-emerald-600 mt-2 uppercase">↑ Fully E2E Resolved</div>
        </div>
        <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm">
          <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">MTR (Minutes)</div>
          <div className="text-4xl font-extrabold tracking-tight mt-3 text-[#1B1B1B]">{mttr}</div>
          <div className="font-mono text-[0.6rem] text-emerald-600 mt-2 uppercase">↓ Down from 4 hours</div>
        </div>
        <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm">
          <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">Hours Saved</div>
          <div className="text-4xl font-extrabold tracking-tight mt-3 text-[#1B1B1B]">1.2K</div>
          <div className="font-mono text-[0.6rem] text-emerald-600 mt-2 uppercase">↑ Monthly productivity</div>
        </div>
        <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm">
          <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">CSAT Boost</div>
          <div className="text-4xl font-extrabold tracking-tight mt-3 text-[#E34A33]">+{csat}%</div>
          <div className="font-mono text-[0.6rem] text-emerald-600 mt-2 uppercase">↑ 24/7 SLA satisfaction</div>
        </div>
      </section>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Throughput & Automation Chart */}
        <div className="lg:col-span-2 border border-[#1B1B1B]/15 p-6 bg-white shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold uppercase tracking-tight">Throughput & Ingestion</h2>
              <p className="font-mono text-[0.65rem] opacity-60">Real-time volume processed by FastAPI & Redis queue</p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1B1B1B" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#1B1B1B" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAuto" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E34A33" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#E34A33" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                <XAxis dataKey="time" stroke="#1B1B1B" fontSize={11} fontFamily="Space Mono" />
                <YAxis stroke="#1B1B1B" fontSize={11} fontFamily="Space Mono" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1B1B1B', borderColor: '#1B1B1B', borderRadius: '0px', color: '#F8F7F4', fontFamily: 'Space Mono', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="volume" stroke="#1B1B1B" strokeWidth={2} fillOpacity={1} fill="url(#colorVolume)" name="Total Tickets" />
                <Area type="monotone" dataKey="autoResolved" stroke="#E34A33" strokeWidth={2} fillOpacity={1} fill="url(#colorAuto)" name="RPA Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Intent Distribution */}
        <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-bold uppercase tracking-tight">Intent Breakdown</h2>
            <p className="font-mono text-[0.65rem] opacity-60">Categorized by GPT-4 NER</p>
          </div>

          <div className="space-y-4 my-6">
            {intentData.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span>{item.name}</span>
                  <span className="font-bold">{item.count}%</span>
                </div>
                <div className="w-full bg-[#F8F7F4] border border-[#1B1B1B]/10 h-2">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${item.count}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border border-[#1B1B1B]/20 bg-[#EFECE9] p-4 font-mono text-[0.7rem] leading-relaxed">
            <strong>NOTE:</strong> 100% automated handling on standard billing inquiries with zero human touch required.
          </div>
        </div>
      </div>

      {/* Recent Autonomous Resolutions */}
      <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold uppercase tracking-tight">Recent Autonomous Tier-1 Resolutions</h2>
            <p className="font-mono text-[0.65rem] opacity-60">Executed end-to-end via FastAPI workers & UiPath unattended robots</p>
          </div>
          <button
            onClick={() => setActiveTab('queue')}
            className="font-mono text-xs uppercase underline tracking-wider hover:text-[#E34A33]"
          >
            View All Tickets →
          </button>
        </div>

        <div className="divide-y divide-[#1B1B1B]/10">
          {recentResolved.map((t) => (
            <div key={t.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start space-x-3">
                <div className="mt-1 w-6 h-6 border border-[#1B1B1B] bg-emerald-100 flex items-center justify-center text-emerald-800 font-mono text-xs">
                  ✓
                </div>
                <div>
                  <div className="flex items-center space-x-2 font-mono text-xs">
                    <span className="font-bold">{t.id}</span>
                    <span className="bg-[#F8F7F4] border border-[#1B1B1B]/20 px-1.5 py-0.5 text-[10px]">
                      {t.source}
                    </span>
                    <span className="text-emerald-700 font-bold">
                      {t.intent}
                    </span>
                  </div>
                  <p className="text-sm font-sans mt-1">{t.subject}</p>
                  <p className="font-mono text-[11px] opacity-60 mt-0.5">RPA Action: <code>{t.rpaActionExecuted}</code></p>
                </div>
              </div>
              <div className="text-right flex sm:flex-col items-center sm:items-end justify-between font-mono text-xs">
                <span className="bg-emerald-50 border border-emerald-600/30 text-emerald-800 px-2.5 py-1">
                  Resolved in {t.processingTimeSeconds || 42}s
                </span>
                <span className="text-[10px] opacity-60 mt-1">
                  Confidence: {Math.round((t.confidenceScore || 0.95) * 100)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
