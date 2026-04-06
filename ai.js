// ai.js — Anthropic API integration for ticket analysis

import { getEmployees } from "./store";

export async function analyzeTicket(subject, description, employees) {
  const empList = (employees || getEmployees())
    .filter(e => e.active && e.availability !== "On Leave")
    .map(e => `ID:${e.id} | ${e.name} | ${e.department} | ${e.role} | Skills:[${e.skills.join(",")}] | Load:${e.currentLoad} | Availability:${e.availability}`)
    .join("\n");

  const prompt = `You are an intelligent IT helpdesk triage AI. Analyze the support ticket below and return a JSON object ONLY — no explanation, no markdown.

TICKET:
Subject: ${subject}
Description: ${description}

AVAILABLE EMPLOYEES:
${empList}

RULES:
- category: one of [Billing, Bug, Access, HR, Server, DB, Feature, Other]
- severity: one of [Critical, High, Medium, Low]
- resolutionPath: "Auto-resolve" only for FAQs, password resets, leave policy questions, simple billing clarifications. Everything else = "Assign"
- sentiment: one of [Frustrated, Neutral, Polite]
- department: one of [Engineering, HR, Finance, IT, Product, Marketing, Legal, DevOps] or null if auto-resolved
- assigneeId: pick the BEST employee ID from the list above based on skill match + lowest load + Available status. null if auto-resolved
- confidence: integer 0-100
- estimatedTime: human-readable string like "2 hours" or "30 minutes"
- autoResponse: ONLY if resolutionPath is "Auto-resolve" — write a professional, specific, helpful response (2-4 sentences). Otherwise omit this field.
- summary: 2-3 sentence summary of the issue

Return ONLY valid JSON:
{
  "category": "...",
  "summary": "...",
  "severity": "...",
  "resolutionPath": "Auto-resolve" | "Assign",
  "sentiment": "...",
  "department": "..." | null,
  "assigneeId": "..." | null,
  "confidence": 90,
  "estimatedTime": "...",
  "autoResponse": "..." // only if auto-resolve
}`;

  // In production (Vercel), use /api/anthropic serverless proxy.
  // In local dev, use the vite proxy at /api/anthropic too.
  const endpoint = "/api/anthropic";

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const data = await response.json();
  const text = data.content.map(b => b.text || "").join("");
  
  // Strip markdown fences if any
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}
