/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { TriageQueueView } from './components/TriageQueueView';
import { AISandboxView } from './components/AISandboxView';
import { RPAJobsView } from './components/RPAJobsView';
import { AuditLogsView } from './components/AuditLogsView';
import { NewTicketModal } from './components/NewTicketModal';
import { Ticket, AuditLog, RPAJob, SystemMetrics } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [rpaJobs, setRpaJobs] = useState<RPAJob[]>([]);
  const [systemHealth, setSystemHealth] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const fetchData = async () => {
    try {
      const [metricsRes, ticketsRes, auditRes, rpaRes, healthRes] = await Promise.all([
        fetch('/api/metrics'),
        fetch('/api/tickets'),
        fetch('/api/audit-logs'),
        fetch('/api/rpa-jobs'),
        fetch('/api/health')
      ]);

      if (metricsRes.ok) setMetrics(await metricsRes.json());
      if (ticketsRes.ok) setTickets(await ticketsRes.json());
      if (auditRes.ok) setAuditLogs(await auditRes.json());
      if (rpaRes.ok) setRpaJobs(await rpaRes.json());
      if (healthRes.ok) setSystemHealth(await healthRes.json());
    } catch (err) {
      console.error("Failed to fetch backend data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        systemHealth={systemHealth}
      />

      <main className="flex-1 pb-16">
        {activeTab === 'dashboard' && (
          <DashboardView
            metrics={metrics}
            tickets={tickets}
            onOpenIngestModal={() => setIsModalOpen(true)}
            setActiveTab={setActiveTab}
          />
        )}
        {activeTab === 'queue' && (
          <TriageQueueView
            tickets={tickets}
            onOpenIngestModal={() => setIsModalOpen(true)}
            onRefresh={fetchData}
          />
        )}
        {activeTab === 'ai' && <AISandboxView />}
        {activeTab === 'rpa' && <RPAJobsView jobs={rpaJobs} onRefresh={fetchData} />}
        {activeTab === 'audit' && <AuditLogsView logs={auditLogs} onRefresh={fetchData} />}
      </main>

      <NewTicketModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onTicketIngested={fetchData}
      />
    </div>
  );
}
