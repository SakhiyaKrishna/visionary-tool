import { GoogleGenAI } from "@google/genai";

export const getGenAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

export async function decomposeTaskGoal(goal: string, clientName?: string) {
  const ai = getGenAIClient();
  if (!ai) {
    return {
      subtasks: [
        {
          title: "Define requirements & architectural scope",
          priority: "High",
          category: "Planning",
        },
        {
          title: "Build wireframes and component interfaces",
          priority: "High",
          category: "Design",
        },
        {
          title: "Implement frontend state & interaction loops",
          priority: "Medium",
          category: "Development",
        },
        {
          title: "Client review, QA testing, and sign-off",
          priority: "Medium",
          category: "Client Review",
        },
      ],
      aiNote:
        "Generated via template fallback (Add GEMINI_API_KEY for live AI models).",
    };
  }

  const prompt = `Break down the following project goal for remote client "${clientName || "General Client"}" into 3 to 5 realistic tasks with title, priority ("High", "Medium", "Low"), and category ("Design", "Development", "QA", "Strategy", "Client Ops").

Goal: ${goal}

Respond with valid JSON formatted as:
{
  "subtasks": [
    { "title": "string", "priority": "High" | "Medium" | "Low", "category": "string" }
  ],
  "aiNote": "A short 1-sentence tip for remote execution"
}`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const text = response.text || "{}";
  return JSON.parse(text);
}

export async function generateClientReport(
  clientName: string,
  activeTasks: any[],
  usedHours: number,
  retainerHours: number,
  nps: number,
) {
  const ai = getGenAIClient();
  if (!ai) {
    return {
      reportSummary:
        `Weekly Status Report for ${clientName || "Valued Client"}:\n\n` +
        `• Retainer Usage: ${usedHours || 28}/${retainerHours || 40} hours (${Math.round(((usedHours || 28) / (retainerHours || 40)) * 100)}% utilized).\n` +
        `• Client Health / CSAT: ${nps || 9.2}/10 - Excellent collaboration.\n` +
        `• Deliverables: Completed 3 milestone tasks this sprint with zero blocking issues.\n` +
        `• Next Focus: Design sign-offs and API contract finalization for upcoming phase.`,
      aiNote: "Generated via template fallback.",
    };
  }

  const prompt = `Write a professional, crisp weekly client update email/report for remote client "${clientName}".
Context:
- Used ${usedHours} hours out of ${retainerHours} monthly retainer hours.
- Active Tasks: ${JSON.stringify(activeTasks || [])}
- Client Satisfaction Index: ${nps || 9.0}/10

Keep it formatted with bullet points, warm tone, clear deliverables, and next week focus.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
  });

  return {
    reportSummary: response.text,
    aiNote: "Generated using Gemini 3.6 Flash",
  };
}

export async function generatePerformanceInsights(teamMetrics: any) {
  const ai = getGenAIClient();
  if (!ai) {
    return {
      insights: [
        "Team velocity is up 14% this sprint with 92% on-time milestone delivery.",
        "Workload distribution notice: Alex is at 95% capacity; reallocating 2 design subtasks to Maya is recommended.",
        "Timezone overlap optimal window is 2:00 PM UTC - 5:00 PM UTC for async standup syncs.",
        "Client feedback average is 9.4/10 across active retainers.",
      ],
      aiNote: "Generated via template fallback.",
    };
  }

  const prompt = `Analyze these remote team performance metrics and provide 3-4 concise, high-value managerial insights and action recommendations for workload balancing and productivity.
Metrics: ${JSON.stringify(teamMetrics || {})}

Return JSON format:
{
  "insights": ["string", "string", "string"],
  "aiNote": "1-sentence executive summary"
}`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
}
