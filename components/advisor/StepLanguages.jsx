import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, X, Code } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const popularLanguages = [
  "JavaScript",
  "Python",
  "Java",
  "TypeScript",
  "C++",
  "C#",
  "PHP",
  "Ruby",
  "Go",
  "Rust",
  "Swift",
  "Kotlin",
  "Scala",
  "R",
  "MATLAB",
  "SQL"
];

export default function StepLanguages({ sessionData, updateSessionData }) {
  const [customLanguage, setCustomLanguage] = useState("");

  const addLanguage = (name, proficiency = 50) => {
    const exists = sessionData.languages.find((lang) => lang.name.toLowerCase() === name.toLowerCase());
    if (!exists) {
      const newLanguages = [...sessionData.languages, { name, proficiency }];
      updateSessionData({ languages: newLanguages });
    }
    setCustomLanguage("");
  };

  const removeLanguage = (name) => {
    const newLanguages = sessionData.languages.filter((lang) => lang.name !== name);
    updateSessionData({ languages: newLanguages });
  };

  const updateProficiency = (name, proficiency) => {
    const newLanguages = sessionData.languages.map((lang) => (lang.name === name ? { ...lang, proficiency: proficiency[0] } : lang));
    updateSessionData({ languages: newLanguages });
  };

  const getProficiencyLabel = (value) => {
    if (value < 30) return "Beginner";
    if (value < 70) return "Intermediate";
    return "Advanced";
  };

  const getProficiencyColor = (value) => {
    if (value < 30) return "text-orange-600 bg-orange-100";
    if (value < 70) return "text-blue-600 bg-blue-100";
    return "text-green-600 bg-green-100";
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Programming Languages</h2>
        <p className="text-gray-600 max-w-md mx-auto">Select the programming languages you know and rate your proficiency level</p>
      </div>

      {/* Popular Languages */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Code className="w-5 h-5" />
            Popular Languages
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {popularLanguages.map((language) => {
              const isSelected = sessionData.languages.find((lang) => lang.name === language);
              return (
                <Button
                  key={language}
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => !isSelected && addLanguage(language)}
                  disabled={!!isSelected}
                  className={`h-10 text-sm ${isSelected ? "bg-blue-600 hover:bg-blue-700" : "hover:bg-blue-50 hover:border-blue-300"}`}
                >
                  {language}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Add Custom Language */}
      <Card>
        <CardContent className="p-6">
          <div className="flex gap-3">
            <Input
              placeholder="Add other languages (e.g., Dart, Haskell)"
              value={customLanguage}
              onChange={(e) => setCustomLanguage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && customLanguage.trim() && addLanguage(customLanguage.trim())}
            />
            <Button onClick={() => customLanguage.trim() && addLanguage(customLanguage.trim())} disabled={!customLanguage.trim()} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Selected Languages with Proficiency */}
      {sessionData.languages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Languages & Proficiency</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {sessionData.languages.map((language) => (
              <motion.div key={language.name} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-4 border border-blue-100 rounded-lg bg-blue-50/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-900">{language.name}</h3>
                    <Badge className={getProficiencyColor(language.proficiency)}>{getProficiencyLabel(language.proficiency)}</Badge>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeLanguage(language.name)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Proficiency: {language.proficiency}%</span>
                    <span>{getProficiencyLabel(language.proficiency)}</span>
                  </div>
                  <Slider value={[language.proficiency]} onValueChange={(value) => updateProficiency(language.name, value)} max={100} step={5} className="w-full" />
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      )}

      {sessionData.languages.length === 0 && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Code className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">Select programming languages to get started</p>
        </div>
      )}
    </motion.div>
  );
}


