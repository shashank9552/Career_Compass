import { CareerState } from "../graph/state";
import { callLLM } from "../tools/llm";
import { memoryStore } from "../memory/memory";

interface PlannerResponse {
  executionPlan: string[];
  reasoning: string;
  confidence: number;
}

/**
 * Intelligent, LLM-driven Planner Agent.
 * Analyzes candidate history, target goals, and decides the optimal workflow sequence
 * and parallel capabilities dynamically.
 */
export async function plannerNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  const candidateName = state.name || "Anonymous";
  const retryCount = state.retryCount ?? 0;
  
  console.log(`\n============== 🛠️ [NODE START] plannerNode (${candidateName}) ==============`);
  console.log(`[Planner] Load history memory context...`);
  
  const historySummary = memoryStore.getHistorySummary(candidateName);
  
  // Build professional reasoning prompt for the Planner
  const prompt = `You are the lead architect and workflow coordinator of a multi-agent talent systems pipeline.
Analyze the candidate profile, target job, and historical context to dynamically structure the execution plan.

CANDIDATE NAME: ${candidateName}
TARGET TITLE: ${state.targetJobTitle}
TARGET DESCRIPTION: ${state.targetJobDescription || "Not provided"}
CANDIDATE SKILLS: ${state.skills}
PAST ASSESSMENT HISTORY:
${historySummary}

CURRENT PIPELINE RETRY STATUS: Retry Count = ${retryCount}
${state.reflection ? `PREVIOUS REJECTION FEEDBACK: "${state.reflection.feedback}"` : ""}

Choose which of the following specialized sub-agents should be executed. You can skip any agent if the current details are already perfectly complete, or if past history/rejections imply no change is needed there.
Available agents:
1. "resumeAgent" - Extracts/structures raw skills, experience and education.
2. "skillGapAgent" - Audits skills against job title requirements and scores matching.
3. "learningAgent" - Curates step-by-step custom study pathways, free online resources, and GitHub repository blueprints.
4. "jobAgent" - Gathers real hiring job listings in India and benchmarks entry/mid-level packages.
5. "interviewAgent" - Creates technical, coding, and HR interview coaching prep questions with answering tips.
6. "resumeOptimizerAgent" - Drafts high-scoring ATS summaries and formatting critiques.

Explain your reasoning, list the exact subset of agents in their logical order of execution, and rate your dynamic plan confidence (0 to 100).
Independent agents ("learningAgent", "jobAgent", "interviewAgent") will run in parallel after "skillGapAgent" completes.

Return your decision in strict JSON format:
{
  "executionPlan": ["agent1", "agent2", ...],
  "reasoning": "Detailed technical justification of the selected agent order.",
  "confidence": 95
}
`;

  const systemInstruction = "You are a master AI systems director and workload planner. You optimize agent execution plans. Return ONLY valid JSON.";

  let plan: string[] = ["resumeAgent", "skillGapAgent", "learningAgent", "jobAgent", "interviewAgent", "resumeOptimizerAgent"];
  let reasoning = "Default sequential execution due to parsing fallback.";
  let confidence = 80;

  try {
    const responseJson = await callLLM(prompt, systemInstruction, true);
    const parsed: PlannerResponse = JSON.parse(responseJson);
    
    if (Array.isArray(parsed.executionPlan) && parsed.executionPlan.length > 0) {
      plan = parsed.executionPlan;
    }
    if (parsed.reasoning) {
      reasoning = parsed.reasoning;
    }
    if (typeof parsed.confidence === "number") {
      confidence = parsed.confidence;
    }
  } catch (error) {
    console.error("[Planner Agent] LLM query failed, falling back to default plan:", error);
  }

  const duration = Date.now() - startTime;
  const historyLog = `[Planner Agent] Created plan [${plan.join(" -> ")}] with confidence ${confidence}% in ${duration}ms. Reason: ${reasoning}`;
  console.log(historyLog);
  console.log(`============== 🛠️ [NODE END] plannerNode ==============`);

  return {
    plannerPlan: plan,
    executionPlan: plan,
    confidence: confidence,
    memoryContext: historySummary,
    executionHistory: [historyLog],
    currentAgent: "plannerAgent",
    currentTask: "Orchestrate multi-agent workforce plan.",
  };
}
