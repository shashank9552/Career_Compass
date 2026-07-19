import { CareerState } from "../graph/state";
import { callLLM } from "../tools/llm";

interface SkillGapResult {
  matchScore: number;
  skillGaps: string[];
  confidence: number;
  reasoning: string;
}

/**
 * Autonomous Skill Gap Agent Node.
 * Uses historical memory context, reviews target job titles,
 * audits missing technical skillsets, and assigns alignment metrics.
 */
export async function skillGapNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  console.log(`\n============== 🛠️ [NODE START] skillGapNode ==============`);

  const candidateSkills = state.parsedResume?.skills || [];
  const targetTitle = state.targetJobTitle;
  const targetJD = state.targetJobDescription || "No specific job description provided.";
  const memoryContext = state.memoryContext || "None loaded.";

  const prompt = `You are an elite, objective technical screening specialist.
Evaluate the Candidate's skills against the Target Job requirements. Incorporate any historical assessment memory context when assessing growth.

CANDIDATE SKILLS: [${candidateSkills.join(", ")}]
TARGET JOB TITLE: ${targetTitle}
TARGET JOB DESCRIPTION: ${targetJD}
HISTORICAL MEMORY CONTEXT:
${memoryContext}

Analyze alignment, compute a realistic, uninflated Match Score (0 to 100), and list 3 to 5 clear, actionable technical or structural Skill Gaps.
Also, output your overall evaluation confidence (0 to 100).

Your response must be strictly a JSON object with this exact schema:
{
  "matchScore": 75,
  "skillGaps": ["Gap 1: Technical skill missing", "Gap 2: System design context", "Gap 3: Regional ecosystem experience"],
  "confidence": 90,
  "reasoning": "Brief technical summary of alignment findings."
}
`;

  const systemInstruction = "You are a senior hiring auditor. Be direct, factual, and analytical. Return ONLY valid JSON.";

  let matchScore = 60;
  let skillGaps: string[] = [];
  let confidence = 85;
  let reasoning = "Default analysis completed.";

  try {
    const jsonString = await callLLM(prompt, systemInstruction, true);
    const parsed: SkillGapResult = JSON.parse(jsonString);

    matchScore = typeof parsed.matchScore === "number" ? parsed.matchScore : 50;
    skillGaps = Array.isArray(parsed.skillGaps) ? parsed.skillGaps : [];
    confidence = typeof parsed.confidence === "number" ? parsed.confidence : 85;
    reasoning = parsed.reasoning || "";
  } catch (error) {
    console.error("[Skill Gap Agent] Analysis failed, using fallback:", error);
    skillGaps = ["Technical architecture alignment", "Domain-specific design pattern expertise"];
  }

  const duration = Date.now() - startTime;
  const historyLog = `[Skill Gap Agent] Analysed skills. Match Score: ${matchScore}%. Gaps Found: ${skillGaps.length}. Confidence: ${confidence}%. Duration: ${duration}ms.`;
  console.log(historyLog);
  console.log(`============== 🛠️ [NODE END] skillGapNode ==============`);

  return {
    matchScore,
    skillGaps,
    confidence,
    executionHistory: [historyLog],
    completedAgents: ["skillGapAgent"],
    currentAgent: "skillGapAgent",
    currentTask: `Skill alignment audit for role: ${targetTitle}. Summary: ${reasoning}`,
  };
}
