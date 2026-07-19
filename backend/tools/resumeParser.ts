import { callLLM } from "./llm";

export interface ParsedResume {
  skills: string[];
  education: Array<{ degree: string; institution: string; year?: string }>;
  experience: Array<{ role: string; company: string; duration?: string; details?: string }>;
  missingInformation: string[];
}

/**
 * Parses freeform resume text or a skill list into a structured interface.
 * Uses Groq LLM for intelligent entity extraction and metadata recovery.
 */
export async function parseResume(text: string): Promise<ParsedResume> {
  if (!text || !text.trim()) {
    return {
      skills: [],
      education: [],
      experience: [],
      missingInformation: ["No resume details or skill set provided."],
    };
  }

  const prompt = `Analyze the following candidate's text profile or resume and extract their current skills, education details, and work experience.
Additionally, detect what critical job-seeking information is missing (e.g. contact details, portfolio links, graduation years, specific framework versions).

Text to analyze:
"""
${text}
"""

Format your response strictly as a JSON object with this exact schema:
{
  "skills": ["skill1", "skill2"],
  "education": [
    { "degree": "Degree name", "institution": "College name", "year": "Optional year" }
  ],
  "experience": [
    { "role": "Job title", "company": "Company name", "duration": "Duration description", "details": "Key tasks" }
  ],
  "missingInformation": ["Detected missing item 1", "Detected missing item 2"]
}
`;

  const systemInstruction = "You are a professional recruiting coordinator. Parse the input text precisely and output only valid JSON.";

  try {
    const jsonString = await callLLM(prompt, systemInstruction, true);
    const parsed: ParsedResume = JSON.parse(jsonString);
    
    // Ensure properties are safe arrays
    return {
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      education: Array.isArray(parsed.education) ? parsed.education : [],
      experience: Array.isArray(parsed.experience) ? parsed.experience : [],
      missingInformation: Array.isArray(parsed.missingInformation) ? parsed.missingInformation : [],
    };
  } catch (error) {
    console.error("Failed parsing resume:", error);
    // Graceful fallback if JSON parse fails
    return {
      skills: text.split(",").map(s => s.trim()).filter(Boolean),
      education: [],
      experience: [],
      missingInformation: ["Could not intelligently structure resume. Utilizing raw list of skills."],
    };
  }
}
