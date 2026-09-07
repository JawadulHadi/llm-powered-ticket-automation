export interface Ticket {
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

export interface AuditLog {
  id: string;
  timestamp: string;
  ticketId: string;
  eventType: 'webhook_received' | 'redis_queued' | 'llm_classified' | 'uipath_rpa_triggered' | 'tier2_escalated';
  details: string;
  status: 'SUCCESS' | 'WARNING' | 'ERROR';
  latencyMs: number;
}

export interface RPAJob {
  jobId: string;
  ticketId: string;
  workflowName: string;
  status: 'completed' | 'running' | 'failed' | 'queued';
  targetSystem: string;
  payloadSummary: string;
  executedAt: string;
}

export interface SystemMetrics {
  tier1AutomationRate: number;
  meanTimeToResolutionMinutes: number;
  humanTouchBillingPercentage: number;
  agentHoursSavedMonthly: number;
  csatIncreasePercentage: number;
  totalTicketsProcessed: number;
  slaAdherenceRate: number;
}
