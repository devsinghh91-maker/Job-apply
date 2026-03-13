import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const analyzeProfile = async (resumeText: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following resume and extract a structured candidate profile in JSON format:
    ${resumeText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          seniority_level: { type: Type.STRING },
          preferred_roles: { type: Type.ARRAY, items: { type: Type.STRING } },
          industries: { type: Type.ARRAY, items: { type: Type.STRING } },
          locations: { type: Type.ARRAY, items: { type: Type.STRING } },
          remote_preference: { type: Type.BOOLEAN }
        },
        required: ["skills", "seniority_level", "preferred_roles"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const matchJob = async (profile: any, jobDescription: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Compare this candidate profile with the job description and provide a match score (0-100) and a brief reasoning.
    
    Profile: ${JSON.stringify(profile)}
    Job Description: ${jobDescription}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          reasoning: { type: Type.STRING }
        },
        required: ["score", "reasoning"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const generateCoverLetter = async (profile: any, job: any) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Write a personalized, professional cover letter for the following job and candidate.
    
    Job: ${job.title} at ${job.company}
    Job Description: ${job.description}
    Candidate Profile: ${JSON.stringify(profile)}`,
  });
  return response.text;
};

export const discoverJobs = async (profile: any) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on the following candidate profile, generate 5 realistic job listings that would be a good match. 
    Include title, company, location, description, and a simulated URL.
    
    Profile: ${JSON.stringify(profile)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            company: { type: Type.STRING },
            location: { type: Type.STRING },
            description: { type: Type.STRING },
            url: { type: Type.STRING }
          },
          required: ["title", "company", "location", "description", "url"]
        }
      }
    }
  });
  return JSON.parse(response.text || "[]");
};
