import { CareerState } from "./state";

/**
 * Routes the workflow after the Planner finishes.
 * If resume processing is in the plan, routes to resumeAgent, otherwise goes directly to skillGapAgent.
 */
export function routeAfterPlanner(state: CareerState): string {
  const plan = state.plannerPlan || [];
  console.log(`🔀 [Router] Evaluating plan from Planner: [${plan.join(", ")}]`);

  if (plan.includes("resumeAgent")) {
    console.log("🔀 [Router] Routing to: resumeAgent");
    return "resumeAgent";
  }
  
  console.log("🔀 [Router] Skipping resume parsing. Routing directly to: skillGapAgent");
  return "skillGapAgent";
}

/**
 * Dynamic Multi-Branch Routing Fork from Skill Gap Agent.
 * Spawns learning, jobs, and interview agents in parallel branches if they are in the plan.
 */
export function routeAfterSkillGap(state: CareerState): string | string[] {
  const plan = state.plannerPlan || [];
  const parallelBranches: string[] = [];

  if (plan.includes("learningAgent")) parallelBranches.push("learningAgent");
  if (plan.includes("jobAgent")) parallelBranches.push("jobAgent");
  if (plan.includes("interviewAgent")) parallelBranches.push("interviewAgent");

  if (parallelBranches.length === 0) {
    console.log("🔀 [Router] No parallel sub-agents required. Routing to: reflectionAgent");
    return "reflectionAgent";
  }

  console.log(`🔀 [Router] Forking parallel execution branches: [${parallelBranches.join(", ")}]`);
  return parallelBranches;
}

/**
 * Self-Correction Routing from Critic Agent.
 * If the critic score is below the threshold and max retries (3) are not reached,
 * redirects back to the Planner Agent for dynamic correction, otherwise proceeds to report compilation.
 */
export function routeAfterCritic(state: CareerState): string {
  const score = state.criticScore ?? 100;
  const retryCount = state.retryCount ?? 0;

  if (score < 80 && retryCount < 3) {
    console.log(`🔀 [Router] Quality Score ${score}/100 is below threshold. Retrying (${retryCount}/3)...`);
    return "plannerAgent";
  }

  console.log(`🔀 [Router] Quality Score ${score}/100 meets standard or max retries reached. Routing to: reportAgent`);
  return "reportAgent";
}
