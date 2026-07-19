import { CareerState } from "../graph/state";
import { toolRegistry } from "../tools/registry";
import { callLLM } from "../tools/llm";

interface ToolDecision {
  useTool: boolean;
  justification: string;
  confidence: number;
}

/**
 * Autonomous tool-using Resume Agent Node.
 * First reasons via the LLM whether structured parsing is required,
 * executes it through the tool adapter registry, and logs stats.
 */
export async function resumeNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  console.log(`\n============== 🛠️ [NODE START] resumeNode ==============`);

  const combinedProfileText = `
Candidate Name: ${state.name || "Candidate"}
Profile/Skills: ${state.skills}
Target Job Title: ${state.targetJobTitle}
Target Job Description: ${state.targetJobDescription || "None provided"}
  `.trim();

  // 1. LLM reasons on tool utilization
  const prompt = `You are an elite, cognitive parsing agent.
Evaluate the following candidate input context:
---
${combinedProfileText}
---

Your task is to structure this into a professional candidate profile (skills, experience, education, missing details).
Should you invoke the "Resume Parser" tool to automatically structure this text, or is it already structured?
Respond in strict JSON format:
{
  "useTool": true,
  "justification": "Why calling the resume parser is necessary.",
  "confidence": 95
}
`;

  let useTool = true;
  let justification = "Defaulting to parse.";
  let confidence = 90;

  try {
    const decisionJson = await callLLM(prompt, "You are a pragmatic, system-routing AI. Return ONLY valid JSON.", true);
    const parsedDecision: ToolDecision = JSON.parse(decisionJson);
    useTool = parsedDecision.useTool;
    justification = parsedDecision.justification;
    confidence = parsedDecision.confidence;
  } catch (error) {
    console.error("[Resume Agent] LLM reasoning failure:", error);
  }

  console.log(`[Resume Agent] Tool Decision: useTool=${useTool}. Reason: ${justification}`);

  let parsedResult;
  if (useTool) {
    const parser = toolRegistry.getResumeParser();
    parsedResult = await parser.parse(combinedProfileText);
  } else {
    // Generate a fallback structured format
    parsedResult = {
      skills: (state.skills || "").split(",").map(s => s.trim()),
      experience: [],
      education: [],
      missingInformation: ["Detailed bullet-point work history"]
    };
  }

  const duration = Date.now() - startTime;
  const historyLog = `[Resume Agent] Processed candidate profile. Tool Used: ${useTool ? "ResumeParser" : "None"}. Confidence: ${confidence}%. Duration: ${duration}ms.`;
  console.log(historyLog);
  console.log(`============== 🛠️ [NODE END] resumeNode ==============`);

  return {
    parsedResume: parsedResult,
    confidence: confidence,
    toolUsed: useTool ? "ResumeParser" : "None",
    toolResults: parsedResult,
    executionHistory: [historyLog],
    completedAgents: ["resumeAgent"],
    currentAgent: "resumeAgent",
    currentTask: "Profile structural analysis.",
  };
}
