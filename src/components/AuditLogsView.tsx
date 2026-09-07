import React, { useState } from 'react';
import { AuditLog } from '../types';
import { Database, Search, RefreshCw, ShieldCheck, Clock } from 'lucide-react';

interface AuditLogsViewProps {
  logs: AuditLog[];
  onRefresh: () => void;
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ logs, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = logs.filter(
    l =>
      l.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.ticketId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">[04] PostgreSQL Audit Log</div>
          <h1 className="text-2xl font-extrabold uppercase tracking-tight mt-1">PostgreSQL Audit & Event Stream Logs</h1>
          <p className="font-mono text-xs opacity-70 mt-1">
            Immutable classification history, webhook triggers, and latency metrics for continuous compliance
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 opacity-50" />
            <input
              type="text"
              placeholder="Search audit logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#F8F7F4] border border-[#1B1B1B]/20 pl-10 pr-4 py-2.5 font-mono text-xs text-[#1B1B1B] placeholder-[#1B1B1B]/40 focus:outline-none focus:border-[#1B1B1B]"
            />
          </div>
          <button
            onClick={onRefresh}
            className="p-3 border border-[#1B1B1B]/20 bg-[#F8F7F4] hover:bg-[#1B1B1B] hover:text-[#F8F7F4] transition-colors"
            title="Refresh Logs"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="border border-[#1B1B1B]/15 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-[#F8F7F4] border-b border-[#1B1B1B]/20 uppercase tracking-wider text-[11px] opacity-70">
                <th className="py-4 px-6">Audit ID</th>
                <th className="py-4 px-6">Timestamp</th>
                <th className="py-4 px-6">Ticket Reference</th>
                <th className="py-4 px-6">Event Type</th>
                <th className="py-4 px-6">Details</th>
                <th className="py-4 px-6">Latency</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1B1B1B]/10 font-mono text-xs">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8F7F4]/50 transition-colors">
                  <td className="py-4 px-6 font-bold">{log.id}</td>
                  <td className="py-4 px-6 opacity-70">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td className="py-4 px-6 font-bold text-[#E34A33]">{log.ticketId}</td>
                  <td className="py-4 px-6">{log.eventType}</td>
                  <td className="py-4 px-6 font-sans text-xs opacity-90 max-w-md truncate">{log.details}</td>
                  <td className="py-4 px-6 opacity-70 flex items-center space-x-1">
                    <Clock className="w-3 h-3 opacity-50" />
                    <span>{log.latencyMs}ms</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-2 py-0.5 border border-emerald-600/30 bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                      ✓ {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
