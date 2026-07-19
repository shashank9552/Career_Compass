import { CareerState } from "../graph/state";
import { callLLM } from "../tools/llm";

interface SynthesisResponse {
  executiveSummary: string;
  rankedRecommendations: string[];
  riskAnalysis: string[];
  reasoningDetails: string;
}

/**
 * Report Agent Node: Performs deep cognitive synthesis, highlights transition risks,
 * ranks roadmap milestones, compiles system diagnostic logs, and outputs the ultimate
 * comprehensive JSON dossier.
 */
export async function reportNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  console.log(`\n============== 🛠️ [NODE START] reportNode ==============`);

  const coreDetails = {
    name: state.name || "Candidate",
    targetJobTitle: state.targetJobTitle,
    matchScore: state.matchScore || 50,
    skillGaps: state.skillGaps || [],
    learningStepsCount: state.learningPath?.length || 0,
    jobsCount: state.jobRecommendations?.primaryJobs?.length || 0,
  };

  const prompt = `You are an elite Executive Career Consultant and AI Systems Analyst.
Synthesize the complete multi-agent career diagnostic logs into an elegant, high-level executive report.

SUMMARY STATS:
${JSON.stringify(coreDetails, null, 2)}

Provide an Executive Summary, a ranked list of strategic career recommendations, a clear analysis of transition risks, and a detailed reasoning overview explaining how the candidate can close their gaps.

Your response must be strictly a JSON object with this exact schema:
{
  "executiveSummary": "A powerful, formal 3-sentence executive brief for the candidate.",
  "rankedRecommendations": [
    "1. Priority One Recommendation...",
    "2. Priority Two Recommendation..."
  ],
  "riskAnalysis": [
    "Risk 1: Describe transition risk...",
    "Risk 2: Describe transition risk..."
  ],
  "reasoningDetails": "Detailed paragraph of system reasoning explaining the match and pathways."
}
`;

  let executiveSummary = `${coreDetails.name} is working towards transitioning into the ${coreDetails.targetJobTitle} role, with an estimated initial match of ${coreDetails.matchScore}%.`;
  let rankedRecommendations: string[] = [
    "1. Bridge identified core skill gaps immediately using the recommended online tutorials.",
    "2. Clone and study the open-source GitHub reference templates.",
    "3. Align resume resume keywords to highlight newly studied methodologies."
  ];
  let riskAnalysis: string[] = [
    "Competition in regional hubs like Bengaluru is high; focus on building a robust project portfolio.",
    "Salary packages can vary heavily depending on proven hands-on experience with production code."
  ];
  let reasoningDetails = "System matched skillsets and compiled regional job metrics dynamically.";

  try {
    const jsonString = await callLLM(prompt, "You are a professional technical consultant. Return ONLY valid JSON.", true);
    const parsed: SynthesisResponse = JSON.parse(jsonString);

    if (parsed.executiveSummary) executiveSummary = parsed.executiveSummary;
    if (Array.isArray(parsed.rankedRecommendations) && parsed.rankedRecommendations.length > 0) {
      rankedRecommendations = parsed.rankedRecommendations;
    }
    if (Array.isArray(parsed.riskAnalysis) && parsed.riskAnalysis.length > 0) {
      riskAnalysis = parsed.riskAnalysis;
    }
    if (parsed.reasoningDetails) reasoningDetails = parsed.reasoningDetails;
  } catch (err) {
    console.error("[Report Agent] Synthesis failed, falling back to default compilation.", err);
  }

  // Build the complete backward-compatible final report payload
  const finalReport = {
    metadata: {
      name: state.name || "Candidate",
      targetJobTitle: state.targetJobTitle,
      targetJobDescription: state.targetJobDescription || "None provided",
      completedAt: new Date().toISOString(),
    },
    matchScore: state.matchScore ?? 60,
    parsedProfile: {
      extractedSkills: state.parsedResume?.skills || [],
      education: state.parsedResume?.education || [],
      experience: state.parsedResume?.experience || [],
      missingInformation: state.parsedResume?.missingInformation || [],
    },
    skillGaps: state.skillGaps || [],
    resumeSummary: state.resumeSummary || "Detailed resume summary compiled by CareerCompass.",
    resumeSuggestions: state.resumeSuggestions || [],
    learningPath: state.learningPath || [],
    learningResources: state.learningResources?.resources || [],
    githubRepos: state.githubRepos?.repositories || [],
    jobRecommendations: {
      primaryJobs: state.jobRecommendations?.primaryJobs || [],
      alternativeRoles: state.jobRecommendations?.alternativeRoles || [],
      recommendedSalaryRange: state.jobRecommendations?.recommendedSalaryRange || {
        entryLevel: "₹3,00,000 - ₹4,50,000 LPA",
        midLevel: "₹5,00,000 - ₹8,00,000 LPA"
      }
    },
    interviewQuestions: state.interviewQuestions || [],
    interviewRounds: state.interviewRounds || [],

    // Advanced executive report fields
    executiveSummary,
    rankedRecommendations,
    riskAnalysis,
    reasoningDetails,
    diagnostics: {
      criticScore: state.criticScore ?? 100,
      plannerConfidence: state.confidence ?? 100,
      retryCount: state.retryCount ?? 0,
      totalExecutionTimeMs: Date.now() - startTime,
      executionHistory: state.executionHistory || []
    }
  };

  console.log(`[Report Agent] Compiled final report successfully with diagnostic data.`);
  console.log(`============== 🛠️ [NODE END] reportNode ==============`);

  return {
    finalReport,
    currentAgent: "reportAgent",
  };
}
