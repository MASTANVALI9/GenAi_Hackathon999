import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Target, Brain, Award, ArrowRight, BookOpen, Briefcase, Star, TrendingUp as GrowthIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RemoteQuizSession as QuizSession } from "@/integrations/RemoteQuizSession";
import { InvokeLLM } from "@/integrations/Core";

export default function StepResults({ sessionData, updateSessionData }) {
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [saveError, setSaveError] = useState("");

  const saveResults = useCallback(async () => {
    setSaving(true);
    try {
      await QuizSession.create({
        ...sessionData,
        completed: true
      });
      setSaveError("");
    } catch (error) {
      console.error("Failed to save results:", error);
      setSaveError("Failed to save results to server. Your data may not appear in history.");
    }
    setSaving(false);
  }, [sessionData]);

  const generateRecommendations = useCallback(async () => {
    setGenerating(true);
    try {
      const languageAnalysis = sessionData.languages.map((lang) => {
        const langQuestions = sessionData.quiz_questions.filter((q) => q.category.toLowerCase().includes(lang.name.toLowerCase()));
        const correct = langQuestions.filter((q) => q.user_answer === q.correct_answer).length;
        const quizScore = langQuestions.length > 0 ? (correct / langQuestions.length) * 100 : sessionData.quiz_score;

        return {
          language: lang.name,
          selfRated: lang.proficiency,
          quizScore: Math.round(quizScore),
          gap: Math.round(quizScore - lang.proficiency)
        };
      });

      const languagesStr = sessionData.languages.map((l) => `${l.name} (${l.proficiency}% self-rated)`).join(", ");
      const skillsStr = sessionData.skills.join(", ");
      const toolsStr = sessionData.tools.join(", ");

      const gapLines = languageAnalysis
        .map(
          (a) => `- ${a.language}: Self-rated ${a.selfRated}% vs Quiz ${a.quizScore}% (Gap: ${a.gap > 0 ? "+" : ""}${a.gap}%)`
        )
        .join("\n");

      const prompt = `As an AI Career Advisor, analyze this person's technical profile and provide comprehensive career recommendations. 

PROFILE SUMMARY:
- Programming Languages: ${languagesStr}
- Technical Skills: ${skillsStr}
- Tools: ${toolsStr}
- Overall Quiz Score: ${sessionData.quiz_score}%
- Total Questions: ${sessionData.quiz_questions.length}
- Resume Uploaded: ${sessionData.resume_url ? "Yes" : "No"}

SKILL GAP ANALYSIS:
${gapLines}

Please provide a detailed analysis in the following JSON format:

{
  "career_paths": [
    {
      "title": "Career Path Name",
      "match_percentage": 85,
      "description": "Brief description of why this path fits",
      "required_skills": ["skill1", "skill2"],
      "salary_range": "$80k - $120k"
    }
  ],
  "key_strengths": ["Strength description with specific examples"],
  "skill_gaps": [
    {
      "skill": "Skill name",
      "priority": "high|medium|low",
      "description": "Why this skill is important",
      "learning_resources": ["resource1", "resource2"]
    }
  ],
  "learning_roadmap": [
    {
      "phase": "Phase name (e.g., Next 3 Months)",
      "focus_areas": ["area1", "area2"],
      "goals": ["goal1", "goal2"]
    }
  ],
  "market_opportunities": ["Market trend or opportunity description"],
  "next_actions": ["Specific actionable step"]
}`;

      const response = await InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            career_paths: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  match_percentage: { type: "number" },
                  description: { type: "string" },
                  required_skills: { type: "array", items: { type: "string" } },
                  salary_range: { type: "string" }
                }
              }
            },
            key_strengths: { type: "array", items: { type: "string" } },
            skill_gaps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  skill: { type: "string" },
                  priority: { type: "string" },
                  description: { type: "string" },
                  learning_resources: { type: "array", items: { type: "string" } }
                }
              }
            },
            learning_roadmap: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  phase: { type: "string" },
                  focus_areas: { type: "array", items: { type: "string" } },
                  goals: { type: "array", items: { type: "string" } }
                }
              }
            },
            market_opportunities: { type: "array", items: { type: "string" } },
            next_actions: { type: "array", items: { type: "string" } }
          }
        },
        file_urls: sessionData.resume_url ? [sessionData.resume_url] : undefined,
        sessionData
      });

      setRecommendations(response);
      updateSessionData({ ai_recommendations: JSON.stringify(response) });
    } catch (error) {
      console.error("Failed to generate recommendations:", error);
      updateSessionData({
        ai_recommendations: "Unable to generate recommendations at this time. Please try again later."
      });
    }
    setGenerating(false);
  }, [sessionData, updateSessionData]);

  useEffect(() => {
    if (!sessionData.ai_recommendations) {
      generateRecommendations();
    } else {
      try {
        const parsed = JSON.parse(sessionData.ai_recommendations);
        setRecommendations(parsed);
      } catch {
        setRecommendations(null);
      }
    }
    saveResults();
  }, [generateRecommendations, saveResults, sessionData.ai_recommendations]);

  const getSkillGapAnalysis = () => {
    return sessionData.languages.map((lang) => {
      const langQuestions = sessionData.quiz_questions.filter((q) => q.category.toLowerCase().includes(lang.name.toLowerCase()));
      const correct = langQuestions.filter((q) => q.user_answer === q.correct_answer).length;
      const quizScore = langQuestions.length > 0 ? (correct / langQuestions.length) * 100 : sessionData.quiz_score;
      const gap = quizScore - lang.proficiency;

      return {
        language: lang.name,
        selfRated: lang.proficiency,
        quizScore: Math.round(quizScore),
        gap: Math.round(gap)
      };
    });
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-blue-600";
    if (score >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreGrade = (score) => {
    if (score >= 90) return "A+";
    if (score >= 80) return "A";
    if (score >= 70) return "B";
    if (score >= 60) return "C";
    return "D";
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      {saveError && (
        <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
          {saveError}
        </div>
      )}
      {/* Header */}
      <div className="text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }} className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <Award className="w-12 h-12 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Assessment Complete!</h2>
        <p className="text-gray-600 max-w-md mx-auto">Comprehensive analysis of your {sessionData.quiz_questions.length} question assessment</p>
      </div>

      {/* Overall Score */}
      <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-8 text-center">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className={`text-6xl font-bold ${getScoreColor(sessionData.quiz_score)} mb-2`}>{sessionData.quiz_score}%</div>
              <div className="text-2xl font-semibold text-gray-700 mb-1">Grade: {getScoreGrade(sessionData.quiz_score)}</div>
              <p className="text-gray-500">Overall Score</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-gray-900 mb-2">{sessionData.quiz_questions.filter((q) => q.user_answer === q.correct_answer).length}</div>
              <p className="text-gray-500">Correct Answers</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-gray-900 mb-2">{sessionData.quiz_questions.length}</div>
              <p className="text-gray-500">Total Questions</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Skill Gap Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Skill Gap Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {getSkillGapAnalysis().map((analysis) => (
            <div key={analysis.language} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">{analysis.language}</h3>
                <div className="flex items-center gap-2">
                  {analysis.gap > 10 ? (
                    <Badge className="bg-red-100 text-red-800">
                      <TrendingDown className="w-3 h-3 mr-1" />
                      Overconfident
                    </Badge>
                  ) : analysis.gap < -10 ? (
                    <Badge className="bg-green-100 text-green-800">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Underconfident
                    </Badge>
                  ) : (
                    <Badge className="bg-blue-100 text-blue-800">Well Calibrated</Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Self-Rated</span>
                    <span>{analysis.selfRated}%</span>
                  </div>
                  <Progress value={analysis.selfRated} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Quiz Score</span>
                    <span>{analysis.quizScore}%</span>
                  </div>
                  <Progress value={analysis.quizScore} className="h-2" />
                </div>
              </div>

              <p className="text-sm text-gray-600">
                {analysis.gap > 10 && `Consider focusing more on ${analysis.language} fundamentals`}
                {analysis.gap < -10 && `You're more skilled than you think! Consider taking on more challenging ${analysis.language} projects`}
                {Math.abs(analysis.gap) <= 10 && `Good self-awareness of your ${analysis.language} skills`}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* AI Recommendations */}
      {generating ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-6 h-6 text-purple-600 animate-pulse" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Analyzing Your Profile</h3>
            <p className="text-gray-600">AI is generating personalized career recommendations...</p>
            <Progress value={60} className="mt-4 max-w-xs mx-auto" />
          </CardContent>
        </Card>
      ) : recommendations ? (
        <div className="space-y-6">
          {/* Career Paths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                Recommended Career Paths
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {recommendations.career_paths?.map((path, index) => (
                <div key={index} className="border border-gray-200 rounded-xl p-5 bg-white/70 backdrop-blur-sm hover:shadow transition">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900">{path.title}</h3>
                      <p className="text-gray-600 mt-1 text-sm leading-relaxed">{path.description}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-green-600">{path.match_percentage}% match</span>
                      <Progress value={path.match_percentage} className="w-24 h-2 mt-1" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                      {path.required_skills?.map((skill, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-gray-800">{path.salary_range}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Key Strengths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                Your Key Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {recommendations.key_strengths?.map((strength, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-gray-700">{strength}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Skill Gaps */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Skills to Improve
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendations.skill_gaps?.map((gap, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-gray-900">{gap.skill}</h3>
                    <Badge className={getPriorityColor(gap.priority)}>{gap.priority} priority</Badge>
                  </div>
                  <p className="text-gray-600 mb-3">{gap.description}</p>
                  {gap.learning_resources && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Learning Resources:</h4>
                      <div className="flex flex-wrap gap-2">
                        {gap.learning_resources.map((resource, idx) => (
                          <span key={idx} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {resource}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Learning Roadmap */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Learning Roadmap
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendations.learning_roadmap?.map((phase, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2">{phase.phase}</h3>
                  <div className="space-y-2">
                    <div>
                      <h4 className="font-medium text-gray-700">Focus Areas:</h4>
                      <ul className="list-disc list-inside text-gray-600 ml-2">
                        {phase.focus_areas?.map((area, idx) => (
                          <li key={idx}>{area}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-700">Goals:</h4>
                      <ul className="list-disc list-inside text-gray-600 ml-2">
                        {phase.goals?.map((goal, idx) => (
                          <li key={idx}>{goal}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Market Opportunities & Next Actions */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GrowthIcon className="w-5 h-5" />
                  Market Opportunities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recommendations.market_opportunities?.map((opportunity, index) => (
                    <div key={index} className="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50">
                      <ArrowRight className="w-4 h-4 text-blue-500 mt-1 flex-shrink-0" />
                      <p className="text-sm text-gray-700 leading-relaxed">{opportunity}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Next Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recommendations.next_actions?.map((action, index) => (
                    <div key={index} className="flex items-start gap-3 p-2 rounded-lg hover:bg-green-50">
                      <div className="w-5 h-5 bg-green-500 rounded-full mt-0.5 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">
                        {index + 1}
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed">{action}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              AI Career Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose max-w-none">
              <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">{sessionData.ai_recommendations}</div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Next Steps */}
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <CardContent className="p-8 text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Ready to Level Up Your Career?</h3>
          <p className="text-gray-600 mb-6">Use these insights to guide your learning and career decisions</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => window.location.reload()}>
              Take Another Assessment
            </Button>
            <Button variant="outline" onClick={() => window.print()} className="border-indigo-300 text-indigo-600 hover:bg-indigo-50">
              Download Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}


