import { StateGraph, START, END } from "@langchain/langgraph";
import { CareerStateAnnotation } from "./state";
import { routeAfterPlanner, routeAfterSkillGap, routeAfterCritic } from "./router";
import { memoryStore } from "../memory/memory";

// Import all Agent Nodes
import { plannerNode } from "../agents/plannerAgent";
import { resumeNode } from "../agents/resumeAgent";
import { skillGapNode } from "../agents/skillGapAgent";
import { learningNode } from "../agents/learningAgent";
import { jobNode } from "../agents/jobAgent";
import { interviewNode } from "../agents/interviewAgent";
import { reflectionNode } from "../agents/reflectionAgent";
import { resumeOptimizerNode } from "../agents/resumeOptimizerAgent";
import { criticNode } from "../agents/criticAgent";
import { reportNode } from "../agents/reportAgent";

// Initialize a new State Graph with the defined types
const workflow = new StateGraph(CareerStateAnnotation);

// 1. Register all nodes in our multi-agent network
workflow.addNode("plannerAgent", plannerNode);
workflow.addNode("resumeAgent", resumeNode);
workflow.addNode("skillGapAgent", skillGapNode);
workflow.addNode("learningAgent", learningNode);
workflow.addNode("jobAgent", jobNode);
workflow.addNode("interviewAgent", interviewNode);
workflow.addNode("reflectionAgent", reflectionNode);
workflow.addNode("resumeOptimizerAgent", resumeOptimizerNode);
workflow.addNode("criticAgent", criticNode);
workflow.addNode("reportAgent", reportNode);

// 2. Define edge routing constraints
(workflow as any).addEdge(START, "plannerAgent");

// Define conditional edge from Planner to determine whether to parse resume or skip to skillGap
(workflow as any).addConditionalEdges("plannerAgent", routeAfterPlanner, {
  resumeAgent: "resumeAgent",
  skillGapAgent: "skillGapAgent",
});

// Resume agent leads directly to Skill Gap agent
(workflow as any).addEdge("resumeAgent", "skillGapAgent");

// Skill gap agent forks into parallel learning, job, and interview branches
(workflow as any).addConditionalEdges("skillGapAgent", routeAfterSkillGap, {
  learningAgent: "learningAgent",
  jobAgent: "jobAgent",
  interviewAgent: "interviewAgent",
  reflectionAgent: "reflectionAgent"
});

// Re-merge / barrier synchronize all parallel branches into the Reflection agent
(workflow as any).addEdge("learningAgent", "reflectionAgent");
(workflow as any).addEdge("jobAgent", "reflectionAgent");
(workflow as any).addEdge("interviewAgent", "reflectionAgent");

// Reflection goes directly to Resume Optimizer
(workflow as any).addEdge("reflectionAgent", "resumeOptimizerAgent");

// Resume Optimizer goes to Critic
(workflow as any).addEdge("resumeOptimizerAgent", "criticAgent");

// Critic dynamically routes back to Planner on failures (self-correction) or forwards to Report on success
(workflow as any).addConditionalEdges("criticAgent", routeAfterCritic, {
  plannerAgent: "plannerAgent",
  reportAgent: "reportAgent",
});

// The report agent is the terminal node that seals our final JSON
(workflow as any).addEdge("reportAgent", END);

// 3. Compile the workflow with memory-saving thread checkpointing
export const careerGraph = workflow.compile({
  checkpointer: memoryStore.getCheckpointSaver(),
});

/**
 * Invokes the graph with given candidate metadata and executes all nodes autonomously.
 */
export async function executeCareerNavigator(params: {
  name?: string;
  skills: string;
  targetJobTitle: string;
  targetJobDescription?: string;
  threadId?: string;
}) {
  const threadId = params.threadId || `thread_${Date.now()}`;
  
  const initialInput = {
    name: params.name || "Candidate",
    skills: params.skills,
    targetJobTitle: params.targetJobTitle,
    targetJobDescription: params.targetJobDescription || "",
    currentAgent: "plannerAgent",
    plannerPlan: [],
    retryCount: 0,
    executionHistory: [],
  };

  const config = {
    configurable: {
      thread_id: threadId,
    },
  };

  console.log(`\n🚀 [Graph Engine] Executing advanced LangGraph for thread: ${threadId}`);
  const resultState = await careerGraph.invoke(initialInput, config);

  // Record into session history memory for persistent profile analytics
  if (resultState.finalReport) {
    memoryStore.recordAnalysis(
      params.name || "Anonymous",
      params.targetJobTitle,
      params.skills,
      resultState.matchScore || 50
    );
  }

  return resultState.finalReport;
}
