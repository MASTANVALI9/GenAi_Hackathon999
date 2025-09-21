import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { History, Calendar, Brain, Eye, RefreshCw, Award, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RemoteQuizSession as QuizSession } from "@/integrations/RemoteQuizSession";
import { format } from "date-fns";

export default function ResultsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      const data = await QuizSession.list("-created_date");
      setSessions(data.filter((session) => session.completed));
      setError("");
    } catch (error) {
      console.error("Failed to load results:", error);
      setError("Failed to load results from server. Please try again later.");
    }
    setLoading(false);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600 bg-green-100";
    if (score >= 60) return "text-blue-600 bg-blue-100";
    if (score >= 40) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const getScoreGrade = (score) => {
    if (score >= 90) return "A+";
    if (score >= 80) return "A";
    if (score >= 70) return "B";
    if (score >= 60) return "C";
    return "D";
  };

  const SessionDetail = ({ session }) => {
    let recommendations = null;
    try {
      recommendations = JSON.parse(session.ai_recommendations);
    } catch {
      recommendations = null;
    }

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        {/* Session Overview */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Assessment Results
              </CardTitle>
              <Button variant="outline" onClick={() => setSelectedSession(null)}>
                Back to History
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className={`text-4xl font-bold mb-2 ${getScoreColor(session.quiz_score).split(" ")[0]}`}>{session.quiz_score}%</div>
                <div className="text-lg font-semibold text-gray-700">Grade: {getScoreGrade(session.quiz_score)}</div>
                <p className="text-sm text-gray-500">Overall Score</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 mb-2">{session.quiz_questions?.length || 0}</div>
                <p className="text-sm text-gray-500">Questions</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 mb-2">{session.languages?.length || 0}</div>
                <p className="text-sm text-gray-500">Languages</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 mb-2">{session.skills?.length || 0}</div>
                <p className="text-sm text-gray-500">Skills</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skills Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">Skills Assessment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {session.languages?.map((lang, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{lang.name}</span>
                  <span className="text-sm text-gray-500">{lang.proficiency}% self-rated</span>
                </div>
                <Progress value={lang.proficiency} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* AI Recommendations Preview */}
        {recommendations && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                Career Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recommendations.career_paths && (
                <div className="space-y-4">
                  <h3 className="font-semibold">Recommended Career Paths:</h3>
                  {recommendations.career_paths.slice(0, 2).map((path, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium">{path.title}</h4>
                        <Badge className="bg-green-100 text-green-800">{path.match_percentage}% match</Badge>
                      </div>
                      <p className="text-sm text-gray-600">{path.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
          <p className="text-gray-600">Loading your assessment history...</p>
        </div>
      </div>
    );
  }

  if (selectedSession) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <SessionDetail session={selectedSession} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-center gap-3 mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
              <History className="w-8 h-8 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Assessment History</h1>
              <p className="text-gray-600">Review your past assessments and track your progress</p>
            </div>
          </motion.div>
        </div>

        {/* No Results State */}
        {sessions.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Target className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No Assessments Yet</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Take your first AI-powered career assessment to get personalized recommendations and track your professional growth.
            </p>
            <Link to={createPageUrl("Advisor")}>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <Brain className="w-5 h-5 mr-2" />
                Take Your First Assessment
              </Button>
            </Link>
          </motion.div>
        ) : (
          <>
            {/* Stats Overview */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">{sessions.length}</div>
                  <p className="text-sm text-gray-600">Total Assessments</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {Math.round(sessions.reduce((sum, s) => sum + (s.quiz_score || 0), 0) / sessions.length) || 0}%
                  </div>
                  <p className="text-sm text-gray-600">Average Score</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">{Math.max(...sessions.map((s) => s.quiz_score || 0))}%</div>
                  <p className="text-sm text-gray-600">Best Score</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-orange-600 mb-2">{sessions[0] ? format(new Date(sessions[0].created_date), "MMM d") : "-"}</div>
                  <p className="text-sm text-gray-600">Latest Assessment</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Assessment History */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Your Assessments</h2>
                <Link to={createPageUrl("Advisor")}>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Brain className="w-4 h-4 mr-2" />
                    Take New Assessment
                  </Button>
                </Link>
              </div>

              <div className="grid gap-6">
                {sessions.map((session, index) => (
                  <motion.div key={session.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-blue-100 to-purple-100 rounded-xl flex items-center justify-center">
                              <Award className="w-6 h-6 text-blue-600" />
                            </div>

                            <div className="flex-1">
                              <div className="flex items-center gap-4 mb-3">
                                <h3 className="text-lg font-semibold text-gray-900">Tech Skills Assessment</h3>
                                <Badge className={`${getScoreColor(session.quiz_score)} border-0`}>
                                  {session.quiz_score}% ({getScoreGrade(session.quiz_score)})
                                </Badge>
                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                  <Calendar className="w-4 h-4" />
                                  {format(new Date(session.created_date), "MMM d, yyyy")}
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                                <span>{session.languages?.length || 0} languages</span>
                                <span>•</span>
                                <span>{session.skills?.length || 0} skills</span>
                                <span>•</span>
                                <span>{session.tools?.length || 0} tools</span>
                                <span>•</span>
                                <span>{session.quiz_questions?.length || 0} questions</span>
                              </div>

                              {session.languages && session.languages.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {session.languages.slice(0, 4).map((lang, idx) => (
                                    <Badge key={idx} variant="outline" className="text-xs">
                                      {lang.name}
                                    </Badge>
                                  ))}
                                  {session.languages.length > 4 && (
                                    <Badge variant="outline" className="text-xs">+{session.languages.length - 4} more</Badge>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <Button variant="outline" onClick={() => setSelectedSession(session)} className="flex items-center gap-2">
                            <Eye className="w-4 h-4" />
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}


