export interface User {
  id: string;
  name: string;
  email: string;
  profilePic?: string;
  plan: "FREE" | "PRO" | "CAREER+";
  resumeCredits: number;
  interviewCredits: number;
  learningProgress: number;
  targetRoles: string[];
  createdAt: string;
  lastLogin: string;
  resumeHistory?: any[];
  interviewHistory?: any[];
  paymentHistory?: any[];
}

export interface PremiumATSResult {
  overallScore: number;
  sectionScores: {
    header: number;
    skills: number;
    experience: number;
    projects: number;
    education: number;
    keywords: number;
    formatting: number;
    readability: number;
    achievements: number;
    grammar: number;
  };
  estimatedSelectionProbability: number;
  topMissingKeywords: string[];
  priorityFixes: string[];
  improvedProfessionalSummary: string;
  bulletPointsOptimized: Array<{
    original: string;
    optimized: string;
    benefit: string;
  }>;
  formattingQuality: string;
  estimatedMncCompatibility: {
    tcs: number;
    google: number;
    amazon: number;
    infosys: number;
    wipro: number;
    microsoft: number;
  };
  suggestedCertifications: string[];
  suggestedProjects: string[];
}

export interface LearningPathStep {
  title: string;
  tip: string;
}


export interface LearningResource {
  title: string;
  url: string;
  type: string;
  description: string;
}

export interface GitHubRepo {
  name: string;
  owner: string;
  url: string;
  description: string;
}

export interface RecommendedJob {
  title: string;
  company: string;
  location: string;
  salaryRange?: string;
  url?: string;
}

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

export interface AnalysisResult {
  matchScore: number;
  skillGaps: string[];
  resumeSummary: string;
  learningPath: LearningPathStep[];
  
  // Extra fields added by LangGraph Multi-Agent network
  resumeSuggestions?: string[];
  learningResources?: LearningResource[];
  githubRepos?: GitHubRepo[];
  jobRecommendations?: {
    primaryJobs: RecommendedJob[];
    alternativeRoles: string[];
    recommendedSalaryRange: {
      entryLevel: string;
      midLevel: string;
    };
  };
  interviewQuestions?: InterviewQuestion[];
  interviewRounds?: InterviewRound[];
}

export interface FormData {
  name: string;
  skills: string;
  targetJobTitle: string;
  targetJobDescription: string;
}
