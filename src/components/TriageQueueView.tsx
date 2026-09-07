import React, { useState } from 'react';
import { Ticket } from '../types';
import { Zap, Search, Filter, Plus, CheckCircle2, AlertTriangle, Clock, RefreshCw, Terminal, ChevronRight } from 'lucide-react';

interface TriageQueueViewProps {
  tickets: Ticket[];
  onOpenIngestModal: () => void;
  onRefresh: () => void;
}

export const TriageQueueView: React.FC<TriageQueueViewProps> = ({ tickets, onOpenIngestModal, onRefresh }) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(tickets[0] || null);

  const filteredTickets = tickets.filter(t => {
    const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchesSearch =
      t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.rawText.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top bar with actions */}
      <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">[01] Live Queue</div>
          <h1 className="text-2xl font-extrabold uppercase tracking-tight mt-1">Live Ticket Triage Queue</h1>
          <p className="font-mono text-xs opacity-70 mt-1">
            Real-time webhook events buffered in Redis queue and processed by FastAPI & GPT-4
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={onRefresh}
            className="p-3 border border-[#1B1B1B]/20 bg-[#F8F7F4] hover:bg-[#1B1B1B] hover:text-[#F8F7F4] transition-colors"
            title="Refresh Queue"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenIngestModal}
            className="bg-[#1B1B1B] text-[#F8F7F4] font-mono text-xs uppercase px-4 py-3 tracking-wider hover:bg-[#E34A33] transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Simulate Webhook</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0 font-mono text-xs">
          {['all', 'resolved_tier1', 'escalated_tier2'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 border uppercase tracking-wider transition-all whitespace-nowrap ${
                filterStatus === status
                  ? 'bg-[#1B1B1B] text-[#F8F7F4] border-[#1B1B1B]'
                  : 'bg-white text-[#1B1B1B] border-[#1B1B1B]/20 hover:border-[#1B1B1B]'
              }`}
            >
              {status === 'all' ? 'All Tickets' : status === 'resolved_tier1' ? 'Tier-1 RPA Resolved' : 'Tier-2 Escalated'}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 opacity-50" />
          <input
            type="text"
            placeholder="Search tickets by ID, customer, keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-80 bg-white border border-[#1B1B1B]/20 pl-10 pr-4 py-3 font-mono text-xs text-[#1B1B1B] placeholder-[#1B1B1B]/40 focus:outline-none focus:border-[#1B1B1B]"
          />
        </div>
      </div>

      {/* Split view: List on left, details on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ticket List */}
        <div className="lg:col-span-5 space-y-3 max-h-[700px] overflow-y-auto pr-1">
          {filteredTickets.length === 0 ? (
            <div className="border border-[#1B1B1B]/15 bg-white p-8 text-center font-mono text-xs opacity-60">
              No tickets found matching your filter.
            </div>
          ) : (
            filteredTickets.map((t) => {
              const isSelected = selectedTicket?.id === t.id;
              const isResolved = t.status === 'resolved_tier1';
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTicket(t)}
                  className={`border p-4 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-2 border-[#1B1B1B] bg-white shadow-sm'
                      : 'border-[#1B1B1B]/15 bg-white/70 hover:border-[#1B1B1B]/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold">{t.id}</span>
                      <span className="font-mono text-[10px] bg-[#F8F7F4] border border-[#1B1B1B]/20 px-1.5 py-0.5">
                        {t.source}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[10px] px-2.5 py-1 border flex items-center space-x-1 ${
                        isResolved
                          ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800'
                          : 'border-amber-600/30 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {isResolved ? '✓ Resolved' : '▲ Escalated'}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-[#1B1B1B] line-clamp-1 mb-1">
                    {t.subject}
                  </h3>
                  <p className="text-xs opacity-75 line-clamp-2 mb-3 font-sans">
                    {t.rawText}
                  </p>

                  <div className="flex items-center justify-between font-mono text-[11px] opacity-60 pt-2 border-t border-[#1B1B1B]/10">
                    <span className="font-bold text-[#E34A33]">{t.intent || 'Classifying...'}</span>
                    <span>{new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Ticket Details Panel */}
        <div className="lg:col-span-7">
          {selectedTicket ? (
            <div className="border border-[#1B1B1B]/15 bg-white p-6 shadow-sm sticky top-24 space-y-6">
              <div className="flex items-start justify-between border-b border-[#1B1B1B]/10 pb-4">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-mono text-sm font-bold">{selectedTicket.id}</span>
                    <span className="font-mono text-xs bg-[#F8F7F4] border border-[#1B1B1B]/20 px-2 py-0.5">
                      {selectedTicket.source}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold tracking-tight">{selectedTicket.subject}</h2>
                </div>
                <div className="text-right">
                  <span
                    className={`font-mono text-xs px-3 py-1 border ${
                      selectedTicket.status === 'resolved_tier1'
                        ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 font-bold'
                        : 'border-amber-600/30 bg-amber-50 text-amber-800 font-bold'
                    }`}
                  >
                    {selectedTicket.status === 'resolved_tier1' ? 'Tier-1 E2E Resolved' : 'Tier-2 Escalation'}
                  </span>
                </div>
              </div>

              {/* Customer info */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border border-[#1B1B1B]/10 bg-[#F8F7F4] p-4 font-mono text-xs">
                <div>
                  <span className="opacity-60 block text-[10px]">Customer Name</span>
                  <strong>{selectedTicket.customerName}</strong>
                </div>
                <div>
                  <span className="opacity-60 block text-[10px]">Customer Email</span>
                  <strong>{selectedTicket.customerEmail}</strong>
                </div>
                <div>
                  <span className="opacity-60 block text-[10px]">Confidence Score</span>
                  <strong className="text-emerald-700">
                    {Math.round((selectedTicket.confidenceScore || 0.95) * 100)}%
                  </strong>
                </div>
              </div>

              {/* Raw Ticket Text */}
              <div>
                <h4 className="font-mono text-xs uppercase opacity-60 mb-2">Original Ticket Payload</h4>
                <div className="border border-[#1B1B1B]/10 bg-[#F8F7F4] p-4 font-mono text-xs leading-relaxed">
                  {selectedTicket.rawText}
                </div>
              </div>

              {/* NER Extracted Entities */}
              {selectedTicket.extractedEntities && Object.keys(selectedTicket.extractedEntities).length > 0 && (
                <div>
                  <h4 className="font-mono text-xs uppercase opacity-60 mb-2">Named Entity Recognition (NER)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.entries(selectedTicket.extractedEntities).map(([key, value]) => (
                      <div key={key} className="border border-[#1B1B1B]/20 bg-white p-3 font-mono text-xs">
                        <span className="opacity-60 block text-[10px] uppercase">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <strong className="text-[#E34A33]">{String(value)}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Resolution or Escalation Summary */}
              <div className="border border-[#1B1B1B] bg-[#1B1B1B] text-[#F8F7F4] p-4 font-mono text-xs space-y-2">
                <div className="flex items-center space-x-2 text-[#E34A33] font-bold">
                  <Terminal className="w-4 h-4" />
                  <span>Autonomous Engine Execution Log</span>
                </div>
                <p className="opacity-90 leading-relaxed font-sans">
                  {selectedTicket.resolutionSummary || "Ticket processed successfully through FastAPI worker pipeline."}
                </p>
                {selectedTicket.rpaActionExecuted && (
                  <div className="pt-2 border-t border-white/10 text-[11px] text-emerald-400 font-mono">
                    UiPath Robot Triggered: {selectedTicket.rpaActionExecuted}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="border border-[#1B1B1B]/15 bg-white p-12 text-center font-mono text-xs opacity-60">
              Select a ticket from the left queue to view detailed AI classification and RPA logs.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
