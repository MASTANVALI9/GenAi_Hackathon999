import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, X, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const popularTools = [
  "Git",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "Google Cloud",
  "Jenkins",
  "GitHub Actions",
  "Terraform",
  "Ansible",
  "MongoDB",
  "PostgreSQL",
  "Redis",
  "Elasticsearch",
  "Apache Kafka",
  "RabbitMQ",
  "Nginx",
  "Apache",
  "Figma",
  "Adobe XD",
  "Sketch",
  "Jira",
  "Slack",
  "Notion"
];

export default function StepTools({ sessionData, updateSessionData }) {
  const [customTool, setCustomTool] = useState("");

  const addTool = (tool) => {
    if (!sessionData.tools.includes(tool)) {
      const newTools = [...sessionData.tools, tool];
      updateSessionData({ tools: newTools });
    }
    setCustomTool("");
  };

  const removeTool = (toolToRemove) => {
    const newTools = sessionData.tools.filter((tool) => tool !== toolToRemove);
    updateSessionData({ tools: newTools });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Tools & Technologies</h2>
        <p className="text-gray-600 max-w-md mx-auto">What tools, frameworks, and technologies do you use regularly?</p>
      </div>

      {/* Popular Tools */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Wrench className="w-5 h-5" />
            Popular Tools
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {popularTools.map((tool) => {
              const isSelected = sessionData.tools.includes(tool);
              return (
                <Button
                  key={tool}
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => !isSelected && addTool(tool)}
                  disabled={isSelected}
                  className={`h-10 text-sm ${isSelected ? "bg-emerald-600 hover:bg-emerald-700" : "hover:bg-emerald-50 hover:border-emerald-300"}`}
                >
                  {tool}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Add Custom Tool */}
      <Card>
        <CardContent className="p-6">
          <div className="flex gap-3">
            <Input
              placeholder="Add other tools (e.g., Postman, VS Code, Unity)"
              value={customTool}
              onChange={(e) => setCustomTool(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && customTool.trim() && addTool(customTool.trim())}
            />
            <Button onClick={() => customTool.trim() && addTool(customTool.trim())} disabled={!customTool.trim()} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Selected Tools */}
      {sessionData.tools.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Tools</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {sessionData.tools.map((tool) => (
                <motion.div key={tool} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 px-3 py-2 text-sm font-medium flex items-center gap-2">
                    {tool}
                    <X className="w-3 h-3 cursor-pointer hover:text-emerald-600" onClick={() => removeTool(tool)} />
                  </Badge>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {sessionData.tools.length === 0 && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Wrench className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">Select tools and technologies to continue</p>
        </div>
      )}
    </motion.div>
  );
}


