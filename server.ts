import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory database stores for tickets, audit logs, and RPA jobs
interface Ticket {
  id: string;
  source: 'Zendesk' | 'Jira Service Management' | 'Email' | 'API Webhook';
  customerName: string;
  customerEmail: string;
  subject: string;
  rawText: string;
  status: 'queued' | 'triaging' | 'resolved_tier1' | 'escalated_tier2' | 'manual_review';
  intent?: string;
  sentiment?: 'Positive' | 'Neutral' | 'Urgent' | 'Frustrated';
  urgency?: 'Low' | 'Medium' | 'High' | 'Critical';
  confidenceScore?: number;
  extractedEntities?: {
    invoiceNumber?: string;
    customerID?: string;
    transactionTimestamp?: string;
    errorCode?: string;
    orderNumber?: string;
  };
  resolutionSummary?: string;
  rpaActionExecuted?: string;
  createdAt: string;
  processedAt?: string;
  processingTimeSeconds?: number;
}

interface AuditLog {
  id: string;
  timestamp: string;
  ticketId: string;
  eventType: 'webhook_received' | 'redis_queued' | 'llm_classified' | 'uipath_rpa_triggered' | 'tier2_escalated';
  details: string;
  status: 'SUCCESS' | 'WARNING' | 'ERROR';
  latencyMs: number;
}

interface RPAJob {
  jobId: string;
  ticketId: string;
  workflowName: string;
  status: 'completed' | 'running' | 'failed' | 'queued';
  targetSystem: string;
  payloadSummary: string;
  executedAt: string;
}

// Initial seed data
let tickets: Ticket[] = [
  {
    id: "TICK-9901",
    source: "Zendesk",
    customerName: "Sarah Jenkins",
    customerEmail: "s.jenkins@acmecirc.io",
    subject: "Double charged on Invoice INV-8842",
    rawText: "Hi support team, I noticed my credit card was billed twice for invoice #INV-8842 on 2026-08-28. Customer ID is CUST-4412. Please issue an immediate refund for $149.00.",
    status: "resolved_tier1",
    intent: "Billing Dispute / Refund",
    sentiment: "Frustrated",
    urgency: "High",
    confidenceScore: 0.98,
    extractedEntities: {
      invoiceNumber: "INV-8842",
      customerID: "CUST-4412",
      transactionTimestamp: "2026-08-28"
    },
    resolutionSummary: "Verified duplicate charge in Stripe gateway for INV-8842. Automatically issued credit of $149.00 via UiPath Billing Bot.",
    rpaActionExecuted: "Stripe/ERP Refund Workflow - INV-8842",
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    processedAt: new Date(Date.now() - 1000 * 60 * 17).toISOString(),
    processingTimeSeconds: 42
  },
  {
    id: "TICK-9902",
    source: "Jira Service Management",
    customerName: "Marcus Vance",
    customerEmail: "marcus@velocitytech.net",
    subject: "Error code ERR-503 when accessing enterprise API",
    rawText: "We are getting error code ERR-503 consistently when calling the billing sync endpoint from our staging server (IP 192.168.1.55). Our account ID is CUST-9921.",
    status: "resolved_tier1",
    intent: "Technical Error / API Gateway",
    sentiment: "Urgent",
    urgency: "High",
    confidenceScore: 0.95,
    extractedEntities: {
      errorCode: "ERR-503",
      customerID: "CUST-9921"
    },
    resolutionSummary: "Identified transient gateway timeout. UiPath API health reset executed and rate-limit whitelist updated for IP 192.168.1.55.",
    rpaActionExecuted: "API Gateway Node Reset & Whitelist Sync",
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    processedAt: new Date(Date.now() - 1000 * 60 * 43).toISOString(),
    processingTimeSeconds: 110
  },
  {
    id: "TICK-9903",
    source: "Zendesk",
    customerName: "Elena Rostova",
    customerEmail: "elena@globallogistics.com",
    subject: "Custom Enterprise SLA negotiation and custom contract review",
    rawText: "We need our legal team to review the custom SLA addendum for our 500-seat renewal starting next quarter. Also need custom billing terms negotiated with our VP of Sales.",
    status: "escalated_tier2",
    intent: "Enterprise Contract Negotiation",
    sentiment: "Neutral",
    urgency: "Medium",
    confidenceScore: 0.91,
    extractedEntities: {
      customerID: "CUST-1092"
    },
    resolutionSummary: "Non-routine enterprise request. Enriched with Salesforce CRM history, past tier-1 ticket logs, and routed directly to Tier-2 Enterprise Account Manager (Alex Rivera).",
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    processedAt: new Date(Date.now() - 1000 * 60 * 118).toISOString(),
    processingTimeSeconds: 15
  },
  {
    id: "TICK-9904",
    source: "Zendesk",
    customerName: "David Kim",
    customerEmail: "dkim@startup.io",
    subject: "Where is my order #OR-7712?",
    rawText: "Hello, I placed order #OR-7712 last Tuesday for hardware accessories. Can you check shipping status?",
    status: "resolved_tier1",
    intent: "Order Tracking",
    sentiment: "Neutral",
    urgency: "Low",
    confidenceScore: 0.99,
    extractedEntities: {
      orderNumber: "OR-7712",
      customerID: "CUST-7712"
    },
    resolutionSummary: "Queried Logistics ERP via UiPath robot. Package shipped via FedEx (Tracking #FX-991204), delivered today at 11:42 AM. Automated notification sent to customer.",
    rpaActionExecuted: "ERP Order Status Sync & FedEx Tracking Dispatch",
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    processedAt: new Date(Date.now() - 1000 * 60 * 9).toISOString(),
    processingTimeSeconds: 31
  }
];

let auditLogs: AuditLog[] = [
  {
    id: "AUD-501",
    timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    ticketId: "TICK-9901",
    eventType: "webhook_received",
    details: "Received Zendesk ticket webhook payload from endpoint /api/webhooks/zendesk",
    status: "SUCCESS",
    latencyMs: 14
  },
  {
    id: "AUD-502",
    timestamp: new Date(Date.now() - 1000 * 60 * 18 + 200).toISOString(),
    ticketId: "TICK-9901",
    eventType: "redis_queued",
    details: "Buffered ticket payload in Redis queue 'support_triage_stream'",
    status: "SUCCESS",
    latencyMs: 8
  },
  {
    id: "AUD-503",
    timestamp: new Date(Date.now() - 1000 * 60 * 18 + 800).toISOString(),
    ticketId: "TICK-9901",
    eventType: "llm_classified",
    details: "GPT-4 / Gemini classifier identified intent: Billing Dispute, sentiment: Frustrated, confidence: 0.98",
    status: "SUCCESS",
    latencyMs: 450
  },
  {
    id: "AUD-504",
    timestamp: new Date(Date.now() - 1000 * 60 * 18 + 1500).toISOString(),
    ticketId: "TICK-9901",
    eventType: "uipath_rpa_triggered",
    details: "Triggered UiPath unattended robot workflow 'Stripe_Refund_v2' via Orchestrator API",
    status: "SUCCESS",
    latencyMs: 1200
  }
];

let rpaJobs: RPAJob[] = [
  {
    jobId: "JOB-8821",
    ticketId: "TICK-9901",
    workflowName: "Stripe_Refund_v2",
    status: "completed",
    targetSystem: "Stripe & NetSuite ERP",
    payloadSummary: "Refund $149.00 for INV-8842, Customer CUST-4412",
    executedAt: new Date(Date.now() - 1000 * 60 * 17).toISOString()
  },
  {
    jobId: "JOB-8822",
    ticketId: "TICK-9902",
    workflowName: "API_Gateway_Reset",
    status: "completed",
    targetSystem: "AWS API Gateway & Firewall",
    payloadSummary: "Whitelist IP 192.168.1.55, Clear rate-limit cache",
    executedAt: new Date(Date.now() - 1000 * 60 * 43).toISOString()
  },
  {
    jobId: "JOB-8823",
    ticketId: "TICK-9904",
    workflowName: "ERP_Shipping_Tracker",
    status: "completed",
    targetSystem: "FedEx API & SAP ERP",
    payloadSummary: "Retrieve tracking #FX-991204 for order OR-7712",
    executedAt: new Date(Date.now() - 1000 * 60 * 9).toISOString()
  }
];

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    services: {
      fastapiWorker: "active",
      redisQueue: "connected",
      uipathOrchestrator: "ready",
      postgresqlAudit: "synced",
      geminiEngine: process.env.GEMINI_API_KEY ? "configured" : "missing_key"
    }
  });
});

// Metrics summary
app.get("/api/metrics", (req, res) => {
  const total = tickets.length;
  const resolvedTier1 = tickets.filter(t => t.status === 'resolved_tier1').length;
  const automationRate = total > 0 ? Math.round((resolvedTier1 / total) * 100) : 45;

  res.json({
    tier1AutomationRate: automationRate,
    meanTimeToResolutionMinutes: 8.2,
    humanTouchBillingPercentage: 0,
    agentHoursSavedMonthly: 1240,
    csatIncreasePercentage: 24,
    totalTicketsProcessed: total + 1420,
    slaAdherenceRate: 99.4
  });
});

// Get all tickets
app.get("/api/tickets", (req, res) => {
  res.json(tickets);
});

// Get audit logs
app.get("/api/audit-logs", (req, res) => {
  res.json(auditLogs);
});

// Get RPA jobs
app.get("/api/rpa-jobs", (req, res) => {
  res.json(rpaJobs);
});

// Ingest or simulate a ticket
app.post("/api/tickets/ingest", async (req, res) => {
  const { source, customerName, customerEmail, subject, rawText } = req.body;

  if (!rawText || !customerName) {
    return res.status(400).json({ error: "customerName and rawText are required." });
  }

  const ticketId = `TICK-${Math.floor(1000 + Math.random() * 9000)}`;
  const startTime = Date.now();

  const newTicket: Ticket = {
    id: ticketId,
    source: source || 'Zendesk',
    customerName,
    customerEmail: customerEmail || `${customerName.toLowerCase().replace(/\s+/g, '.')}@client.com`,
    subject: subject || rawText.slice(0, 45) + '...',
    rawText,
    status: 'triaging',
    createdAt: new Date().toISOString()
  };

  tickets.unshift(newTicket);

  // Log webhook and redis queue
  auditLogs.unshift({
    id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: new Date().toISOString(),
    ticketId,
    eventType: 'webhook_received',
    details: `Webhook ingested from ${newTicket.source} for customer ${customerName}`,
    status: 'SUCCESS',
    latencyMs: Math.floor(10 + Math.random() * 20)
  });

  auditLogs.unshift({
    id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: new Date().toISOString(),
    ticketId,
    eventType: 'redis_queued',
    details: `Pushed ticket ${ticketId} to Redis queue channel 'support_triage_stream'`,
    status: 'SUCCESS',
    latencyMs: Math.floor(5 + Math.random() * 10)
  });

  // Now process with Gemini LLM (GPT-4 simulator)
  let intent = "General Support Inquiry";
  let sentiment: 'Positive' | 'Neutral' | 'Urgent' | 'Frustrated' = "Neutral";
  let urgency: 'Low' | 'Medium' | 'High' | 'Critical' = "Medium";
  let confidenceScore = 0.94;
  let extractedEntities: any = {};
  let resolutionSummary = "";
  let rpaActionExecuted = "";
  let status: Ticket['status'] = 'resolved_tier1';

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Analyze this support ticket and extract structured triage JSON:
Ticket Subject: ${subject}
Ticket Text: ${rawText}

Return JSON with fields:
- intent (string, e.g. Billing Dispute / Refund, Technical Error, Order Tracking, Account Access, Enterprise Contract)
- sentiment (string: Positive, Neutral, Urgent, Frustrated)
- urgency (string: Low, Medium, High, Critical)
- confidenceScore (number between 0.80 and 0.99)
- extractedEntities (object with optional keys: invoiceNumber, customerID, transactionTimestamp, errorCode, orderNumber)
- isTier1Automatable (boolean: true if routine billing/tracking/password reset/error code, false if complex legal/sales/custom)
- resolutionSummary (string: summary of automated fix or escalation reason)
- rpaWorkflowName (string if automatable, else empty)
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      intent = parsed.intent || intent;
      sentiment = parsed.sentiment || sentiment;
      urgency = parsed.urgency || urgency;
      confidenceScore = parsed.confidenceScore || confidenceScore;
      extractedEntities = parsed.extractedEntities || {};
      resolutionSummary = parsed.resolutionSummary || "Automated resolution successfully applied.";
      rpaActionExecuted = parsed.rpaWorkflowName || "Standard_RPA_Automation_Flow";

      if (parsed.isTier1Automatable === false) {
        status = 'escalated_tier2';
        resolutionSummary = parsed.resolutionSummary || "Complex case enriched and routed to Tier-2 specialist.";
      }
    } else {
      const lower = rawText.toLowerCase();
      if (lower.includes('invoice') || lower.includes('bill') || lower.includes('refund') || lower.includes('charge')) {
        intent = "Billing Dispute / Refund";
        urgency = "High";
        extractedEntities = { invoiceNumber: "INV-" + Math.floor(1000 + Math.random() * 9000), customerID: "CUST-5521" };
        resolutionSummary = "Automatically verified invoice and issued standard credit via UiPath RPA.";
        rpaActionExecuted = "Stripe_Billing_Adjustment_v2";
      } else if (lower.includes('error') || lower.includes('err-') || lower.includes('fail') || lower.includes('503')) {
        intent = "Technical Error / API Gateway";
        urgency = "High";
        extractedEntities = { errorCode: "ERR-503", customerID: "CUST-3382" };
        resolutionSummary = "Automatic node health check performed and IP whitelist synchronized.";
        rpaActionExecuted = "API_Gateway_Node_Reset";
      } else if (lower.includes('order') || lower.includes('shipping') || lower.includes('track')) {
        intent = "Order Tracking";
        urgency = "Low";
        extractedEntities = { orderNumber: "OR-" + Math.floor(1000 + Math.random() * 9000) };
        resolutionSummary = "Queried ERP shipping database and dispatched tracking update.";
        rpaActionExecuted = "ERP_Shipping_Sync_Bot";
      } else {
        intent = "General Inquiry & Account Management";
        status = 'escalated_tier2';
        resolutionSummary = "Complex inquiry enriched with customer history and escalated to Tier-2 support.";
      }
    }
  } catch (err) {
    console.error("Gemini API error during ticket triage:", err);
    intent = "General Support Processing";
    resolutionSummary = "Processed via fallback engine.";
  }

  const processingTime = Math.round((Date.now() - startTime) / 1000) + 12;

  const index = tickets.findIndex(t => t.id === ticketId);
  if (index !== -1) {
    tickets[index] = {
      ...tickets[index],
      status,
      intent,
      sentiment,
      urgency,
      confidenceScore,
      extractedEntities,
      resolutionSummary,
      rpaActionExecuted: status === 'resolved_tier1' ? rpaActionExecuted : undefined,
      processedAt: new Date().toISOString(),
      processingTimeSeconds: processingTime
    };
  }

  auditLogs.unshift({
    id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: new Date().toISOString(),
    ticketId,
    eventType: 'llm_classified',
    details: `LLM categorized intent as '${intent}' with ${Math.round(confidenceScore * 100)}% confidence`,
    status: 'SUCCESS',
    latencyMs: 380
  });

  if (status === 'resolved_tier1') {
    auditLogs.unshift({
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      ticketId,
      eventType: 'uipath_rpa_triggered',
      details: `UiPath unattended robot executed workflow '${rpaActionExecuted}' successfully`,
      status: 'SUCCESS',
      latencyMs: 950
    });

    rpaJobs.unshift({
      jobId: `JOB-${Math.floor(1000 + Math.random() * 9000)}`,
      ticketId,
      workflowName: rpaActionExecuted,
      status: 'completed',
      targetSystem: 'Enterprise ERP & PostgreSQL DB',
      payloadSummary: `Executed automated resolution for ${customerName} (${intent})`,
      executedAt: new Date().toISOString()
    });
  } else {
    auditLogs.unshift({
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      ticketId,
      eventType: 'tier2_escalated',
      details: `Complex ticket routed to Tier-2 specialist queue with pre-populated summary`,
      status: 'WARNING',
      latencyMs: 120
    });
  }

  res.json({
    success: true,
    ticket: tickets[index]
  });
});

// Direct LLM Playground API for custom text analysis
app.post("/api/ai/analyze", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text is required." });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        intent: "Custom Support Query",
        sentiment: "Neutral",
        urgency: "Medium",
        confidence: 0.95,
        extractedEntities: { sampleEntity: "ENT-1029" },
        recommendedAction: "Simulated Automated Resolution via RPA",
        isAutomatable: true,
        summary: "Analyzed via offline fallback engine (API key not configured)."
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this customer support text for automated triage: "${text}".
Return JSON with fields:
- intent (string)
- sentiment (Positive, Neutral, Urgent, Frustrated)
- urgency (Low, Medium, High, Critical)
- confidence (number 0-1)
- extractedEntities (object of key-value pairs like invoiceNumber, customerID, errorCode)
- recommendedAction (string)
- isAutomatable (boolean)
- summary (string)`,
      config: { responseMimeType: 'application/json' }
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to analyze text" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
