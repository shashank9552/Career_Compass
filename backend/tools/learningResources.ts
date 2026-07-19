import { callLLM } from "./llm";

export interface FreeResource {
  platform: string; // e.g., YouTube, MDN Web Docs, freeCodeCamp, Official Docs
  title: string;
  url: string;
  description: string;
}

export interface ResourceSearchResponse {
  resources: FreeResource[];
}

/**
 * Recommends curated, high-quality, 100% free learning resources
 * based on specific technology or soft skill gaps.
 */
export async function searchLearningResources(skillGaps: string[]): Promise<ResourceSearchResponse> {
  if (!skillGaps || skillGaps.length === 0) {
    return { resources: [] };
  }

  const prompt = `Based on the following skill gaps: [${skillGaps.join(", ")}], recommend 3 to 4 premium-quality FREE learning resources (such as official developer documentation, YouTube channels or playlists, freeCodeCamp courses, MDN, or Kaggle).
For each resource, provide a realistic link/URL or search phrase, platform name, title, and a clear description of what they will learn.

Format your response strictly as a JSON object matching this schema:
{
  "resources": [
    {
      "platform": "Platform Name (e.g., freeCodeCamp, YouTube, MDN, Kaggle, React Docs)",
      "title": "Title of Course or Guide",
      "url": "Valid documentation URL or YouTube search URL",
      "description": "Specific value this resource delivers for bridging these gaps"
    }
  ]
}
`;

  const systemInstruction = "You are a curator of elite, free, open-access education. Only recommend completely free websites, docs, and channels. Return ONLY valid JSON.";

  try {
    const jsonString = await callLLM(prompt, systemInstruction, true);
    const parsed: ResourceSearchResponse = JSON.parse(jsonString);

    return {
      resources: Array.isArray(parsed.resources) ? parsed.resources : [],
    };
  } catch (error) {
    console.error("Learning resources tool error:", error);
    // Generic high-quality fallbacks
    return {
      resources: [
        {
          platform: "freeCodeCamp",
          title: "Full Stack Developer Certification",
          url: "https://www.freecodecamp.org",
          description: "Hands-on, project-based curriculum covering frontend, backend, databases, and general software engineering."
        },
        {
          platform: "MDN Web Docs",
          title: "JavaScript Guides and Web APIs",
          url: "https://developer.mozilla.org",
          description: "The gold-standard reference for fundamental programming, asynchronous logic, and web development fundamentals."
        }
      ]
    };
  }
}
