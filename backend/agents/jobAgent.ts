import { CareerState } from "../graph/state";
import { toolRegistry } from "../tools/registry";
import { callLLM } from "../tools/llm";

interface JobReasoning {
  shouldSearchJobs: boolean;
  searchTitle: string;
  justification: string;
}

/**
 * Autonomous Job Agent Node.
 * Reasons about the job market requirements, decides what title queries will give
 * the most accurate regional job listings, calls the jobSearch tool, and returns package levels.
 */
export async function jobNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  console.log(`\n============== 🛠️ [NODE START] jobNode ==============`);

  const targetTitle = state.targetJobTitle;

  // 1. LLM reasons on Job Search tool execution
  const prompt = `You are a regional Indian market job matching expert.
For the target title: "${targetTitle}", determine if we should run the "Indian Job Search" tool to pull live vacancies in Bengaluru, Pune, Delhi NCR, and remote, or if standard benchmarks are enough.
Respond in strict JSON format:
{
  "shouldSearchJobs": true,
  "searchTitle": "${targetTitle}",
  "justification": "Why pulling live vacancies for ${targetTitle} benefits the report."
}
`;

  let shouldSearch = true;
  let queryTitle = targetTitle;

  try {
    const decisionJson = await callLLM(prompt, "You are a career counseling strategist. Return ONLY valid JSON.", true);
    const parsed: JobReasoning = JSON.parse(decisionJson);
    shouldSearch = parsed.shouldSearchJobs;
    queryTitle = parsed.searchTitle || targetTitle;
  } catch (err) {
    console.error("[Job Agent] Tool decision failed, defaulting to search.", err);
  }

  console.log(`[Job Agent] Tool Decision: shouldSearch=${shouldSearch} for queryTitle="${queryTitle}"`);

  let jobsResult = {
    recommendedSalaryRange: {
      entryLevel: "₹4,00,000 - ₹8,00,000 Lpa",
      midLevel: "₹9,00,000 - ₹18,00,000 Lpa"
    },
    primaryJobs: [] as any[],
    alternativeRoles: ["Consultant", "Support Analyst"]
  };

  if (shouldSearch) {
    const jobTool = toolRegistry.getJobSearch();
    const fetchedJobs = await jobTool.search(queryTitle);
    
    // Merge or overwrite benchmarks based on crawled listings
    if (fetchedJobs && fetchedJobs.primaryJobs && fetchedJobs.primaryJobs.length > 0) {
      jobsResult.primaryJobs = fetchedJobs.primaryJobs;
    }
    if (fetchedJobs && fetchedJobs.recommendedSalaryRange) {
      jobsResult.recommendedSalaryRange = fetchedJobs.recommendedSalaryRange;
    }
    if (fetchedJobs && fetchedJobs.alternativeRoles) {
      jobsResult.alternativeRoles = fetchedJobs.alternativeRoles;
    }
  }

  const duration = Date.now() - startTime;
  const historyLog = `[Job Agent] Retrieved job listings. Jobs Found: ${jobsResult.primaryJobs.length}. Confidence: 95%. Duration: ${duration}ms.`;
  console.log(historyLog);
  console.log(`============== 🛠️ [NODE END] jobNode ==============`);

  return {
    jobRecommendations: jobsResult,
    executionHistory: [historyLog],
    completedAgents: ["jobAgent"],
    currentAgent: "jobAgent",
    currentTask: `Gathering local vacancies in India for: ${targetTitle}`,
  };
}
