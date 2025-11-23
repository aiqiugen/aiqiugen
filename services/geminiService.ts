import { GoogleGenAI, Type } from "@google/genai";
import { Task, TaskPriority, AIPlanResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

export const optimizeSchedule = async (tasks: Task[]): Promise<AIPlanResponse> => {
  const todoTasks = tasks.filter(t => t.status !== 'Completed');

  if (todoTasks.length === 0) {
    return { tasks: [], summary: "No tasks to optimize!" };
  }

  const taskDescriptions = todoTasks.map(t => ({
    id: t.id,
    title: t.title,
    currentPriority: t.priority,
  }));

  const prompt = `
    Analyze these tasks and suggest an optimized schedule. 
    Prioritize based on importance and urgency implied by the title.
    Estimate duration in minutes if not clear (default to 30).
    Provide a short reasoning for the priority change.
    
    Tasks: ${JSON.stringify(taskDescriptions)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  originalId: { type: Type.STRING },
                  suggestedPriority: { type: Type.STRING, enum: [TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH] },
                  reasoning: { type: Type.STRING },
                  estimatedMinutes: { type: Type.NUMBER },
                },
                required: ["originalId", "suggestedPriority", "reasoning", "estimatedMinutes"],
              },
            },
            summary: { type: Type.STRING },
          },
          required: ["tasks", "summary"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AIPlanResponse;

  } catch (error) {
    console.error("Gemini Optimization Error:", error);
    throw error;
  }
};

export const getProductivityCoachAdvice = async (
  completedTasks: Task[],
  focusSessions: any[]
): Promise<string> => {
  const prompt = `
    I have completed ${completedTasks.length} tasks today.
    I have spent ${focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0)} minutes in focus mode.
    
    Give me a short, 2-3 sentence motivational summary or advice on how to improve tomorrow. 
    Be professional but encouraging. "Time Management Master" persona.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });
    return response.text || "Keep pushing forward!";
  } catch (error) {
    console.error("Gemini Coach Error:", error);
    return "Great job today! Keep tracking to see more insights.";
  }
};
