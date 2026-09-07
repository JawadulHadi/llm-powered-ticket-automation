import React from 'react';
import { RPAJob } from '../types';
import { Terminal, CheckCircle2, Clock, Server, RefreshCw } from 'lucide-react';

interface RPAJobsViewProps {
  jobs: RPAJob[];
  onRefresh: () => void;
}

export const RPAJobsView: React.FC<RPAJobsViewProps> = ({ jobs, onRefresh }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">[03] RPA Orchestrator</div>
          <h1 className="text-2xl font-extrabold uppercase tracking-tight mt-1">UiPath RPA Unattended Robot Orchestrator</h1>
          <p className="font-mono text-xs opacity-70 mt-1">
            Automated backend database adjustments, ERP updates, and CRM syncs triggered via API
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="p-3 border border-[#1B1B1B]/20 bg-[#F8F7F4] hover:bg-[#1B1B1B] hover:text-[#F8F7F4] transition-colors self-start sm:self-auto"
          title="Refresh Jobs"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 font-mono text-xs">
        {jobs.map((job) => (
          <div key={job.jobId} className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 border border-[#1B1B1B] bg-[#1B1B1B] text-[#F8F7F4] flex items-center justify-center flex-shrink-0 mt-1">
                <Terminal className="w-5 h-5 text-[#E34A33]" />
              </div>
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-bold text-sm">{job.jobId}</span>
                  <span className="bg-[#F8F7F4] border border-[#1B1B1B]/20 px-2 py-0.5 text-[10px]">
                    {job.workflowName}
                  </span>
                  <span className="bg-[#EFECE9] border border-[#1B1B1B]/20 px-2 py-0.5 text-[10px]">
                    Ticket: {job.ticketId}
                  </span>
                </div>
                <p className="font-sans text-xs opacity-80 mb-2">{job.payloadSummary}</p>
                <div className="flex items-center space-x-4 text-[11px] opacity-60">
                  <span className="flex items-center">
                    <Server className="w-3.5 h-3.5 mr-1 text-[#E34A33]" />
                    Target: {job.targetSystem}
                  </span>
                  <span>Executed: {new Date(job.executedAt).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between md:justify-end space-x-3 pt-4 md:pt-0 border-t md:border-t-0 border-[#1B1B1B]/10">
              <span className="inline-flex items-center px-3 py-1 border border-emerald-600/30 bg-emerald-50 text-emerald-800 text-xs font-bold">
                ✓ COMPLETED_SUCCESS
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
