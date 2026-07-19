import { IResumeParser, IGitHubSearch, ILearningResources, IJobSearch, IToolRegistry } from "./interfaces";
import { parseResume, ParsedResume } from "./resumeParser";
import { searchGitHubRepos, GitHubSearchResponse } from "./githubSearch";
import { searchLearningResources, ResourceSearchResponse } from "./learningResources";
import { searchJobs, JobSearchResponse } from "./jobSearch";

class ResumeParserAdapter implements IResumeParser {
  async parse(text: string): Promise<ParsedResume> {
    return parseResume(text);
  }
}

class GitHubSearchAdapter implements IGitHubSearch {
  async search(skillGaps: string[]): Promise<GitHubSearchResponse> {
    return searchGitHubRepos(skillGaps);
  }
}

class LearningResourcesAdapter implements ILearningResources {
  async search(skillGaps: string[]): Promise<ResourceSearchResponse> {
    return searchLearningResources(skillGaps);
  }
}

class JobSearchAdapter implements IJobSearch {
  async search(jobTitle: string): Promise<JobSearchResponse> {
    return searchJobs(jobTitle);
  }
}

class ToolRegistry implements IToolRegistry {
  private resumeParser = new ResumeParserAdapter();
  private githubSearch = new GitHubSearchAdapter();
  private learningResources = new LearningResourcesAdapter();
  private jobSearch = new JobSearchAdapter();

  getResumeParser(): IResumeParser {
    return this.resumeParser;
  }

  getGitHubSearch(): IGitHubSearch {
    return this.githubSearch;
  }

  getLearningResources(): ILearningResources {
    return this.learningResources;
  }

  getJobSearch(): IJobSearch {
    return this.jobSearch;
  }
}

export const toolRegistry = new ToolRegistry();
