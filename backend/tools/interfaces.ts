import { ParsedResume } from "./resumeParser";
import { GitHubSearchResponse } from "./githubSearch";
import { ResourceSearchResponse } from "./learningResources";
import { JobSearchResponse } from "./jobSearch";

/**
 * Clean decoupled abstraction for PDF and profile text analysis
 */
export interface IResumeParser {
  parse(text: string): Promise<ParsedResume>;
}

/**
 * Clean decoupled abstraction for GitHub repository suggestion queries
 */
export interface IGitHubSearch {
  search(skillGaps: string[]): Promise<GitHubSearchResponse>;
}

/**
 * Clean decoupled abstraction for tutorial, article, and reference documentation queries
 */
export interface ILearningResources {
  search(skillGaps: string[]): Promise<ResourceSearchResponse>;
}

/**
 * Clean decoupled abstraction for target role job market analysis
 */
export interface IJobSearch {
  search(jobTitle: string): Promise<JobSearchResponse>;
}

/**
 * Pluggable Tool Provider Registry to support dynamic agent-guided selection (MCP-Ready)
 */
export interface IToolRegistry {
  getResumeParser(): IResumeParser;
  getGitHubSearch(): IGitHubSearch;
  getLearningResources(): ILearningResources;
  getJobSearch(): IJobSearch;
}
