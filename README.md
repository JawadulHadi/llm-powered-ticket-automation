# LLM-Powered Ticket Automation (TRIA.GE)

Autonomous Support Triage & Resolution Engine combining **FastAPI**, **GPT-4 Generative Reasoning**, **Redis Event Queues**, and **UiPath Unattended Robotics**.

## Overview
TRIA.GE automates tier-1 enterprise support requests by processing incoming webhooks in real-time, performing Named Entity Recognition (NER) and intent classification via GPT-4, executing automated database or API workflows, and seamlessly escalating complex cases to tier-2 human operators with complete audit trails.

## Architecture
- **Ingestion**: FastAPI asynchronous webhook handler buffering events in Redis.
- **AI Engine**: GPT-4 model analyzing customer sentiment, extracting key entities (invoice numbers, error codes, order IDs), and routing decisions.
- **RPA Automation**: UiPath unattended robots executing automated ERP/CRM updates and resolving routine requests in ~8 minutes.
- **Audit Logging**: Immutable PostgreSQL sync for continuous compliance and latency tracking.

## Getting Started
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables in `.env`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
