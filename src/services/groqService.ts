import Groq from "groq-sdk";
import { DEFAULT_ROADMAPS, getGenericRoadmap } from "./defaultRoadmaps";

const client = new Groq({ apiKey: process.env.GROQ_API_KEY || "" });

export const groqModel = "mixtral-8x7b-32768";

// Fallback advice generator when API is not available
function generateFallbackAdvice(userProfile: any, careerDb: any[], message: string): string {
  const messageLower = message.toLowerCase();
  
  // Find matching careers
  const matchingCareers = careerDb.filter(c => 
    messageLower.includes(c.name.toLowerCase()) || 
    messageLower.includes(c.category.toLowerCase())
  );

  // Check if asking about specific career
  if (matchingCareers.length > 0) {
    const career = matchingCareers[0];
    return `## ${career.name}

**Description:** ${career.description}

**Required Skills:** ${career.required_skills}

**Personality Traits:** ${career.personality_traits}

**Education Path:** ${career.education_path}

**Salary Range:** ${career.salary_range}

**Future Demand:** ${career.future_demand}

This career seems like it could be a great fit! Would you like me to generate a detailed roadmap to get started?`;
  }

  // Check if asking about skills, interests, or general guidance
  if (messageLower.includes("skill") || messageLower.includes("learn")) {
    const topMatches = userProfile?.lastAssessment?.top_matches || [];
    const careers = topMatches.length > 0 
      ? topMatches.map((m: any) => m.careerName || "a career").join(", ")
      : "the careers that interest you";
    
    return `## Skills to Focus On

Based on your profile, here are skills to develop for careers like ${careers}:

- **Technical Skills:** Coding, Data Analysis, Problem Solving
- **Soft Skills:** Communication, Teamwork, Critical Thinking
- **Tools & Platforms:** Git, VS Code, Industry-specific software
- **Certifications:** Consider relevant certifications in your field

I recommend starting with foundational skills and gradually specializing. Would you like recommendations for specific learning resources?`;
  }

  // Check if asking about roadmaps or career paths
  if (messageLower.includes("roadmap") || messageLower.includes("path") || messageLower.includes("how to become")) {
    const topMatches = userProfile?.lastAssessment?.top_matches || [];
    return `## Your Career Path

Based on your interests and skills, here are your best matches:

${topMatches.slice(0, 3).map((m: any) => `
- **${m.careerName}** (${m.matchPercentage || '85'}% match)
  - Explore this path for more details
  - Generate a personalized roadmap`).join('\n')}

Each path includes:
1. Required education and certifications
2. Skills to develop
3. Time estimates for each milestone
4. Job market insights

Which career would you like to explore first?`;
  }

  // Default helpful response
  return `I'm here to help you explore career options! You can ask me:

- **About specific careers** - "Tell me about Software Engineering"
- **Skills to develop** - "What skills do I need?"
- **Career paths** - "How do I become a Data Scientist?"
- **Roadmaps** - "Create a roadmap for AI Engineer"
- **Industry insights** - "What's the job market like?"

What would you like to know?`;
}

export async function getCareerAdvice(userProfile: any, careerDb: any[], message: string) {
  if (!process.env.GROQ_API_KEY) {
    return `CareerCompass AI Assistant here! (Offline Mode)
    
    It looks like my advanced AI brain is currently disconnected (API key not found). 
    However, I can still help you with basic career guidance!
    
    Based on your profile as a ${userProfile?.education_level || "student"}, I recommend exploring careers in **${careerDb[0]?.category || "Technology"}** or **${careerDb[1]?.category || "Design"}**.
    
    To get my full AI capabilities, please ensure the administrator has configured the GROQ_API_KEY.`;
  }

  if (!userProfile) {
    return "I'm still loading your profile information. Please wait a moment and try again.";
  }

  try {
    const assessmentInfo = userProfile.lastAssessment 
      ? `Latest Assessment Results: ${JSON.stringify(userProfile.lastAssessment.results)}. Top Matches: ${JSON.stringify(userProfile.lastAssessment.top_matches.map((m: any) => m.careerName))}`
      : "No assessment taken yet.";

    const prompt = `
      You are a helpful career assistant for CareerCompass AI.
      User Profile: ${JSON.stringify(userProfile)}
      ${assessmentInfo}
      Available Careers in Database: ${JSON.stringify(careerDb.map(c => ({ name: c.name, category: c.category })))}
      
      User Question: ${message}
      
      Provide a helpful, encouraging, and detailed response. If the user asks about specific careers, refer to the database. If they ask for a roadmap, provide a step-by-step guide. Use Markdown for formatting.
    `;

    const response = await client.chat.completions.create({
      model: groqModel,
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    return typeof content === "string" ? content : "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Groq API Error:", error);
    // Fallback: Provide intelligent response based on available data
    return generateFallbackAdvice(userProfile, careerDb, message);
  }
}

export async function generateRoadmap(careerName: string, userProfile: any) {
  if (!process.env.GROQ_API_KEY) {
    console.log(`Using fallback roadmap for: ${careerName}`);
    return DEFAULT_ROADMAPS[careerName] || getGenericRoadmap(careerName);
  }

  try {
    const prompt = `
      Generate a detailed step-by-step career roadmap for a student wanting to become a ${careerName}.
      User Profile: ${JSON.stringify(userProfile)}
      
      Format the response as a JSON array of steps. Each step should have:
      - title: Short title of the step
      - description: Detailed explanation
      - duration: Estimated time (e.g., "6 months", "4 years")
      - resources: Suggested learning resources
      
      Return ONLY the raw JSON array. Do not include any markdown formatting or code blocks.
    `;

    const response = await client.chat.completions.create({
      model: groqModel,
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const text = typeof response.choices[0]?.message?.content === "string" 
      ? response.choices[0].message.content 
      : "[]";

    try {
      // Clean the response in case the AI included markdown code blocks despite the prompt
      const cleanedJson = text.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();
      return JSON.parse(cleanedJson);
    } catch (parseError) {
      console.error("Failed to parse roadmap JSON:", text);
      // Fallback on parse error
      return DEFAULT_ROADMAPS[careerName] || getGenericRoadmap(careerName);
    }
  } catch (error) {
    console.error("Roadmap Generation Error:", error);
    // Final fallback
    return DEFAULT_ROADMAPS[careerName] || getGenericRoadmap(careerName);
  }
}
