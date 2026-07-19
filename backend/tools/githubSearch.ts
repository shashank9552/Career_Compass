import { callLLM } from "./llm";

export interface GitHubRepo {
  name: string;
  owner: string;
  url: string;
  description: string;
  stars?: number;
}

export interface GitHubSearchResponse {
  repositories: GitHubRepo[];
}

/**
 * Searches and recommends relevant GitHub repositories, starter boilerplate packages,
 * or open-source portfolios that align with the user's career growth.
 */
export async function searchGitHubRepos(skillGaps: string[]): Promise<GitHubSearchResponse> {
  if (!skillGaps || skillGaps.length === 0) {
    return { repositories: [] };
  }

  const prompt = `Based on the following skill gaps: [${skillGaps.join(", ")}], suggest 2 to 3 excellent, real-world open-source GitHub repositories or boilerplate templates.
These should serve as practical blueprints for learning, cloning, or building a portfolio.
Provide the exact repo owner, name, description, and link.

Format your response strictly as a JSON object matching this schema:
{
  "repositories": [
    {
      "name": "repository-name",
      "owner": "owner-username",
      "url": "https://github.com/owner/repository-name",
      "description": "How the student can use this repo specifically to build a portfolio project."
    }
  ]
}
`;

  const systemInstruction = "You are a professional software architect. You only recommend active, high-quality GitHub repositories and educational codebases. Return ONLY valid JSON.";

  try {
    const jsonString = await callLLM(prompt, systemInstruction, true);
    const parsed: GitHubSearchResponse = JSON.parse(jsonString);

    return {
      repositories: Array.isArray(parsed.repositories) ? parsed.repositories : [],
    };
  } catch (error) {
    console.error("GitHub search tool error:", error);
    // Fallback safe recommendations
    return {
      repositories: [
        {
          name: "developer-roadmap",
          owner: "kamranahmedse",
          url: "https://github.com/kamranahmedse/developer-roadmap",
          description: "Community-driven roadmaps, study plans, and paths to help developers choose their journey."
        },
        {
          name: "public-apis",
          owner: "public-apis",
          url: "https://github.com/public-apis/public-apis",
          description: "A collective list of free APIs for use in software development - perfect for building custom projects!"
        }
      ]
    };
  }
}
