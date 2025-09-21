// Enhanced AI Career Advisor Backend Core
// Handles resume parsing, quiz generation, and career analysis

// Resume parsing libs are lazy-loaded in extractTextFromFile to keep bundle small

// Configuration for AI services
const AI_CONFIG = {
  // Default to OpenAI-compatible API
  apiUrl: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-3.5-turbo',
  maxTokens: 4000,
  temperature: 0.7
};

// Get API key from various sources
function getApiKey() {
  if (typeof window !== "undefined") {
    const fromWindow = window.OPENAI_API_KEY || window.AI_API_KEY;
    if (fromWindow) return fromWindow;
  }
  
  try {
    if (typeof import.meta !== "undefined" && import.meta.env) {
      return import.meta.env.VITE_OPENAI_API_KEY || import.meta.env.VITE_AI_API_KEY;
    }
  } catch {}
  
  try {
    if (typeof process !== "undefined" && process.env) {
      return process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
    }
  } catch {}
  
  return null;
}

// Get proxy URL if configured; otherwise default to local /api/ai
function getProxyUrl() {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_AI_PROXY_URL) {
      return import.meta.env.VITE_AI_PROXY_URL;
    }
  } catch {}
  if (typeof window !== 'undefined' && window.location) {
    return `${window.location.origin}/api/ai`;
  }
  return null;
}

// Enhanced file upload with resume parsing
export async function UploadFile({ file }) {
  try {
    // Create object URL for local preview
    const url = URL.createObjectURL(file);
    
    // Parse resume content for keywords (simplified version)
    const resumeText = await extractTextFromFile(file);
    const keywords = await parseResumeKeywords(resumeText);
    
    return { 
      file_url: url, 
      resume_text: resumeText,
      keywords: keywords
    };
  } catch (error) {
    console.error('File upload failed:', error);
    return { file_url: URL.createObjectURL(file) };
  }
}

// Extract text from uploaded file with robust PDF/DOCX parsing
async function extractTextFromFile(file) {
  // Try to parse based on MIME type
  const type = file.type;
  
  // Read as ArrayBuffer for binary formats
  const readAsArrayBuffer = () => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = (e) => reject(e);
    reader.onload = (e) => resolve(e.target.result);
    reader.readAsArrayBuffer(file);
  });
  
  // Read as text for plain text resumes
  const readAsText = () => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = (e) => reject(e);
    reader.onload = (e) => resolve(e.target.result || '');
    reader.readAsText(file);
  });
  
  try {
    if (type === 'application/pdf') {
      // Lazy-load pdf.js and set worker via URL
      const pdfjsLib = await import('pdfjs-dist');
      const workerMod = await import('pdfjs-dist/build/pdf.worker.mjs?url');
      if (pdfjsLib && pdfjsLib.GlobalWorkerOptions && workerMod && workerMod.default) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
      }
      const arrayBuffer = await readAsArrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      let fullText = '';
      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map((item) => item.str);
        fullText += strings.join(' ') + '\n';
      }
      return fullText.trim();
    }
    if (
      type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      type === 'application/msword' // best-effort; mammoth works for DOCX primarily
    ) {
      const mammoth = await import('mammoth/mammoth.browser');
      const arrayBuffer = await readAsArrayBuffer();
      try {
        const result = await mammoth.extractRawText({ arrayBuffer });
        return (result && result.value ? result.value : '') || '';
      } catch {
        // fallback to text
        return await readAsText();
      }
    }
    // Default: try text
    return await readAsText();
  } catch (e) {
    // On any failure, fallback to text
    try {
      return await readAsText();
    } catch {
      return '';
    }
  }
}

// Parse resume to extract technical keywords
async function parseResumeKeywords(resumeText) {
  if (!resumeText) return [];
  
  const apiKey = getApiKey();
  if (!apiKey) {
    // Fallback to simple keyword extraction
    return extractKeywordsSimple(resumeText);
  }
  
  try {
    const prompt = `Analyze this resume and extract technical keywords, skills, technologies, frameworks, and programming languages mentioned. Return only a JSON array of unique keywords.

Resume content:
${resumeText}

Return format: ["keyword1", "keyword2", "keyword3"]`;

    const response = await callAI(prompt);
    const keywords = JSON.parse(response);
    return Array.isArray(keywords) ? keywords : [];
  } catch (error) {
    console.error('AI keyword extraction failed:', error);
    return extractKeywordsSimple(resumeText);
  }
}

// Simple keyword extraction fallback
function extractKeywordsSimple(text) {
  const techKeywords = [
    'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'Angular', 'Vue',
    'TypeScript', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift',
    'HTML', 'CSS', 'SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'Jenkins',
    'Machine Learning', 'AI', 'Data Science', 'DevOps', 'API', 'REST',
    'GraphQL', 'Microservices', 'Agile', 'Scrum', 'TDD', 'CI/CD'
  ];
  
  const found = [];
  const lowerText = text.toLowerCase();
  
  techKeywords.forEach(keyword => {
    if (lowerText.includes(keyword.toLowerCase())) {
      found.push(keyword);
    }
  });
  
  return [...new Set(found)];
}

// Enhanced quiz generation with proper distribution
function generateEnhancedQuestions(categories, counts) {
  const questionBank = {
    JavaScript: [
      {
        question: "What is the difference between '==' and '===' in JavaScript?",
        options: ["No difference", "=== checks type and value", "== is faster", "=== is deprecated"],
        correct_answer: "=== checks type and value",
        difficulty: "intermediate"
      },
      {
        question: "Which method is used to add an element to the end of an array?",
        options: ["push()", "pop()", "shift()", "unshift()"],
        correct_answer: "push()",
        difficulty: "beginner"
      },
      {
        question: "What is a closure in JavaScript?",
        options: ["A loop construct", "A function with access to outer scope", "A class method", "An error type"],
        correct_answer: "A function with access to outer scope",
        difficulty: "advanced"
      }
    ],
    Python: [
      {
        question: "Which of these is NOT a Python data type?",
        options: ["list", "tuple", "array", "dict"],
        correct_answer: "array",
        difficulty: "beginner"
      },
      {
        question: "What does the 'self' parameter represent in Python classes?",
        options: ["Class name", "Instance of the class", "Parent class", "Method name"],
        correct_answer: "Instance of the class",
        difficulty: "intermediate"
      }
    ],
    React: [
      {
        question: "What is the purpose of useEffect hook?",
        options: ["State management", "Side effects", "Component styling", "Event handling"],
        correct_answer: "Side effects",
        difficulty: "intermediate"
      },
      {
        question: "Which method is called when a component is first created?",
        options: ["componentDidUpdate", "componentDidMount", "componentWillUnmount", "render"],
        correct_answer: "componentDidMount",
        difficulty: "beginner"
      }
    ],
    "Data Science": [
      {
        question: "Which library is commonly used for data manipulation in Python?",
        options: ["NumPy", "Pandas", "Matplotlib", "All of the above"],
        correct_answer: "All of the above",
        difficulty: "beginner"
      }
    ],
    Git: [
      {
        question: "What command is used to create a new branch?",
        options: ["git branch <name>", "git create <name>", "git new <name>", "git checkout <name>"],
        correct_answer: "git branch <name>",
        difficulty: "beginner"
      }
    ],
    AWS: [
      {
        question: "What does EC2 stand for?",
        options: ["Elastic Compute Cloud", "Enhanced Cloud Computing", "Elastic Container Cloud", "Extended Compute Cluster"],
        correct_answer: "Elastic Compute Cloud",
        difficulty: "beginner"
      }
    ]
  };
  
  const questions = [];
  const difficulties = ['beginner', 'intermediate', 'advanced'];
  
  categories.forEach(category => {
    const count = counts[category] || 0;
    const categoryQuestions = questionBank[category] || [];
    
    for (let i = 0; i < count; i++) {
      if (categoryQuestions.length > 0) {
        const baseQuestion = categoryQuestions[i % categoryQuestions.length];
        questions.push({
          ...baseQuestion,
          question: `${baseQuestion.question} ${i > 0 ? `(Variation ${i + 1})` : ''}`,
          category: category
        });
      } else {
        // Generate generic question for unknown categories
        const difficulty = difficulties[i % 3];
        questions.push({
          question: `In ${category}, which approach is considered best practice for scenario ${i + 1}?`,
          options: [
            `${category} approach A`,
            `${category} approach B`,
            `${category} approach C`,
            `${category} approach D`
          ],
          correct_answer: `${category} approach A`,
          category: category,
          difficulty: difficulty
        });
      }
    }
  });
  
  return questions;
}

// Main AI service call
async function callAI(prompt, jsonSchema = null) {
  const apiKey = getApiKey();
  const proxyUrl = getProxyUrl();
  if (!apiKey && !proxyUrl) {
    throw new Error('No API key or proxy configured. Please set VITE_AI_PROXY_URL or OPENAI_API_KEY.');
  }
  
  const messages = [
    {
      role: "system",
      content: "You are an expert AI career advisor and technical interviewer. Provide accurate, helpful, and detailed responses."
    },
    {
      role: "user",
      content: prompt
    }
  ];
  
  const requestBody = {
    model: AI_CONFIG.model,
    messages: messages,
    max_tokens: AI_CONFIG.maxTokens,
    temperature: AI_CONFIG.temperature
  };
  
  if (jsonSchema) {
    requestBody.response_format = { type: "json_object" };
  }
  
  const targetUrl = proxyUrl || AI_CONFIG.apiUrl;
  const headers = { 'Content-Type': 'application/json' };
  if (!proxyUrl && apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  const response = await fetch(targetUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      // If proxy is used, send both requestBody and metadata; server will handle auth
      ...(proxyUrl ? { provider: 'openai', model: AI_CONFIG.model } : {}),
      ...requestBody
    })
  });
  
  if (!response.ok) {
    throw new Error(`AI API call failed: ${response.status} ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.choices[0].message.content;
}

// Enhanced InvokeLLM function
export async function InvokeLLM({ prompt, response_json_schema, file_urls, sessionData } = {}) {
  const apiKey = getApiKey();
  
  // Check if this is a quiz generation request
  const wantsQuestions = Boolean(
    response_json_schema &&
      response_json_schema.properties &&
      response_json_schema.properties.questions
  );
  
  if (wantsQuestions) {
    return await generateQuizQuestions(sessionData, prompt);
  }
  
  // Handle career analysis requests
  if (prompt.includes('career') || prompt.includes('analysis')) {
    return await generateCareerAnalysis(sessionData, prompt);
  }
  
  // Generic AI call
  if (apiKey) {
    try {
      const response = await callAI(prompt, response_json_schema);
      return response_json_schema ? JSON.parse(response) : response;
    } catch (error) {
      console.error('AI call failed:', error);
    }
  }
  
  // Fallback to mock data
  return generateFallbackResponse(wantsQuestions);
}

// Generate quiz questions based on user profile
async function generateQuizQuestions(sessionData, originalPrompt) {
  const hasResume = sessionData?.resume_url && sessionData.resume_url.trim() !== "";
  const resumeQuestionCount = hasResume ? 10 : 0;
  const skillQuestionCount = hasResume ? 10 : 10;
  const languageQuestionCount = hasResume ? 10 : 10;
  const toolQuestionCount = hasResume ? 10 : 10;
  
  const apiKey = getApiKey();
  
  if (apiKey) {
    try {
      // Build comprehensive prompt for AI
      const languagesStr = sessionData?.languages?.map(l => `${l.name} (${l.proficiency}% proficiency)`).join(', ') || '';
      const skillsStr = sessionData?.skills?.join(', ') || '';
      const toolsStr = sessionData?.tools?.join(', ') || '';
      
      let enhancedPrompt = `Generate exactly ${hasResume ? 40 : 30} technical quiz questions for a comprehensive skill assessment.

DISTRIBUTION:
${hasResume ? `- 10 questions from resume/projects analysis` : ''}
- ${languageQuestionCount} questions on programming languages: ${languagesStr}
- ${skillQuestionCount} questions on technical skills: ${skillsStr}  
- ${toolQuestionCount} questions on tools/technologies: ${toolsStr}

REQUIREMENTS:
- Mix difficulty: 40% beginner, 40% intermediate, 20% advanced
- Each question has exactly 4 options (A, B, C, D)
- Focus on practical knowledge and real-world scenarios
- Test understanding of concepts, best practices, and problem-solving
- Questions should be current and relevant to 2024 standards

Return valid JSON format:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": "Option A",
      "category": "JavaScript",
      "difficulty": "intermediate"
    }
  ]
}`;

      const response = await callAI(enhancedPrompt, true);
      const parsed = JSON.parse(response);
      
      if (parsed.questions && Array.isArray(parsed.questions)) {
        // Add user_answer field and ensure proper structure
        const questions = parsed.questions.slice(0, hasResume ? 40 : 30).map(q => ({
          question: q.question,
          options: q.options?.slice(0, 4) || ["A", "B", "C", "D"],
          correct_answer: q.correct_answer || q.options?.[0] || "A",
          category: q.category || "General",
          difficulty: q.difficulty || "beginner",
          user_answer: ""
        }));
        
        return { questions };
      }
    } catch (error) {
      console.error('AI quiz generation failed:', error);
    }
  }
  
  // Fallback to enhanced local generation
  const categories = [
    ...(sessionData?.languages?.map(l => l.name) || []),
    ...(sessionData?.skills || []),
    ...(sessionData?.tools || [])
  ];
  
  const counts = {};
  const totalQuestions = hasResume ? 40 : 30;
  const questionsPerCategory = Math.floor(totalQuestions / Math.max(categories.length, 1));
  
  categories.forEach(category => {
    counts[category] = questionsPerCategory;
  });
  
  const questions = generateEnhancedQuestions(categories, counts);
  
  // Ensure we have the right number of questions
  while (questions.length < totalQuestions) {
    questions.push({
      question: `General technical question ${questions.length + 1}: Which approach is most effective?`,
      options: ["Approach A", "Approach B", "Approach C", "Approach D"],
      correct_answer: "Approach A",
      category: "General",
      difficulty: "beginner",
      user_answer: ""
    });
  }
  
  return { questions: questions.slice(0, totalQuestions) };
}

// Generate comprehensive career analysis
async function generateCareerAnalysis(sessionData, originalPrompt) {
  const apiKey = getApiKey();
  
  if (apiKey) {
    try {
      const response = await callAI(originalPrompt, true);
      return JSON.parse(response);
    } catch (error) {
      console.error('AI career analysis failed:', error);
    }
  }
  
  // Enhanced fallback analysis
  return generateEnhancedRecommendations(sessionData);
}

// Enhanced recommendations generator
function generateEnhancedRecommendations(sessionData) {
  const score = sessionData?.quiz_score || 0;
  const languages = sessionData?.languages || [];
  const skills = sessionData?.skills || [];
  const tools = sessionData?.tools || [];
  
  // Calculate grade
  let grade = 'F';
  if (score >= 90) grade = 'A';
  else if (score >= 80) grade = 'B';
  else if (score >= 70) grade = 'C';
  else if (score >= 60) grade = 'D';
  
  // Determine primary focus area
  const hasWebSkills = skills.some(s => s.includes('Web') || s.includes('Frontend') || s.includes('Backend'));
  const hasDataSkills = skills.some(s => s.includes('Data') || s.includes('ML') || s.includes('AI'));
  const hasCloudSkills = tools.some(t => ['AWS', 'Azure', 'GCP', 'Google Cloud'].includes(t));
  
  const careerPaths = [];
  
  if (hasWebSkills || languages.some(l => ['JavaScript', 'React', 'Angular', 'Vue'].includes(l.name))) {
    careerPaths.push({
      title: "Frontend Developer",
      match_percentage: Math.min(95, score + 10),
      description: "Strong alignment with modern web development technologies and frameworks.",
      required_skills: ["JavaScript", "React/Angular/Vue", "HTML5", "CSS3", "Responsive Design"],
      salary_range: "$60,000 - $120,000"
    });
  }
  
  if (hasDataSkills || languages.some(l => ['Python', 'R'].includes(l.name))) {
    careerPaths.push({
      title: "Data Scientist",
      match_percentage: Math.min(90, score + 5),
      description: "Good foundation for data analysis and machine learning roles.",
      required_skills: ["Python", "SQL", "Statistics", "Machine Learning", "Data Visualization"],
      salary_range: "$80,000 - $150,000"
    });
  }
  
  if (hasCloudSkills || tools.includes('Docker') || tools.includes('Kubernetes')) {
    careerPaths.push({
      title: "DevOps Engineer",
      match_percentage: Math.min(85, score),
      description: "Experience with cloud platforms and containerization technologies.",
      required_skills: ["AWS/Azure", "Docker", "Kubernetes", "CI/CD", "Infrastructure as Code"],
      salary_range: "$75,000 - $140,000"
    });
  }
  
  // Default full-stack if no specific match
  if (careerPaths.length === 0) {
    careerPaths.push({
      title: "Full-Stack Developer",
      match_percentage: Math.max(60, score - 10),
      description: "Versatile role combining frontend and backend development skills.",
      required_skills: ["JavaScript", "Node.js", "Database Management", "API Development"],
      salary_range: "$65,000 - $125,000"
    });
  }
  
  return {
    overall_score: score,
    grade: grade,
    total_questions: sessionData?.quiz_questions?.length || 30,
    correct_answers: Math.round((score / 100) * (sessionData?.quiz_questions?.length || 30)),
    
    career_paths: careerPaths,
    
    key_strengths: [
      "Practical experience with modern development tools",
      "Understanding of current technology trends",
      "Ability to work with multiple programming languages"
    ],
    
    skill_gaps: [
      {
        skill: "Advanced Problem Solving",
        priority: score < 70 ? "high" : "medium",
        description: "Strengthen algorithmic thinking and complex problem-solving skills",
        learning_resources: ["LeetCode", "HackerRank", "Cracking the Coding Interview"]
      },
      {
        skill: "System Design",
        priority: "medium",
        description: "Learn to design scalable and maintainable systems",
        learning_resources: ["System Design Primer", "Designing Data-Intensive Applications"]
      }
    ],
    
    learning_roadmap: [
      {
        phase: "Next 3 Months",
        focus_areas: ["Core fundamentals", "Practice coding problems"],
        goals: ["Complete 50 coding challenges", "Build 2 portfolio projects"]
      },
      {
        phase: "3-6 Months",
        focus_areas: ["Advanced concepts", "System design"],
        goals: ["Learn system design patterns", "Contribute to open source"]
      },
      {
        phase: "6-12 Months",
        focus_areas: ["Specialization", "Industry experience"],
        goals: ["Master chosen technology stack", "Apply for target roles"]
      }
    ],
    
    market_opportunities: [
      "High demand for skilled developers across all industries",
      "Remote work opportunities expanding globally",
      "Growing need for digital transformation expertise"
    ],
    
    next_actions: [
      "Strengthen weak areas identified in the assessment",
      "Build a portfolio showcasing your best work",
      "Network with professionals in your target field",
      "Apply to 5-10 relevant positions per week",
      "Consider relevant certifications for your chosen path"
    ]
  };
}

// Fallback response generator
function generateFallbackResponse(wantsQuestions) {
  if (wantsQuestions) {
    return { questions: generateEnhancedQuestions(['JavaScript', 'Python', 'React'], { JavaScript: 10, Python: 10, React: 10 }) };
  }
  
  return generateEnhancedRecommendations({});
}

export default { UploadFile, InvokeLLM };


