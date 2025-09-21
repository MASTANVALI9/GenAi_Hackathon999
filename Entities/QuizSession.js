// Lightweight local storage backed entity helper plus exported schema
// Provides QuizSession.list(order) and QuizSession.create(payload)

export const QuizSessionSchema = {
  name: "QuizSession",
  type: "object",
  properties: {
    languages: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          proficiency: { type: "number", minimum: 0, maximum: 100 }
        }
      }
    },
    skills: { type: "array", items: { type: "string" } },
    tools: { type: "array", items: { type: "string" } },
    resume_url: { type: "string" },
    quiz_questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correct_answer: { type: "string" },
          category: { type: "string" },
          user_answer: { type: "string" }
        }
      }
    },
    quiz_score: { type: "number" },
    ai_recommendations: { type: "string" },
    completed: { type: "boolean", default: false }
  },
  required: []
};

const STORAGE_KEY = "quiz_sessions";

function readAll() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(items) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}


function sortByOrder(items, order) {
  if (!order) return items;
  // supports "-created_date" or "created_date"
  const desc = order.startsWith("-");
  const key = desc ? order.slice(1) : order;
  return [...items].sort((a, b) => {
    const av = a[key] ?? 0;
    const bv = b[key] ?? 0;
    if (av === bv) return 0;
    return desc ? (av < bv ? 1 : -1) : (av < bv ? -1 : 1);
  });
}

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const QuizSession = {
  async list(order) {
    const all = readAll();
    return sortByOrder(all, order);
  },
  async create(payload) {
    const all = readAll();
    const nowIso = new Date().toISOString();
    const record = {
      id: generateId(),
      created_date: nowIso,
      ...payload
    };
    all.unshift(record);
    writeAll(all);
    return record;
  }
};

export default QuizSession;


