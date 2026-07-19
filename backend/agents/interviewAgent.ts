import { CareerState, InterviewQuestion, InterviewRound } from "../graph/state";
import { callLLM } from "../tools/llm";

interface InterviewResponse {
  interviewQuestions: InterviewQuestion[];
  interviewRounds: InterviewRound[];
  confidence: number;
}

/**
 * Autonomous Interview Agent Node.
 * Reasons how to structure personalized, dynamic interview rounds based on the
 * selected target job, candidate skill gaps, and specific regional expectations.
 * It NEVER assumes coding rounds unless appropriate, and formats full evaluations.
 */
export async function interviewNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  console.log(`\n============== 🛠️ [NODE START] interviewNode ==============`);

  const skills = state.parsedResume?.skills || [];
  const skillGaps = state.skillGaps || [];
  const targetTitle = state.targetJobTitle;

  const prompt = `You are a Principal Executive Interview Coach and hiring panel chair.
Formulate a dynamic, tailored mock interview series for the role: "${targetTitle}".

CANDIDATE KNOWN SKILLS: [${skills.join(", ")}]
IDENTIFIED SKILL GAPS: [${skillGaps.join(", ")}]

First, design 2 to 3 highly specific Interview Rounds tailored to this role.
- For tech roles (e.g. Software/Frontend/Backend/Data), include relevant technical/system design/coding rounds.
- For non-tech roles (e.g. Accountant, HR, Digital Marketing, Customer Support, Sales, Teacher), provide domain-specific rounds (e.g., GST & Taxation, Classroom Management, Campaign Strategy, Employee Relations).
- NEVER assume a "Coding Round" unless the target role genuinely requires writing software code.

Each round must contain:
1. "title": Specific round title (e.g., "HR Round", "React Round", "GST & Taxation Round", "Figma Design Round").
2. "difficulty": Estimated difficulty ("Easy", "Medium", "Hard").
3. "estimatedTime": Estimated round length (e.g., "30 mins", "45 mins").
4. "tips": 2 to 3 tailored tips on how to prepare/behave in this specific round.
5. "questions": A list of 3 highly realistic, role-specific questions. Each question must include:
   - "question": The actual interview question text.
   - "tip": Expandable answer strategy (how the candidate should frame their approach).
   - "idealAnswer": An ideal answer approach/structure (what the interviewer wants to hear).
   - "commonMistakes": A list of 2 common mistakes candidates make.
   - "evaluationCriteria": A list of 2 or 3 criteria they are being evaluated on.

Also, for backward compatibility, compile a flat list of 3 questions in "interviewQuestions", matching the schema below (with categories "HR" or "Technical" or "Coding" matching standard role boundaries).

Your response must be strictly a JSON object matching this exact schema:
{
  "interviewQuestions": [
    {
      "category": "HR",
      "question": "The actual question text",
      "tip": "Answering strategy tip"
    }
  ],
  "interviewRounds": [
    {
      "title": "React Round",
      "difficulty": "Medium",
      "estimatedTime": "30 mins",
      "tips": [
        "Be ready to white-board component lifecycles or Hooks dependency arrays.",
        "Highlight hands-on performance optimizations like useMemo."
      ],
      "questions": [
        {
          "question": "How do you optimize state rendering to prevent duplicate renders in React?",
          "tip": "Explain state composition, memoization, and custom state managers.",
          "idealAnswer": "State virtualization, debouncing, useRef where applicable, and React.memo wrapper.",
          "commonMistakes": [
            "Calling state setters inside render loops.",
            "Including non-primitive dependencies in useEffect without memoization."
          ],
          "evaluationCriteria": [
            "React reactivity model understanding",
            "Performance optimization instincts"
          ]
        }
      ]
    }
  ],
  "confidence": 98
}
`;

  let interviewQuestions: InterviewQuestion[] = [];
  let interviewRounds: InterviewRound[] = [];
  let confidence = 95;

  try {
    const jsonString = await callLLM(prompt, "You are an elite developer coach. Return ONLY valid JSON.", true);
    const parsed: InterviewResponse = JSON.parse(jsonString);
    
    interviewQuestions = Array.isArray(parsed.interviewQuestions) ? parsed.interviewQuestions : [];
    interviewRounds = Array.isArray(parsed.interviewRounds) ? parsed.interviewRounds : [];
    confidence = typeof parsed.confidence === "number" ? parsed.confidence : 95;
  } catch (err) {
    console.error("[Interview Agent] Failed to generate dynamic interview rounds:", err);
    
    // Domain-aware manual fallbacks for common professions if LLM fails
    const isTech = /software|developer|frontend|backend|programmer|engineer|data|web/i.test(targetTitle);
    
    if (isTech) {
      interviewRounds = [
        {
          title: "HR & Adaptability Round",
          difficulty: "Easy",
          estimatedTime: "25 mins",
          tips: ["Be honest about your transitions.", "Emphasize transferrable soft skills."],
          questions: [
            {
              question: `Why do you want to transition into a ${targetTitle} role, and how will your past experience help?`,
              tip: "Connect past problem-solving habits to your future engineering goals.",
              idealAnswer: "Structure your reply using the STAR method: Situation, Task, Action, Result.",
              commonMistakes: ["Focusing too much on negatives of previous jobs.", "Failing to connect previous skills."],
              evaluationCriteria: ["Cultural fit", "Communication skills", "Growth mindset"]
            }
          ]
        },
        {
          title: "Technical Architect & Systems Round",
          difficulty: "Hard",
          estimatedTime: "45 mins",
          tips: ["Brush up on core principles and caching systems.", "Draw diagrams conceptually."],
          questions: [
            {
              question: "How would you design a rate limiter to protect public API endpoints?",
              tip: "Talk about sliding window counters, Redis storage, and middleware placement.",
              idealAnswer: "Use Token Bucket or Leaky Bucket pattern powered by a fast cached store like Redis.",
              commonMistakes: ["Suggesting heavy database queries for rate checking.", "Ignoring distributed sync locks."],
              evaluationCriteria: ["System architecture", "Database and cache expertise"]
            }
          ]
        }
      ];
    } else {
      interviewRounds = [
        {
          title: "Behavioral & Client-Fit Round",
          difficulty: "Easy",
          estimatedTime: "30 mins",
          tips: ["Explain past teamwork wins.", "Show strong stakeholder management experience."],
          questions: [
            {
              question: `How do you handle a conflict with a client or team member who disagrees with your advice?`,
              tip: "De-escalate, listen, present data, and compromise collaboratively.",
              idealAnswer: "Explain active listening, finding mutual points of interest, and using objective numbers.",
              commonMistakes: ["Sounding defensive.", "Pretending conflicts never occur in your teams."],
              evaluationCriteria: ["Conflict resolution", "Emotional intelligence"]
            }
          ]
        },
        {
          title: "Domain Scenario & Professional Competence",
          difficulty: "Medium",
          estimatedTime: "40 mins",
          tips: ["Know the standard tools, compliance metrics, or best practices of your field.", "Acknowledge limits and consult docs when unsure."],
          questions: [
            {
              question: `What is your approach to organizing data/tasks to ensure absolute precision and meet compliance?`,
              tip: "Mention specific tools (e.g. ERPs, Excel, CRM, Jira) and dual-verification routines.",
              idealAnswer: "Detailing checking protocols, routine schedules, and cross-team audits.",
              commonMistakes: ["Saying you 'just remember' details without a written process.", "Ignoring standard compliance structures."],
              evaluationCriteria: ["Operational rigor", "Domain specific knowledge"]
            }
          ]
        }
      ];
    }

    interviewQuestions = [
      {
        category: "HR",
        question: `Why do you want to transition into a ${targetTitle} role?`,
        tip: "Focus on your fast-learning abilities and transferrable core skills."
      },
      {
        category: "Technical",
        question: `What are the core methodologies required to excel as a ${targetTitle}?`,
        tip: "Walk through key high-level processes and tooling frameworks."
      }
    ];
  }

  const duration = Date.now() - startTime;
  const historyLog = `[Interview Agent] Formulated ${interviewRounds.length} tailored interview rounds with dynamic questions. Confidence: ${confidence}%. Duration: ${duration}ms.`;
  console.log(historyLog);
  console.log(`============== 🛠️ [NODE END] interviewNode ==============`);

  return {
    interviewQuestions,
    interviewRounds,
    executionHistory: [historyLog],
    completedAgents: ["interviewAgent"],
    currentAgent: "interviewAgent",
    currentTask: `Formulated ${interviewRounds.length} tailored interview rounds for role: ${targetTitle}.`,
  };
}
