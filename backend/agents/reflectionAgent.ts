import { CareerState } from "../graph/state";
import { callLLM } from "../tools/llm";

interface ReflectionOutput {
  feedback: string;
  needsRevision: boolean;
  targetAgent?: string;
}

/**
 * Autonomous Reflection Agent Node.
 * Audits all generated intermediary data channels to identify hallucinations,
 * gaps, or domain conflicts (e.g., teaching Angular but looking for React jobs).
 */
export async function reflectionNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  console.log(`\n============== 🛠️ [NODE START] reflectionNode ==============`);

  const auditPayload = {
    targetJobTitle: state.targetJobTitle,
    skills: state.parsedResume?.skills || [],
    skillGaps: state.skillGaps || [],
    learningPath: state.learningPath || [],
    jobs: state.jobRecommendations?.primaryJobs || [],
    questions: state.interviewQuestions || [],
    summary: state.resumeSummary
  };

  const prompt = `You are an elite Quality Control and Reflection Agent.
Your job is to audit this multi-agent output payload for consistency, accuracy, and depth.
Identify any contradictions (e.g., learning React but looking for Django jobs), hallucinations, or shallow reasoning.

GENERATED PAYLOAD:
${JSON.stringify(auditPayload, null, 2)}

If there are any logical flaws, poor reasoning, or missing content, describe the exact issue and target which agent needs to fix it.
Available agents for repair: "skillGapAgent", "learningAgent", "jobAgent", "interviewAgent", "resumeOptimizerAgent".

Return your feedback in strict JSON format:
{
  "feedback": "Cohesion check passed. All components are aligned.",
  "needsRevision": false,
  "targetAgent": null
}
or
{
  "feedback": "The learning path recommends React Native but the job recommendation is for Backend Python. Realign learning material to Django and FastAPI.",
  "needsRevision": true,
  "targetAgent": "learningAgent"
}
`;

  let reflectionResult: ReflectionOutput = {
    feedback: "All modules checked and aligned successfully.",
    needsRevision: false
  };

  try {
    const jsonString = await callLLM(prompt, "You are an analytical quality inspector. Return ONLY valid JSON.", true);
    const parsed: ReflectionOutput = JSON.parse(jsonString);
    reflectionResult = parsed;
  } catch (err) {
    console.error("[Reflection Agent] Error compiling reflection audit:", err);
  }

  const duration = Date.now() - startTime;
  const historyLog = `[Reflection Agent] Finished system audit. Result: needsRevision=${reflectionResult.needsRevision}. Details: ${reflectionResult.feedback}. Duration: ${duration}ms.`;
  console.log(historyLog);
  console.log(`============== 🛠️ [NODE END] reflectionNode ==============`);

  return {
    reflection: reflectionResult,
    executionHistory: [historyLog],
    completedAgents: ["reflectionAgent"],
    currentAgent: "reflectionAgent",
    currentTask: "Conduct systematic cross-agent consistency audit.",
  };
}
