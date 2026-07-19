import { CareerState } from "../graph/state";
import { toolRegistry } from "../tools/registry";
import { callLLM } from "../tools/llm";

interface PathStep {
  title: string;
  tip: string;
}

interface ToolReasoning {
  shouldSearchResources: boolean;
  shouldSearchGithub: boolean;
  resourceQuery: string[];
  githubQuery: string[];
  justification: string;
}

/**
 * Autonomous Learning Agent Node.
 * Reasons which skill gaps are highest priority, decides which search tools to query,
 * and curates a rich tutorial & codebase educational timeline.
 */
export async function learningNode(state: CareerState): Promise<Partial<CareerState>> {
  const startTime = Date.now();
  console.log(`\n============== 🛠️ [NODE START] learningNode ==============`);

  const skillGaps = state.skillGaps || [];
  const targetTitle = state.targetJobTitle;

  if (skillGaps.length === 0) {
    console.log("[Learning Agent] No skill gaps identified. Designing general development path...");
  }

  // 1. Reason via LLM on tool usage
  const prompt = `You are an elite educational counselor in technical systems.
Given these skill gaps: [${skillGaps.join(", ")}] for the target job "${targetTitle}", decide which search tools to use.
We have:
- "Learning Resources Search": finds tutorials and reference docs.
- "GitHub Search": finds high-quality template packages and open-source boilerplates.

Formulate search queries for the gaps. Respond in strict JSON format:
{
  "shouldSearchResources": true,
  "shouldSearchGithub": true,
  "resourceQuery": ["react state management tutorial", "system design basics"],
  "githubQuery": ["modern react boilerplate", "system architecture designs"],
  "justification": "Why searching these will enrich the roadmap."
}
`;

  let searchResources = true;
  let searchGithub = true;
  let resourceQueries = skillGaps;
  let githubQueries = skillGaps;

  try {
    const reasoningJson = await callLLM(prompt, "You are an analytical training advisor. Return ONLY valid JSON.", true);
    const parsed: ToolReasoning = JSON.parse(reasoningJson);
    searchResources = parsed.shouldSearchResources;
    searchGithub = parsed.shouldSearchGithub;
    resourceQueries = parsed.resourceQuery || skillGaps;
    githubQueries = parsed.githubQuery || skillGaps;
  } catch (err) {
    console.error("[Learning Agent] Tool reasoning query failed, using fallbacks.", err);
  }

  console.log(`[Learning Agent] Decision: SearchResources=${searchResources}, SearchGithub=${searchGithub}`);

  // 2. Parallelized tool execution
  let resources = { resources: [] };
  let repos = { repositories: [] };

  const toolPromises: Promise<any>[] = [];

  if (searchResources) {
    const learningTool = toolRegistry.getLearningResources();
    toolPromises.push(learningTool.search(resourceQueries).then(res => resources = res));
  }
  if (searchGithub) {
    const githubTool = toolRegistry.getGitHubSearch();
    toolPromises.push(githubTool.search(githubQueries).then(res => repos = res));
  }

  await Promise.all(toolPromises);

  // 3. Structure the step-by-step pathway using the results
  const pathPrompt = `Based on these skill gaps: [${skillGaps.join(", ")}], and these crawled learning resource blueprints:
${JSON.stringify(resources.resources.slice(0, 3))}
and GitHub repos:
${JSON.stringify(repos.repositories.slice(0, 3))}

Create a practical, step-by-step 3-step study pathway to help the candidate successfully transition into their target role: "${targetTitle}".
Give each step a concrete hands-on milestone and clear tips referencing the resources or templates.

Your response must be strictly a JSON object with this exact schema:
{
  "learningPath": [
    {
      "title": "Short title (e.g. Master React Context and Hooks)",
      "tip": "Pragmatic advice and reference (e.g. Build a state container and review the recommended GitHub templates)."
    }
  ]
}
`;

  let learningPath: PathStep[] = [];
  try {
    const jsonString = await callLLM(pathPrompt, "You are a professional educational counselor. Return ONLY valid JSON.", true);
    const parsed = JSON.parse(jsonString);
    learningPath = Array.isArray(parsed.learningPath) ? parsed.learningPath : [];
  } catch (error) {
    console.error("[Learning Agent] Pathway generation failed, falling back:", error);
    learningPath = skillGaps.map((gap, i) => ({
      title: `Phase ${i + 1}: Bridge ${gap}`,
      tip: `Read official references and practice writing small applications on GitHub demonstrating ${gap}.`
    }));
  }

  const duration = Date.now() - startTime;
  const historyLog = `[Learning Agent] Created ${learningPath.length}-step pathway. Resources found: ${resources.resources.length}, GitHub repositories suggested: ${repos.repositories.length}. Duration: ${duration}ms.`;
  console.log(historyLog);
  console.log(`============== 🛠️ [NODE END] learningNode ==============`);

  return {
    learningPath,
    learningResources: resources,
    githubRepos: repos,
    executionHistory: [historyLog],
    completedAgents: ["learningAgent"],
    currentAgent: "learningAgent",
    currentTask: "Curate specialized educational blueprints.",
  };
}
