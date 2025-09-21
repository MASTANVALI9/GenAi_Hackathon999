import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Users, Brain, Target, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

import StepResumeUpload from "../components/advisor/StepResumeUpload";
import StepLanguages from "../components/advisor/StepLanguages";
import StepSkills from "../components/advisor/StepSkills";
import StepTools from "../components/advisor/StepTools";
import StepQuiz from "../components/advisor/StepQuiz";
import StepResults from "../components/advisor/StepResults";

const steps = [
  { title: "Resume", icon: Users, description: "Upload your resume or skip" },
  { title: "Languages", icon: Brain, description: "Programming languages you know" },
  { title: "Skills", icon: Target, description: "Technical skills & expertise" },
  { title: "Tools", icon: Zap, description: "Tools & technologies you use" },
  { title: "Quiz", icon: Brain, description: "AI-generated skill assessment" },
  { title: "Results", icon: Check, description: "Analysis & recommendations" }
];

export default function AdvisorPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [sessionData, setSessionData] = useState({
    resume_url: "",
    languages: [],
    skills: [],
    tools: [],
    quiz_questions: [],
    quiz_score: 0,
    ai_recommendations: "",
    completed: false
  });

  const updateSessionData = (data) => {
    setSessionData((prev) => ({ ...prev, ...data }));
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 0:
        return true; // Resume is optional
      case 1:
        return sessionData.languages.length > 0;
      case 2:
        return sessionData.skills.length > 0;
      case 3:
        return sessionData.tools.length > 0;
      case 4:
        return sessionData.quiz_questions.every((q) => q.user_answer);
      case 5:
        return true;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1 && canProceedToNext()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep = () => {
    const stepProps = {
      sessionData,
      updateSessionData,
      onNext: nextStep
    };

    switch (currentStep) {
      case 0:
        return <StepResumeUpload {...stepProps} />;
      case 1:
        return <StepLanguages {...stepProps} />;
      case 2:
        return <StepSkills {...stepProps} />;
      case 3:
        return <StepTools {...stepProps} />;
      case 4:
        return <StepQuiz {...stepProps} />;
      case 5:
        return <StepResults {...stepProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full border border-blue-200 mb-6">
            <Brain className="w-5 h-5 text-blue-600" />
            <span className="font-medium text-blue-900">AI Career Advisor</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Discover Your Tech Career Path</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Get personalized insights into your skills and receive AI-powered career recommendations</p>
        </motion.div>

        {/* Progress Steps */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-12">
          <div className="flex items-center justify-between relative">
            {steps.map((step, index) => {
              const isCompleted = index < currentStep;
              const isCurrent = index === currentStep;
              const IconComponent = step.icon;

              return (
                <div key={index} className="flex flex-col items-center relative z-10">
                  <motion.div
                    className={`w-12 h-12 rounded-full border-2 flex items-center justify-center mb-2 transition-all duration-300 ${
                      isCompleted
                        ? "bg-blue-600 border-blue-600 text-white"
                        : isCurrent
                        ? "bg-white border-blue-600 text-blue-600 shadow-lg"
                        : "bg-white border-gray-300 text-gray-400"
                    }`}
                    whileHover={{ scale: 1.05 }}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : <IconComponent className="w-5 h-5" />}
                  </motion.div>
                  <span className={`text-sm font-medium ${isCurrent ? "text-blue-600" : "text-gray-500"}`}>{step.title}</span>
                  <span className="text-xs text-gray-400 text-center max-w-20">{step.description}</span>
                </div>
              );
            })}

            {/* Progress Line */}
            <div className="absolute top-6 left-6 right-6 h-0.5 bg-gray-200 -z-0">
              <motion.div
                className="h-full bg-blue-600"
                initial={{ width: 0 }}
                animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <motion.div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-blue-100 overflow-hidden" layout>
          <div className="p-8">
            <AnimatePresence mode="wait">
              <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          {currentStep < steps.length - 1 && (
            <div className="px-8 py-6 bg-gray-50/50 border-t border-blue-100 flex justify-between">
              <Button variant="outline" onClick={prevStep} disabled={currentStep === 0} className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Previous
              </Button>

              <Button onClick={nextStep} disabled={!canProceedToNext()} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
                Next
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}


