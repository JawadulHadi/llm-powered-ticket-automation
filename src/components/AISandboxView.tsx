import React, { useState } from 'react';
import { Bot, Sparkles, Send, Cpu, CheckCircle2, AlertCircle } from 'lucide-react';

export const AISandboxView: React.FC = () => {
  const [inputText, setInputText] = useState(
    "Hi, I was incorrectly charged $249.00 on my corporate invoice #INV-7741 on August 29th for customer CUST-8812. Please refund immediately!"
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const samplePrompts = [
    "Billing Dispute: Incorrect charge on invoice #INV-9921 for CUST-4412",
    "Technical Error: Getting error code ERR-503 when calling API endpoint",
    "Order Tracking: Where is my hardware shipment for order #OR-5510?",
    "Enterprise Account: Custom SLA review and contract addendum for 500 users"
  ];

  const handleAnalyze = async (textToAnalyze?: string) => {
    const query = textToAnalyze || inputText;
    if (!query.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: query })
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm space-y-6">
        <div className="flex items-center space-x-3 border-b border-[#1B1B1B]/10 pb-4">
          <div className="w-10 h-10 border border-[#1B1B1B] bg-[#1B1B1B] text-[#F8F7F4] flex items-center justify-center font-mono">
            AI
          </div>
          <div>
            <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] opacity-60">[02] AI Engine Sandbox</div>
            <h1 className="text-xl font-extrabold uppercase tracking-tight">AI & Named Entity Recognition (NER) Sandbox</h1>
          </div>
        </div>

        {/* Preset Samples */}
        <div>
          <span className="font-mono text-xs uppercase opacity-60 block mb-2">Sample Support Scenarios:</span>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {samplePrompts.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInputText(sample);
                  handleAnalyze(sample);
                }}
                className="border border-[#1B1B1B]/20 bg-[#F8F7F4] hover:bg-[#1B1B1B] hover:text-[#F8F7F4] px-3 py-2 text-left transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {/* Input Textarea */}
        <div className="space-y-3">
          <textarea
            rows={4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter unstructured customer ticket text here..."
            className="w-full bg-[#F8F7F4] border border-[#1B1B1B]/20 p-4 font-mono text-xs text-[#1B1B1B] placeholder-[#1B1B1B]/40 focus:outline-none focus:border-[#1B1B1B]"
          />
          <div className="flex justify-end">
            <button
              onClick={() => handleAnalyze()}
              disabled={loading}
              className="bg-[#1B1B1B] text-[#F8F7F4] font-mono text-xs uppercase px-6 py-3 tracking-wider hover:bg-[#E34A33] transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Processing LLM NER...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Run Autonomous Triage</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Result Display */}
      {result && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm space-y-4">
            <h2 className="font-mono text-xs uppercase opacity-60 flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-[#E34A33]" />
              <span>Classification & Sentiment</span>
            </h2>

            <div className="grid grid-cols-2 gap-4 font-mono text-xs">
              <div className="border border-[#1B1B1B]/10 bg-[#F8F7F4] p-3">
                <span className="opacity-60 block text-[10px]">Detected Intent</span>
                <strong className="text-[#E34A33] text-sm">{result.intent}</strong>
              </div>
              <div className="border border-[#1B1B1B]/10 bg-[#F8F7F4] p-3">
                <span className="opacity-60 block text-[10px]">Sentiment Analysis</span>
                <strong className="text-sm">{result.sentiment}</strong>
              </div>
              <div className="border border-[#1B1B1B]/10 bg-[#F8F7F4] p-3">
                <span className="opacity-60 block text-[10px]">Urgency Level</span>
                <strong className="text-red-600 text-sm">{result.urgency}</strong>
              </div>
              <div className="border border-[#1B1B1B]/10 bg-[#F8F7F4] p-3">
                <span className="opacity-60 block text-[10px]">Model Confidence</span>
                <strong className="text-emerald-700 text-sm">
                  {Math.round((result.confidence || 0.95) * 100)}%
                </strong>
              </div>
            </div>

            <div className="border border-[#1B1B1B]/20 bg-[#EFECE9] p-4 font-mono text-xs">
              <span className="font-bold block mb-1">Recommended Resolution Path:</span>
              <p className="font-sans text-sm opacity-90">{result.recommendedAction || result.summary}</p>
            </div>
          </div>

          <div className="border border-[#1B1B1B]/15 p-6 bg-white shadow-sm space-y-4">
            <h2 className="font-mono text-xs uppercase opacity-60 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#E34A33]" />
              <span>Extracted Entities (NER)</span>
            </h2>

            {result.extractedEntities && Object.keys(result.extractedEntities).length > 0 ? (
              <div className="space-y-2 font-mono text-xs">
                {Object.entries(result.extractedEntities).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between border border-[#1B1B1B]/10 bg-[#F8F7F4] px-4 py-3">
                    <span className="opacity-60 uppercase">{key.replace(/([A-Z])/g, ' $1')}</span>
                    <strong className="border border-[#1B1B1B]/20 bg-white px-2 py-0.5 text-[#E34A33]">
                      {String(val)}
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="font-mono text-xs opacity-60">No specific entity parameters detected in text.</p>
            )}

            <div className="border border-[#1B1B1B] bg-[#1B1B1B] text-[#F8F7F4] p-4 font-mono text-xs space-y-1">
              <span className="opacity-50 block text-[10px]">// JSON Schema Validation Output</span>
              <pre className="text-emerald-400 overflow-x-auto text-[11px]">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
