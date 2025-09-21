import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Clock, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { InvokeLLM } from "@/integrations/Core";

export default function StepQuiz({ sessionData, updateSessionData, onNext }) {
  const [loading, setLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45);

  const generateQuiz = useCallback(async () => {
    setLoading(true);
    try {
      const hasResume = sessionData.resume_url && sessionData.resume_url.trim() !== "";
      const totalQuestions = hasResume ? 40 : 30;
      const resumeQuestionsCount = hasResume ? 10 : 0;
      const languageQuestionsCount = hasResume ? 10 : 10;
      const skillsQuestionsCount = hasResume ? 10 : 10;
      const toolsQuestionsCount = hasResume ? 10 : 10;

      const languagesStr = sessionData.languages
        .map((l) => `${l.name} (${l.proficiency}% proficiency)`)
        .join(", ");
      const skillsStr = sessionData.skills.join(", ");
      const toolsStr = sessionData.tools.join(", ");

      let prompt = `Generate exactly ${totalQuestions} multiple-choice quiz questions to test technical knowledge based on the following profile:

DISTRIBUTION REQUIREMENTS:
${hasResume ? `- ${resumeQuestionsCount} questions from resume analysis (extract skills from uploaded resume)` : ''}
- ${languageQuestionsCount} questions on programming languages: ${languagesStr}
- ${skillsQuestionsCount} questions on technical skills: ${skillsStr}
- ${toolsQuestionsCount} questions on tools/technologies: ${toolsStr}`;

      if (hasResume) {
        prompt += `

RESUME ANALYSIS: Parse the uploaded resume to identify additional technical skills, frameworks, projects, and technologies mentioned that weren't explicitly listed in the manual selections. Generate questions based on these findings.`;
      }

      prompt += `

REQUIREMENTS:
- Create exactly ${totalQuestions} questions total
- Mix difficulty levels: 40% beginner, 40% intermediate, 20% advanced
- Each question should have exactly 4 options (A, B, C, D)
- Test practical knowledge, real-world scenarios, and best practices
- Cover various aspects: syntax, concepts, debugging, architecture, tools usage
- Ensure questions are relevant and current (2024 standards)
- Return ONLY valid JSON array format

Example format:
[
  {
    "question": "In React, what is the correct way to handle side effects in functional components?",
    "options": ["useEffect hook", "componentDidMount", "useState hook", "render method"],
    "correct_answer": "useEffect hook",
    "category": "React",
    "difficulty": "intermediate"
  }
]`;

      // Try LLM first with enhanced session data
      let response = null;
      try {
        response = await InvokeLLM({
          prompt,
          response_json_schema: {
            type: "object",
            properties: {
              questions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    question: { type: "string" },
                    options: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 },
                    correct_answer: { type: "string" },
                    category: { type: "string" },
                    difficulty: { type: "string" }
                  },
                  required: ["question", "options", "correct_answer", "category"]
                }
              }
            }
          },
          file_urls: hasResume ? [sessionData.resume_url] : undefined,
          sessionData: sessionData
        });
      } catch (_) {}

      const userTopics = Array.from(
        new Set([
          ...sessionData.languages.map((l) => l.name),
          ...sessionData.skills,
          ...sessionData.tools
        ].filter(Boolean))
      );

      // Derive resume keywords using parsed keywords when available
      const resumeKeywords = hasResume
        ? Array.from(
            new Set(
              [
                ...(Array.isArray(sessionData.resume_keywords) ? sessionData.resume_keywords : []),
                ...(sessionData.resume_filename ? sessionData.resume_filename.split(/[^A-Za-z]+/) : [])
              ]
                .map((s) => (s || "").trim())
                .filter((s) => s.length >= 2 && !userTopics.includes(s))
            )
          )
        : [];

      // Helper to build unique question pool per topic
      const makeTopicQuestions = (topic, needed, seedOffset = 0) => {
        const diffs = ["beginner", "intermediate", "advanced"];
        const out = [];
        for (let i = 0; i < needed; i++) {
          const idx = i + 1 + seedOffset;
          const difficulty = diffs[Math.min(2, Math.floor((i % 5) / 2))];
          const qText = `In ${topic}, which option best fits scenario #${idx}?`;
          const options = [
            `${topic} concept A #${idx}`,
            `${topic} concept B #${idx}`,
            `${topic} concept C #${idx}`,
            `${topic} concept D #${idx}`
          ];
          const correct = options[(idx % 4)];
          out.push({
            question: qText,
            options,
            correct_answer: correct,
            category: topic,
            difficulty
          });
        }
        return out;
      };

      const pickRoundRobin = (topics, totalNeeded, seedOffset = 0) => {
        const picked = [];
        let i = 0;
        const usedTexts = new Set();
        if (topics.length === 0) return picked;
        while (picked.length < totalNeeded) {
          const topic = topics[i % topics.length];
          const q = makeTopicQuestions(topic, 1, seedOffset + picked.length)[0];
          if (!usedTexts.has(q.question)) {
            usedTexts.add(q.question);
            picked.push(q);
          }
          i++;
          if (i > totalNeeded * 10) break; // safety
        }
        return picked;
      };

      let finalQuestions = [];

      if (response && Array.isArray(response.questions)) {
        // Deduplicate and enforce category distribution
        const seen = new Set();
        const unique = response.questions.filter((q) => {
          if (!q || !q.question) return false;
          const key = `${q.category || ""}|${q.question}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        // If LLM delivered enough unique questions, trim to required total
        finalQuestions = unique.slice(0, totalQuestions);
      }

      // If not enough questions or to guarantee split, synthesize
      if (finalQuestions.length < totalQuestions) {
        const needLanguages = languageQuestionsCount;
        const needSkills = skillsQuestionsCount;
        const needTools = toolsQuestionsCount;
        const needResume = resumeQuestionsCount;
        
        const languageTopics = sessionData.languages.map(l => l.name);
        const skillTopics = sessionData.skills;
        const toolTopics = sessionData.tools;
        
        const languageQs = pickRoundRobin(languageTopics, needLanguages, 0);
        const skillQs = pickRoundRobin(skillTopics, needSkills, 100);
        const toolQs = pickRoundRobin(toolTopics, needTools, 200);
        const resumeQs = pickRoundRobin(resumeKeywords.length ? resumeKeywords : ["Resume"], needResume, 1000);
        
        finalQuestions = [...languageQs, ...skillQs, ...toolQs, ...resumeQs];
      }

      // Normalize and ensure user_answer empty
      const questionsWithAnswers = finalQuestions.slice(0, totalQuestions).map((q) => ({
        question: q.question,
        options: q.options?.slice(0, 4) || ["A", "B", "C", "D"],
        correct_answer: q.correct_answer || q.options?.[0] || "A",
        category: q.category || "General",
        difficulty: q.difficulty || "beginner",
        user_answer: ""
      }));

      updateSessionData({ quiz_questions: questionsWithAnswers });
    } catch (error) {
      console.error("Quiz generation failed:", error);
      const fallbackQuestions = [
        {
          question: "Which of the following is NOT a valid JavaScript data type?",
          options: ["String", "Boolean", "Float", "Symbol"],
          correct_answer: "Float",
          category: "JavaScript",
          difficulty: "beginner",
          user_answer: ""
        },
        {
          question: "What does API stand for?",
          options: [
            "Application Programming Interface",
            "Advanced Programming Integration",
            "Automated Program Interaction",
            "Application Process Integration"
          ],
          correct_answer: "Application Programming Interface",
          category: "General",
          difficulty: "beginner",
          user_answer: ""
        }
      ];

      const extendedFallback = [];
      for (let i = 0; i < totalQuestions; i++) {
        extendedFallback.push({
          ...fallbackQuestions[i % 2],
          question: `${fallbackQuestions[i % 2].question} (${i + 1})`
        });
      }
      updateSessionData({ quiz_questions: extendedFallback });
    }
    setLoading(false);
  }, [sessionData.languages, sessionData.skills, sessionData.tools, sessionData.resume_url, updateSessionData]);

  const calculateScore = useCallback(() => {
    const correct = sessionData.quiz_questions.filter((q) => q.user_answer === q.correct_answer).length;
    const score = Math.round((correct / sessionData.quiz_questions.length) * 100);
    updateSessionData({ quiz_score: score });
  }, [sessionData.quiz_questions, updateSessionData]);

  const handleAnswer = useCallback(
    (answer) => {
      const updatedQuestions = [...sessionData.quiz_questions];
      updatedQuestions[currentQuestion].user_answer = answer;
      updateSessionData({ quiz_questions: updatedQuestions });

      setShowResult(true);
      setTimeout(() => {
        if (currentQuestion < sessionData.quiz_questions.length - 1) {
          setCurrentQuestion(currentQuestion + 1);
          setShowResult(false);
          setTimeLeft(45);
        } else {
          calculateScore();
          onNext();
        }
      }, 1500);
    },
    [sessionData.quiz_questions, currentQuestion, updateSessionData, calculateScore, onNext]
  );

  useEffect(() => {
    if (sessionData.quiz_questions.length === 0) {
      generateQuiz();
    }
  }, [generateQuiz, sessionData.quiz_questions.length]);

  useEffect(() => {
    if (sessionData.quiz_questions.length > 0 && timeLeft > 0 && !showResult) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      handleAnswer("");
    }
  }, [timeLeft, sessionData.quiz_questions.length, showResult, handleAnswer]);

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12 space-y-6">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
          <Brain className="w-10 h-10 text-blue-600 animate-pulse" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Generating Your Personalized Quiz</h2>
          <p className="text-gray-600 mb-4">Creating {sessionData.resume_url ? "40" : "30"} questions based on your skills{sessionData.resume_url ? " and resume" : ""}</p>
          <div className="w-64 mx-auto">
            <Progress value={75} className="h-2" />
          </div>
        </div>
      </motion.div>
    );
  }

  if (sessionData.quiz_questions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to generate quiz. Please try again.</p>
        <Button onClick={generateQuiz} className="mt-4">
          Retry Quiz Generation
        </Button>
      </div>
    );
  }

  const question = sessionData.quiz_questions[currentQuestion];
  const progress = ((currentQuestion + 1) / sessionData.quiz_questions.length) * 100;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Comprehensive Skills Assessment</h2>
        <p className="text-gray-600">
          Question {currentQuestion + 1} of {sessionData.quiz_questions.length}
        </p>
      </div>

      {/* Progress and Timer */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex-1 mr-4">
          <Progress value={progress} className="h-3" />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Progress: {Math.round(progress)}%</span>
            <span>{sessionData.quiz_questions.filter((q) => q.user_answer).length} answered</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm bg-white px-3 py-2 rounded-lg border">
          <Clock className="w-4 h-4 text-gray-500" />
          <span className={timeLeft <= 15 ? "text-red-600 font-bold animate-pulse" : "text-gray-600"}>{timeLeft}s</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!showResult ? (
          <motion.div key={currentQuestion} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
            <Card className="shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg leading-relaxed">{question.question}</CardTitle>
                  <div className="flex gap-2">
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{question.category}</span>
                    {question.difficulty && (
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          question.difficulty === "beginner"
                            ? "bg-green-100 text-green-800"
                            : question.difficulty === "intermediate"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {question.difficulty}
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                {question.options.map((option, index) => (
                  <motion.div key={index} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                    <Button variant="outline" className="w-full justify-start text-left h-auto p-4 hover:bg-blue-50 hover:border-blue-300 transition-all" onClick={() => handleAnswer(option)}>
                      <span className="font-bold mr-3 text-blue-600 text-lg">{String.fromCharCode(65 + index)}.</span>
                      <span className="text-gray-700">{option}</span>
                    </Button>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center">
              {question.user_answer === question.correct_answer ? <CheckCircle className="w-16 h-16 text-green-600" /> : <XCircle className="w-16 h-16 text-red-500" />}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${question.user_answer === question.correct_answer ? "text-green-600" : "text-red-500"}`}>
              {question.user_answer === question.correct_answer ? "Correct!" : "Incorrect"}
            </h3>
            {question.user_answer !== question.correct_answer && (
              <div className="bg-gray-50 rounded-lg p-4 max-w-md mx-auto">
                <p className="text-gray-600 text-sm">Correct answer:</p>
                <p className="font-semibold text-gray-800 mt-1">{question.correct_answer}</p>
              </div>
            )}
            {currentQuestion < sessionData.quiz_questions.length - 1 && <p className="text-sm text-gray-500 mt-4">Loading next question...</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}


