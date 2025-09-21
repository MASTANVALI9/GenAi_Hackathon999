import QuizSession from "@/Entities/QuizSession";

// Normalize a raw session-like object into our expected shape
function normalizeSession(raw) {
  const languages = Array.isArray(raw.languages) ? raw.languages : [];
  const skills = Array.isArray(raw.skills) ? raw.skills : [];
  const tools = Array.isArray(raw.tools) ? raw.tools : [];
  const quiz_questions = Array.isArray(raw.quiz_questions) ? raw.quiz_questions : [];

  return {
    languages,
    skills,
    tools,
    resume_url: typeof raw.resume_url === "string" ? raw.resume_url : "",
    quiz_questions,
    quiz_score: typeof raw.quiz_score === "number" ? raw.quiz_score : 0,
    ai_recommendations:
      typeof raw.ai_recommendations === "string"
        ? raw.ai_recommendations
        : raw.ai_recommendations
        ? JSON.stringify(raw.ai_recommendations)
        : "",
    completed: Boolean(raw.completed)
  };
}

// Import an array of session-like objects
export async function importSampleSessions(sampleArray = []) {
  if (!Array.isArray(sampleArray)) throw new Error("Expected an array of sessions");
  const created = [];
  for (const item of sampleArray) {
    try {
      const normalized = normalizeSession(item);
      const rec = await QuizSession.create(normalized);
      created.push(rec);
    } catch (e) {
      console.error("Failed to import session:", e);
    }
  }
  return created;
}

// Helper to quickly try a single row pasted from a grid
export async function importSingle(raw) {
  const normalized = normalizeSession(raw);
  return QuizSession.create(normalized);
}

export default { importSampleSessions, importSingle };


