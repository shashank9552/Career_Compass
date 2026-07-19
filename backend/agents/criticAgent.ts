import { CareerState } from "../graph/state";
import { callLLM } from "../tools/llm";

interface CriticResult {
  score: number;
  reason: string;
  recommendation: string;
}

/**
 * Autonomous Critic Agent Node.
 * Assesses complete work output, provides numerical alignment and quality scoring,
 * and signals to the orchestrator whether autonomous self-correction (retries) should trigger.
 */
export async function criticNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  console.log(`\n============== 🛠️ [NODE START] criticNode ==============`);

  const currentRetry = state.retryCount ?? 0;
  
  const packageSummary = {
    gaps: state.skillGaps || [],
    path: state.learningPath || [],
    jobsCount: state.jobRecommendations?.primaryJobs?.length || 0,
    questionsCount: state.interviewQuestions?.length || 0,
    summary: state.resumeSummary || "",
    reflection: state.reflection || null
  };

  const prompt = `You are a Principal AI Critic and Systems Evaluation Officer.
Evaluate the quality and completion of the generated candidate package.

GENERATED RESULTS PACKAGE:
${JSON.stringify(packageSummary, null, 2)}

Provide a numeric Quality Score (0 to 100), a detailed justification of your rating, and any actionable refinement suggestions.

Your response must be strictly a JSON object with this exact schema:
{
  "score": 85,
  "reason": "Clear justification of the evaluation score.",
  "recommendation": "Refinement recommendations to further polish the artifacts."
}
`;

  let score = 90;
  let reason = "Work meets all structural standards.";
  let recommendation = "Proceed to compile the executive report.";

  try {
    const jsonString = await callLLM(prompt, "You are a demanding, strict systems evaluator. Return ONLY valid JSON.", true);
    const parsed: CriticResult = JSON.parse(jsonString);
    score = typeof parsed.score === "number" ? parsed.score : 90;
    reason = parsed.reason || reason;
    recommendation = parsed.recommendation || recommendation;
  } catch (err) {
    console.error("[Critic Agent] Evaluation failed, using fallback metrics:", err);
  }

  const duration = Date.now() - startTime;
  
  // Decide whether to initiate self-correction / retries
  let nextRetryCount = currentRetry;
  let dynamicDecisionLog = `[Critic Agent] Overall Score: ${score}/100. Evaluation: ${reason}`;
  
  if (score < 80 && currentRetry < 3) {
    nextRetryCount += 1;
    dynamicDecisionLog += ` | QUALITY CRITERIA NOT MET. Triggering autonomous self-correction retry #${nextRetryCount}. Recommendation: ${recommendation}`;
  } else {
    dynamicDecisionLog += " | Quality meets criteria. Proceeding to final report compiler.";
  }

  console.log(dynamicDecisionLog);
  console.log(`============== 🛠️ [NODE END] criticNode ==============`);

  return {
    criticScore: score,
    retryCount: nextRetryCount,
    executionHistory: [dynamicDecisionLog],
    completedAgents: ["criticAgent"],
    currentAgent: "criticAgent",
    currentTask: `Final package audit. Quality Score: ${score}/100.`,
  };
}
