import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Upload, FileText, CheckCircle, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
// Use real upload + parsing service
import { UploadFile } from "@/integrations/Core";

export default function StepResumeUpload({ sessionData, updateSessionData, onNext }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileUpload = async (file) => {
    if (!file) return;
    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];
    if (!validTypes.includes(file.type)) {
      alert("Please upload a PDF or Word document");
      return;
    }

    setUploading(true);
    try {
      const { file_url, resume_text, keywords } = await UploadFile({ file });
      updateSessionData({ 
        resume_url: file_url, 
        resume_filename: file.name,
        resume_text: resume_text || "",
        resume_keywords: Array.isArray(keywords) ? keywords : []
      });
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Upload failed. Please try again.");
    }
    setUploading(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFileUpload(files[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const skipResume = () => {
    updateSessionData({ resume_url: "", resume_filename: "" });
    onNext();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Upload Your Resume</h2>
        <p className="text-gray-600 max-w-md mx-auto">Upload your resume for better analysis, or skip this step to enter your skills manually</p>
      </div>

      {!sessionData.resume_url ? (
        <Card className="border-dashed border-2 border-blue-200 bg-blue-50/30">
          <CardContent className="p-8">
            <div
              className={`text-center space-y-6 transition-all duration-200 ${dragOver ? "scale-105" : ""}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <Upload className="w-8 h-8 text-blue-600" />
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Drop your resume here</h3>
                <p className="text-gray-500 text-sm mb-4">Supports PDF, DOC, DOCX files</p>

                <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" onChange={(e) => handleFileUpload(e.target.files[0])} className="hidden" />

                <Button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="bg-blue-600 hover:bg-blue-700">
                  {uploading ? "Uploading..." : "Choose File"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-green-900">Resume Uploaded</h3>
                <p className="text-green-700 text-sm">{sessionData.resume_filename}</p>
              </div>
              <Button variant="outline" onClick={() => updateSessionData({ resume_url: "", resume_filename: "" })} className="text-green-700 border-green-300">
                <FileText className="w-4 h-4 mr-2" />
                Replace
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="text-center">
        <Button variant="ghost" onClick={skipResume} className="text-gray-500 hover:text-gray-700">
          <SkipForward className="w-4 h-4 mr-2" />
          Skip - I'll enter my skills manually
        </Button>
      </div>
    </motion.div>
  );
}


