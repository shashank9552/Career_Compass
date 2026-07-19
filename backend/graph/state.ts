import { Annotation } from "@langchain/langgraph";
import { ParsedResume } from "../tools/resumeParser";
import { JobSearchResponse } from "../tools/jobSearch";
import { ResourceSearchResponse } from "../tools/learningResources";
import { GitHubSearchResponse } from "../tools/githubSearch";

/**
 * Interface definition for interview parameters
 */
export interface InterviewQuestion {
  category: "HR" | "Technical" | "Coding";
  question: string;
  tip: string;
}

export interface DetailedInterviewQuestion {
  question: string;
  tip: string;
  idealAnswer: string;
  commonMistakes: string[];
  evaluationCriteria: string[];
}

export interface InterviewRound {
  title: string;
  difficulty: "Easy" | "Medium" | "Hard" | string;
  questions: DetailedInterviewQuestion[];
  estimatedTime: string;
  tips: string[];
}

/**
 * Interface for reflection feedback from the Reflection/Critic agents
 */
export interface ReflectionFeedback {
  feedback: string;
  needsRevision: boolean;
  targetAgent?: string;
}

/**
 * Modern typed state channel declaration for LangGraph
 */
export const CareerStateAnnotation = Annotation.Root({
  // Candidate Metadata
  name: Annotation<string>(),
  skills: Annotation<string>(),
  targetJobTitle: Annotation<string>(),
  targetJobDescription: Annotation<string>(),

  // Agent Intermediary Channels
  parsedResume: Annotation<ParsedResume>(),
  skillGaps: Annotation<string[]>(),
  matchScore: Annotation<number>(),
  resumeSummary: Annotation<string>(),
  resumeSuggestions: Annotation<string[]>(),
  
  // Learning Roadmap Channels
  learningPath: Annotation<Array<{ title: string; tip: string }>>(),
  learningResources: Annotation<ResourceSearchResponse>(),
  githubRepos: Annotation<GitHubSearchResponse>(),

  // Jobs & Interview Channels
  jobRecommendations: Annotation<JobSearchResponse>(),
  interviewQuestions: Annotation<InterviewQuestion[]>(),
  interviewRounds: Annotation<InterviewRound[]>({
    reducer: (left, right) => right || left,
    default: () => [],
  }),

  // Planner & Coordinator Channels
  executionPlan: Annotation<string[]>(),
  currentAgent: Annotation<string>({
    reducer: (left, right) => right || left,
  }),
  currentTask: Annotation<string>({
    reducer: (left, right) => right || left,
  }),
  completedAgents: Annotation<string[]>({
    reducer: (left, right) => {
      const base = left || [];
      const next = right || [];
      return Array.from(new Set([...base, ...next]));
    },
    default: () => [],
  }),
  
  // Advanced Dynamic Routing & Quality Evaluation Channels
  plannerPlan: Annotation<string[]>(),
  toolUsed: Annotation<string>({
    reducer: (left, right) => right || left,
  }),
  toolResults: Annotation<any>({
    reducer: (left, right) => right || left,
  }),
  reflection: Annotation<ReflectionFeedback>(),
  criticScore: Annotation<number>(),
  retryCount: Annotation<number>(),
  memoryContext: Annotation<string>(),
  executionHistory: Annotation<string[]>({
    reducer: (left, right) => {
      const base = left || [];
      const next = right || [];
      return [...base, ...next];
    },
    default: () => [],
  }),
  confidence: Annotation<number>({
    reducer: (left, right) => right !== undefined ? right : left,
  }),

  // Compiled final JSON response
  finalReport: Annotation<any>(),
});

/**
 * TS Type representation of the state for clean code compile-time typing
 */
export type CareerState = typeof CareerStateAnnotation.State;
