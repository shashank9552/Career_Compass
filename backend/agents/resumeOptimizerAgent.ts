import { CareerState } from "../graph/state";
import { callLLM } from "../tools/llm";

interface OptimizerResponse {
  resumeSummary: string;
  resumeSuggestions: string[];
  confidence: number;
}

/**
 * Autonomous Resume Optimizer Agent Node.
 * Formulates high-quality, ATS-optimized summaries and formatting critiques.
 */
export async function resumeOptimizerNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  console.log(`\n============== 🛠️ [NODE START] resumeOptimizerNode ==============`);

  const name = state.name || "Candidate";
  const parsedResume = state.parsedResume || { skills: [], experience: [], education: [] };
  const targetTitle = state.targetJobTitle;
  const skillGaps = state.skillGaps || [];

  const prompt = `You are a Senior Executive Resume Writer and ATS Algorithm Specialist.
Analyze the candidate's parsed background details and skill gaps against their target role.

CANDIDATE NAME: ${name}
PARSED DETAILS:
Skills: ${JSON.stringify(parsedResume.skills)}
Experience: ${JSON.stringify(parsedResume.experience)}
Education: ${JSON.stringify(parsedResume.education)}

TARGET ROLE: ${targetTitle}
IDENTIFIED SKILL GAPS: [${skillGaps.join(", ")}]

Draft a highly professional, 2-line "Professional Summary" for their resume to maximize hiring interest.
Also, provide 4 highly specific, actionable ATS formatting and keyword optimization suggestions to bypass automated filters.

Your response must be strictly a JSON object matching this exact schema:
{
  "resumeSummary": "A powerful 2-line executive summary starting with candidate name.",
  "resumeSuggestions": [
    "Incorporate specific keyword 'XYZ' directly under skills section.",
    "Quantify metrics for experience 1 (e.g., improved load times by 40%).",
    "List technical competencies in standard single-column comma delimited style.",
    "Remove non-standard visual charts or decorative graphics to maintain parser reliability."
  ],
  "confidence": 95
}
`;

  let resumeSummary = `${name} is an experienced professional aiming to bridge key development skills to transition into a ${targetTitle} role.`;
  let resumeSuggestions: string[] = [
    "Structure your experience chronologically with clear action verbs.",
    "Incorporate exact technical keywords matching the job description.",
    "Remove complex tables and decorative graphics from your resume file.",
    "Include certifications and projects demonstrating transferrable competencies."
  ];
  let confidence = 90;

  try {
    const jsonString = await callLLM(prompt, "You are an ATS format optimizer. Return ONLY valid JSON.", true);
    const parsed: OptimizerResponse = JSON.parse(jsonString);

    if (parsed.resumeSummary) resumeSummary = parsed.resumeSummary;
    if (Array.isArray(parsed.resumeSuggestions) && parsed.resumeSuggestions.length > 0) {
      resumeSuggestions = parsed.resumeSuggestions;
    }
    confidence = typeof parsed.confidence === "number" ? parsed.confidence : 90;
  } catch (err) {
    console.error("[Resume Optimizer] ATS optimization failed:", err);
  }

  const duration = Date.now() - startTime;
  const historyLog = `[Resume Optimizer Agent] Drafted professional summary and generated ${resumeSuggestions.length} ATS suggestions. Confidence: ${confidence}%. Duration: ${duration}ms.`;
  console.log(historyLog);
  console.log(`============== 🛠️ [NODE END] resumeOptimizerNode ==============`);

  return {
    resumeSummary,
    resumeSuggestions,
    executionHistory: [historyLog],
    completedAgents: ["resumeOptimizerAgent"],
    currentAgent: "resumeOptimizerAgent",
    currentTask: "Synthesize ATS-optimized candidate summaries and keyword suggestions.",
  };
}
