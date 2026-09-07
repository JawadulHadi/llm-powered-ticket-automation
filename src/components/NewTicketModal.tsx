import React, { useState } from 'react';
import { X, Zap, Sparkles } from 'lucide-react';

interface NewTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTicketIngested: () => void;
}

export const NewTicketModal: React.FC<NewTicketModalProps> = ({ isOpen, onClose, onTicketIngested }) => {
  const [source, setSource] = useState<'Zendesk' | 'Jira Service Management' | 'Email'>('Zendesk');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handlePreset = (presetType: 'billing' | 'technical' | 'order' | 'enterprise') => {
    if (presetType === 'billing') {
      setSource('Zendesk');
      setCustomerName('Claire Redfield');
      setCustomerEmail('claire@umbrella-corp.io');
      setSubject('Duplicate charge on invoice #INV-5521');
      setRawText('Hello, I was charged twice for invoice #INV-5521 on August 29th for customer CUST-9921. Please refund $299.00 immediately.');
    } else if (presetType === 'technical') {
      setSource('Jira Service Management');
      setCustomerName('Dr. Alex Mercer');
      setCustomerEmail('amercer@biotech.net');
      setSubject('Error code ERR-503 during SSO login');
      setRawText('Our team is experiencing error code ERR-503 when logging into the enterprise SSO portal from IP 192.168.4.12.');
    } else if (presetType === 'order') {
      setSource('Zendesk');
      setCustomerName('Samantha Reed');
      setCustomerEmail('sreed@designstudio.com');
      setSubject('Shipping status for order #OR-4410');
      setRawText('Can you please provide the FedEx tracking number and delivery status for order #OR-4410 placed last Monday?');
    } else if (presetType === 'enterprise') {
      setSource('Zendesk');
      setCustomerName('Jonathan Vance');
      setCustomerEmail('jvance@megacorp.com');
      setSubject('Custom SLA negotiation and legal review');
      setRawText('We need our legal team to review the custom SLA addendum for our 1,000-seat annual enterprise contract renewal.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !rawText) return;

    setLoading(true);
    try {
      const res = await fetch('/api/tickets/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, customerName, customerEmail, subject, rawText })
      });
      if (res.ok) {
        onTicketIngested();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1B1B]/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white border-2 border-[#1B1B1B] w-full max-w-xl shadow-2xl overflow-hidden font-mono text-xs">
        <div className="flex items-center justify-between p-6 border-b border-[#1B1B1B]/25 bg-[#F8F7F4]">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 border border-[#1B1B1B] bg-[#1B1B1B] text-[#F8F7F4] flex items-center justify-center font-bold">
              +
            </div>
            <h2 className="text-sm font-extrabold uppercase tracking-tight">Simulate Ticket Webhook Ingestion</h2>
          </div>
          <button onClick={onClose} className="opacity-60 hover:opacity-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto bg-white">
          {/* Presets */}
          <div>
            <span className="uppercase opacity-60 block mb-2 text-[10px]">Quick Test Presets:</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handlePreset('billing')}
                className="bg-[#F8F7F4] hover:bg-[#1B1B1B] hover:text-[#F8F7F4] p-3 border border-[#1B1B1B]/20 text-left transition-colors"
              >
                💳 Billing Dispute (Tier-1 RPA)
              </button>
              <button
                type="button"
                onClick={() => handlePreset('technical')}
                className="bg-[#F8F7F4] hover:bg-[#1B1B1B] hover:text-[#F8F7F4] p-3 border border-[#1B1B1B]/20 text-left transition-colors"
              >
                ⚙️ Technical Error (API Reset)
              </button>
              <button
                type="button"
                onClick={() => handlePreset('order')}
                className="bg-[#F8F7F4] hover:bg-[#1B1B1B] hover:text-[#F8F7F4] p-3 border border-[#1B1B1B]/20 text-left transition-colors"
              >
                📦 Order Tracking (ERP Sync)
              </button>
              <button
                type="button"
                onClick={() => handlePreset('enterprise')}
                className="bg-[#F8F7F4] hover:bg-[#1B1B1B] hover:text-[#F8F7F4] p-3 border border-[#1B1B1B]/20 text-left transition-colors"
              >
                🏢 Enterprise SLA (Tier-2 Escalation)
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="opacity-60 block mb-1 text-[10px] uppercase">Webhook Source</label>
                <select
                  value={source}
                  onChange={(e: any) => setSource(e.target.value)}
                  className="w-full bg-[#F8F7F4] border border-[#1B1B1B]/20 p-2.5 text-[#1B1B1B] focus:outline-none focus:border-[#1B1B1B]"
                >
                  <option value="Zendesk">Zendesk Webhook</option>
                  <option value="Jira Service Management">Jira Service Management</option>
                  <option value="Email">Direct Email Ingestion</option>
                </select>
              </div>
              <div>
                <label className="opacity-60 block mb-1 text-[10px] uppercase">Customer Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Jane Doe"
                  className="w-full bg-[#F8F7F4] border border-[#1B1B1B]/20 p-2.5 text-[#1B1B1B] focus:outline-none focus:border-[#1B1B1B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="opacity-60 block mb-1 text-[10px] uppercase">Customer Email</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="jane@company.com"
                  className="w-full bg-[#F8F7F4] border border-[#1B1B1B]/20 p-2.5 text-[#1B1B1B] focus:outline-none focus:border-[#1B1B1B]"
                />
              </div>
              <div>
                <label className="opacity-60 block mb-1 text-[10px] uppercase">Ticket Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Issue subject summary..."
                  className="w-full bg-[#F8F7F4] border border-[#1B1B1B]/20 p-2.5 text-[#1B1B1B] focus:outline-none focus:border-[#1B1B1B]"
                />
              </div>
            </div>

            <div>
              <label className="opacity-60 block mb-1 text-[10px] uppercase">Ticket Body / Unstructured Text</label>
              <textarea
                required
                rows={4}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Describe the support request including invoice numbers, error codes, or order IDs..."
                className="w-full bg-[#F8F7F4] border border-[#1B1B1B]/20 p-3 text-[#1B1B1B] focus:outline-none focus:border-[#1B1B1B] font-mono"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-[#1B1B1B]/15">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-[#1B1B1B]/20 bg-[#F8F7F4] hover:bg-[#1B1B1B] hover:text-[#F8F7F4] transition-colors uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#1B1B1B] text-[#F8F7F4] hover:bg-[#E34A33] disabled:opacity-50 px-6 py-2 uppercase tracking-wider transition-colors flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Ingesting & Triaging...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Ingest Webhook & Run Bot</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
