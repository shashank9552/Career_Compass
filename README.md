<div align="center">

# 🧭 CareerCompass

**AI-Powered Career & Skill-Gap Advisor for Tier-2/3 India**

Turn any resume and target job title into a personalized, quality-checked career roadmap — resume feedback, skill-gap analysis, a learning path, job matches, and mock interviews, generated end-to-end by a self-correcting team of AI agents.

[Live Project](https://ai.studio/apps/ee4916ad-027f-4dd0-9a18-9cec07af948b) · [Getting Started](#-getting-started) · [Architecture](#-architecture) · [API Reference](#-api-reference)

</div>

---

## 📖 Overview

CareerCompass is a full-stack web application built to close the career-guidance gap for students and early-career job-seekers outside India's metro hubs. Instead of generic advice, it runs a candidate's resume and target role through a **multi-agent LangGraph pipeline** that plans, researches, critiques, and revises its own output before handing back a single, structured career report.

**Why it's different:**
- Not a single LLM prompt — a **10-node agent graph** with planning, parallel execution, and a closed self-correction loop.
- A dedicated **Critic Agent** scores every generated report (0–100) and automatically triggers a retry through the Planner if quality falls short.
- Tuned for the **Indian job market**, with realistic role and salary data weighted toward Tier-2/3 cities.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🧠 **AI Career Analysis** | Parses a resume/skill list, benchmarks it against a target job, and identifies concrete skill gaps. |
| 🗺️ **Personalized Learning Roadmap** | Recommends courses and GitHub repositories mapped directly to each skill gap. |
| 💼 **Smart Job Matching** | Surfaces realistic Indian job listings and salary bands (entry-level & mid-level). |
| 🎤 **Role-Specific Mock Interviews** | Generates tailored interview rounds and questions for both technical and non-technical roles. |
| 🛡️ **Premium ATS Resume Scanner** | Deep-dives a resume across 10 scoring categories with rewrite suggestions and MNC-compatibility estimates. |
| 🔁 **Self-Correcting Quality Loop** | A Critic + Reflection agent pair evaluates and, if needed, revises the full output before it reaches the user. |
| 🔐 **Auth & Accounts** | Email/password and Google sign-in, JWT-based sessions, and per-user credit tracking. |
| 💳 **Tiered Plans** | Free / PRO / CAREER+ subscription tiers with Stripe and Razorpay checkout. |

---

## 🏗️ Architecture

CareerCompass is orchestrated by a [LangGraph](https://github.com/langchain-ai/langgraphjs) `StateGraph` that coordinates ten specialized agent nodes:

```
                 ┌───────────┐
   START ───────▶│  Planner  │
                 └─────┬─────┘
                       │ (conditional)
              ┌────────┴─────────┐
              ▼                  ▼
        ┌───────────┐      ┌───────────┐
        │  Resume   │─────▶│ Skill Gap │
        │  Agent    │      │  Agent    │
        └───────────┘      └─────┬─────┘
                                  │ (forks in parallel)
              ┌───────────────┬──┴───────────────┐
              ▼               ▼                  ▼
        ┌───────────┐  ┌───────────┐      ┌───────────┐
        │ Learning  │  │    Job    │      │ Interview │
        │  Agent    │  │   Agent   │      │  Agent    │
        └─────┬─────┘  └─────┬─────┘      └─────┬─────┘
              └───────────────┴──────────────────┘
                              ▼
                     ┌─────────────────┐
                     │ Reflection Agent│
                     └────────┬────────┘
                              ▼
                     ┌─────────────────┐
                     │ Resume Optimizer│
                     └────────┬────────┘
                              ▼
                     ┌─────────────────┐
              ┌──────│  Critic Agent   │
              │      └────────┬────────┘
   score < 80 │               │ score ≥ 80
   (retry ≤3) │               ▼
              │      ┌─────────────────┐
              └─────▶│      Planner    │        ┌─────────────────┐
                     └─────────────────┘   OR   │  Report Agent   │──▶ END
                                                 └─────────────────┘
```

**How it works:**
1. **Planner Agent** decides the execution plan — whether resume parsing is needed and which downstream agents to run.
2. **Resume Agent** extracts structured skills, education, and experience from freeform text.
3. **Skill Gap Agent** compares the candidate's profile against the target role and identifies missing competencies.
4. **Learning / Job / Interview Agents** run in parallel, each producing a specialized artifact (roadmap, job matches, mock interview rounds).
5. **Reflection Agent** synthesizes feedback across all three parallel branches.
6. **Resume Optimizer Agent** rewrites resume content based on identified gaps.
7. **Critic Agent** scores the complete package (0–100). If the score is below 80 and fewer than 3 retries have occurred, the graph loops back to the Planner for revision.
8. **Report Agent** compiles and seals the final structured JSON report once quality standards are met.

Shared state (`CareerStateAnnotation`) tracks the candidate profile, skill gaps, agent outputs, retry count, and quality scores across every node in the graph.

---

## 🛠️ Tech Stack

**Frontend**
- [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/) v4
- [Framer Motion](https://www.framer.com/motion/) (`motion`) for animation
- [Lucide React](https://lucide.dev/) for icons

**Backend**
- [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/) (TypeScript)
- [LangGraph](https://github.com/langchain-ai/langgraphjs) + [LangChain Core](https://js.langchain.com/) for agent orchestration
- [Google Gemini API](https://ai.google.dev/) / [OpenAI](https://platform.openai.com/) for LLM reasoning
- [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/) (with automatic local-file fallback if no DB is configured)
- [JWT](https://jwt.io/) (`jsonwebtoken`) for authentication, [bcryptjs](https://www.npmjs.com/package/bcryptjs) for password hashing

**Tooling**
- [esbuild](https://esbuild.github.io/) for backend bundling, [tsx](https://github.com/privatenumber/tsx) for dev execution
- [TypeScript](https://www.typescriptlang.org/) end-to-end

---

## 📂 Project Structure

```
careercompass/
├── src/                        # Frontend (React)
│   ├── components/
│   │   ├── AuthModal.tsx           # Login / signup / Google auth
│   │   ├── PremiumATSScanner.tsx   # Premium resume scoring UI
│   │   ├── PricingSection.tsx      # Plan selection & checkout
│   │   └── SettingsPanel.tsx       # Account settings
│   ├── App.tsx                 # Main application shell
│   ├── types.ts                 # Shared frontend types
│   └── main.tsx                 # React entry point
│
├── backend/                    # Backend (Node/Express)
│   ├── graph/
│   │   ├── graph.ts             # LangGraph StateGraph definition & compiled workflow
│   │   ├── router.ts            # Conditional routing logic between agents
│   │   └── state.ts             # Shared CareerStateAnnotation schema
│   ├── agents/                  # 10 specialized LangGraph agent nodes
│   │   ├── plannerAgent.ts
│   │   ├── resumeAgent.ts
│   │   ├── skillGapAgent.ts
│   │   ├── learningAgent.ts
│   │   ├── jobAgent.ts
│   │   ├── interviewAgent.ts
│   │   ├── reflectionAgent.ts
│   │   ├── resumeOptimizerAgent.ts
│   │   ├── criticAgent.ts
│   │   └── reportAgent.ts
│   ├── tools/                   # Reusable tool integrations
│   │   ├── resumeParser.ts
│   │   ├── jobSearch.ts
│   │   ├── learningResources.ts
│   │   ├── githubSearch.ts
│   │   ├── llm.ts
│   │   └── registry.ts          # Tool registry / adapter layer
│   ├── memory/memory.ts         # Checkpointing & session analytics
│   ├── db.ts                    # Mongoose models + local-file fallback DB
│   ├── authMiddleware.ts        # JWT auth guard
│   ├── routes.ts                # REST API routes
│   └── server.ts                # Express app entry point
│
├── metadata.json                 # Project metadata
├── package.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- A [Google Gemini API key](https://ai.google.dev/) (or OpenAI key, depending on configuration)
- *(Optional)* A [MongoDB Atlas](https://www.mongodb.com/atlas) connection string — CareerCompass falls back to local file storage if omitted

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/careercompass.git
   cd careercompass
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the project root (see `.env.example`):
   ```env
   PORT=3000
   GEMINI_API_KEY=your-gemini-api-key

   # Optional — falls back to local file storage if omitted
   MONGODB_URI=YOUR_URL
   JWT_SECRET=your-own-strong-secret
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

### Production Build

```bash
npm run build   # Bundles frontend (Vite) and backend (esbuild) into dist/
npm start       # Runs the compiled server: dist/server.cjs
```

---

## 📡 API Reference

All endpoints are prefixed with `/api`.

### Career Analysis
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/analyze` | Runs the full multi-agent pipeline for a given resume/skills + target job title. |
| `POST` | `/resume/premium-analyze` | Runs the Premium ATS Scanner (requires PRO/CAREER+ plan). |

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Create an account with name, email, and password. |
| `POST` | `/auth/login` | Sign in with email and password. |
| `POST` | `/auth/google` | Sign in / register via Google OAuth. |
| `GET`  | `/auth/me` | Fetch the current authenticated user's profile. |
| `POST` | `/auth/update-profile` | Update profile details. |
| `POST` | `/auth/change-password` | Change the account password. |
| `POST` | `/auth/forgot-password` | Request a password reset. |
| `POST` | `/auth/reset-password` | Complete a password reset. |

### Subscriptions
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/subscription/checkout` | Start a Stripe or Razorpay checkout for PRO/CAREER+. |
| `POST` | `/subscription/cancel` | Cancel an active subscription. |

Authenticated routes expect a `Authorization: Bearer <token>` header.

---

## 🗺️ Roadmap

- [ ] Expand PRO/CAREER+ feature set (deeper ATS scanner insights, resume rewriting exports)
- [ ] Integrate richer, real-time job-market data sources
- [ ] Continuous agent/prompt tuning based on candidate feedback
- [ ] Multi-language support for regional-language resumes

---

## 🎯 Sustainable Development Goals

This project is aligned with:
- **SDG 4 — Quality Education**: democratizing access to personalized career guidance.
- **SDG 8 — Decent Work and Economic Growth**: helping close skill gaps that limit employability, particularly in Tier-2/3 Indian cities.

---

## 📄 License

This project is provided as-is for educational and portfolio purposes. Add your preferred license (e.g. MIT) here.

---

<div align="center">

Built with ❤️ using React, Node.js, and LangGraph

</div>
