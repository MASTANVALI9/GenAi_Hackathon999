import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const popularSkills = [
  "AI/ML",
  "Data Science",
  "Web Development",
  "Mobile Development",
  "Cloud Computing",
  "DevOps",
  "Database Design",
  "API Development",
  "Frontend Development",
  "Backend Development",
  "Full-Stack Development",
  "Data Structures & Algorithms",
  "System Design",
  "Cybersecurity",
  "Blockchain",
  "Game Development",
  "UI/UX Design",
  "Testing/QA"
];

export default function StepSkills({ sessionData, updateSessionData }) {
  const [customSkill, setCustomSkill] = useState("");

  const addSkill = (skill) => {
    if (!sessionData.skills.includes(skill)) {
      const newSkills = [...sessionData.skills, skill];
      updateSessionData({ skills: newSkills });
    }
    setCustomSkill("");
  };

  const removeSkill = (skillToRemove) => {
    const newSkills = sessionData.skills.filter((skill) => skill !== skillToRemove);
    updateSessionData({ skills: newSkills });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Technical Skills</h2>
        <p className="text-gray-600 max-w-md mx-auto">What technical skills and domains do you have experience in?</p>
      </div>

      {/* Popular Skills */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Zap className="w-5 h-5" />
            Popular Skills
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {popularSkills.map((skill) => {
              const isSelected = sessionData.skills.includes(skill);
              return (
                <Button
                  key={skill}
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => !isSelected && addSkill(skill)}
                  disabled={isSelected}
                  className={`h-10 text-sm ${isSelected ? "bg-purple-600 hover:bg-purple-700" : "hover:bg-purple-50 hover:border-purple-300"}`}
                >
                  {skill}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Add Custom Skill */}
      <Card>
        <CardContent className="p-6">
          <div className="flex gap-3">
            <Input
              placeholder="Add other skills (e.g., Computer Vision, NLP)"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && customSkill.trim() && addSkill(customSkill.trim())}
            />
            <Button onClick={() => customSkill.trim() && addSkill(customSkill.trim())} disabled={!customSkill.trim()} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Selected Skills */}
      {sessionData.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {sessionData.skills.map((skill) => (
                <motion.div key={skill} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
                  <Badge className="bg-purple-100 text-purple-800 border-purple-200 px-3 py-2 text-sm font-medium flex items-center gap-2">
                    {skill}
                    <X className="w-3 h-3 cursor-pointer hover:text-purple-600" onClick={() => removeSkill(skill)} />
                  </Badge>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {sessionData.skills.length === 0 && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">Select technical skills to continue</p>
        </div>
      )}
    </motion.div>
  );
}


