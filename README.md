# ⚡ TicketAI — Advanced AI Ticketing System

> A smart internal helpdesk platform where AI reads incoming tickets, auto-resolves simple issues, and intelligently routes complex ones to the right department and agent.

![TicketAI Dashboard](https://via.placeholder.com/1200x600/111118/7c6fea?text=TicketAI+Dashboard)

---

## 🧠 What It Does

Every ticket submitted goes through **Claude AI analysis** first. The AI:
- Classifies the ticket (Billing, Bug, Access, HR, DB, Server, Feature, etc.)
- Assesses severity (Critical → Low) and user sentiment
- Decides: **Auto-resolve** (FAQs, password resets, policy questions) or **Assign to human**
- Picks the best available agent based on skill match + workload + availability
- Returns a structured JSON response used as the single source of truth for all routing logic

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Routing | React Router v6 |
| Styling | Custom CSS (dark theme, CSS variables) |
| AI | Anthropic Claude (claude-sonnet-4) |
| Database | localStorage (client-side persistence) |
| Deployment | Vercel (frontend + serverless API proxy) |
| Fonts | Syne (headings) + DM Sans (body) |

---

## ✨ Features

### Module 1 — AI Ticket Analysis
- Every ticket is analyzed by Claude AI before any action is taken
- Returns: category, severity, sentiment, resolution path, confidence score, estimated time, AI summary
- Structured JSON output used as a contract for all downstream logic

### Module 2 — Auto-Resolution Engine
- AI auto-resolves FAQs, password resets, leave policy questions, simple billing queries
- Generates a professional, context-specific response (not generic)
- User can give feedback: **Was this helpful? Yes / No**
- Feedback stored to calculate auto-resolution success rate

### Module 3 — Intelligent Department Routing
- Tickets needing humans are routed to the correct department
- Priority bumps for Critical issues (DB corruption → Engineering, Server down → DevOps)
- Routing table matches: Engineering, HR, Finance, IT, Product, Marketing, Legal

### Module 4 — Employee Directory & Assignee Suggestion
- Full employee directory with name, email, department, role, skill tags
- Assignee suggestion based on: **skill match + current load + availability**
- Admin can add, edit, and deactivate employees
- Tracks average resolution time and current open ticket count

### Module 5 — Ticket Lifecycle Management
- Full status flow: `New → Assigned → In Progress → Pending Info → Resolved → Closed`
- Internal notes system for agents
- Complete ticket timeline showing every action taken
- Search, filter, and sort by status, department, severity, date

### Module 6 — Analytics Dashboard
- KPI cards: Total, Open, Resolved, Auto-Resolved, Critical, AI Success Rate
- Bar charts: Department load, Top categories, Severity breakdown
- Fastest agents leaderboard
- Auto-resolution donut chart

---

## 🚀 Setup & Run Locally

### Prerequisites
- Node.js 18+
- npm or yarn
- Anthropic API key ([get one free](https://console.anthropic.com))

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/ai-ticketing-system.git
cd ai-ticketing-system
```

### 2. Install dependencies
```bash
npm install
```

### 3. Add your API key
Create a `.env` file in the project root:
```env
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### 4. Run locally
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

> **Note:** The Vite dev server proxies `/api/anthropic` to the Anthropic API. In production, a Vercel serverless function (`/api/anthropic.js`) handles this securely.

---

## ☁️ Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → Import project
3. Framework: **Vite** | Build: `npm run build` | Output: `dist`
4. Add Environment Variable: `ANTHROPIC_API_KEY = sk-ant-...`
5. Deploy → Redeploy after adding the env var

---

## 🎯 AI Prompt Design

The core prompt (`src/ai.js`) is engineered to:
1. **Return only valid JSON** — no markdown, no preamble. Parseable immediately.
2. **Use the employee list as context** — AI picks the best assignee from real data
3. **Enforce strict enum values** — category, severity, sentiment are constrained to prevent hallucination
4. **Distinguish auto-resolve clearly** — only FAQs and simple queries, not anything ambiguous
5. **Include autoResponse only when auto-resolving** — avoids generating unused text

---

## ⚠️ Known Limitations

| Limitation | Fix with more time |
|---|---|
| localStorage resets per browser | Replace with Supabase or SQLite backend |
| No real email notifications | Integrate SendGrid / Resend API |
| No escalation timer (2hr auto-reassign) | Add a cron job via Vercel Cron |
| No real-time updates | Add WebSocket or polling via Supabase Realtime |
| Single-user (no auth) | Add Clerk or NextAuth for multi-user support |
| API key must be added to Vercel manually | Could auto-provision via setup wizard |

---

## 📂 Project Structure

```
ai-ticketing-system/
├── api/
│   └── anthropic.js          # Vercel serverless proxy (keeps API key server-side)
├── src/
│   ├── pages/
│   │   ├── Dashboard.jsx      # Overview + stats + recent tickets
│   │   ├── Tickets.jsx        # Ticket list with filters + sort
│   │   ├── NewTicket.jsx      # Submit form → AI analysis → preview → submit
│   │   ├── TicketDetail.jsx   # Full ticket view, notes, timeline, feedback
│   │   ├── Employees.jsx      # Directory CRUD with modal
│   │   └── Analytics.jsx      # Charts + KPIs
│   ├── components/
│   │   ├── Icons.jsx          # SVG icon components
│   │   └── Badges.jsx         # Severity, Status, Category, Availability badges
│   ├── ai.js                  # Anthropic API call + prompt engineering
│   ├── store.js               # localStorage data layer + seed data
│   ├── App.jsx                # Layout + routing
│   ├── main.jsx               # Entry point
│   └── index.css              # Full design system CSS
├── index.html
├── vite.config.js             # Vite + dev proxy config
├── vercel.json                # SPA rewrite rules
└── package.json
```

---

## 🔒 Security Note

The API key is **never exposed to the browser**. All Anthropic calls go through:
- **Local dev:** Vite proxy (`/api/anthropic` → `api.anthropic.com`)
- **Production:** Vercel serverless function (`/api/anthropic.js`) using `process.env.ANTHROPIC_API_KEY`

---

## 📸 Screenshots

> *Record your demo video and replace these placeholders with actual screenshots*

| Dashboard | New Ticket + AI Analysis |
|---|---|
| ![Dashboard](https://via.placeholder.com/580x340/111118/7c6fea?text=Dashboard) | ![AI Analysis](https://via.placeholder.com/580x340/111118/10b981?text=AI+Analysis) |

| Ticket Detail | Analytics |
|---|---|
| ![Detail](https://via.placeholder.com/580x340/111118/06b6d4?text=Ticket+Detail) | ![Analytics](https://via.placeholder.com/580x340/111118/f59e0b?text=Analytics) |

---

## 👤 Author

Built as a submission for the Advanced AI Ticketing System assignment.

---

## 📄 License

MIT
