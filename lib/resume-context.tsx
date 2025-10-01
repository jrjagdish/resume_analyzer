"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export interface ResumeAnalysisData {
  overallScore: number;
  atsPercentage: number;
  matchedSkills: string[];
  improvementsNeeded: string[];
  missingSkills: Array<{
    skill: string;
    impact: string;
    description: string;
  }>;
  recommendations: Array<{
    title: string;
    description: string;
    priority: "high" | "medium" | "low";
  }>;
  industryInsights: {
    averageScore: number;
    topSkillsInDemand: string[];
    salaryImpact: string;
  };
  extractedContent?: {
    workExperience: string[];
    education: string[];
    skills: string[];
    summary: string;
  };
}

interface ResumeContextType {
  analysisData: ResumeAnalysisData | null;
  isAnalyzing: boolean;
  error: string | null;
  analyzeResume: (file: File, jobCategory: string) => Promise<void>;
  setAnalysisData: (data: ResumeAnalysisData | null) => void;
  clearAnalysisData: () => void;
}

const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [analysisData, setAnalysisData] = useState<ResumeAnalysisData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearAnalysisData = () => {
    setAnalysisData(null);
    setIsAnalyzing(false);
    setError(null);
  };

  const analyzeResume = async (file: File, jobCategory: string) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      console.log('Uploading PDF for analysis...', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        jobCategory
      });

      const formData = new FormData();
      formData.append('file', file);
      formData.append('jobCategory', jobCategory);

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `Analysis failed with status: ${res.status}`);
      }

      const data = await res.json();
      
      if (!data.analysisData) {
        throw new Error("No analysis data received");
      }

      // Validate and set analysis data
      const validatedData = validateAnalysisData(data.analysisData);
      setAnalysisData(validatedData);
      
      console.log('PDF analysis completed successfully', validatedData);

    } catch (err: any) {
      console.error("PDF Analysis Error:", err);
      setError(err.message || "Failed to analyze PDF. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const validateAnalysisData = (data: any): ResumeAnalysisData => {
    return {
      overallScore: Math.max(0, Math.min(100, data.overallScore || 0)),
      atsPercentage: Math.max(0, Math.min(100, data.atsPercentage || 0)),
      matchedSkills: Array.isArray(data.matchedSkills) ? data.matchedSkills : [],
      improvementsNeeded: Array.isArray(data.improvementsNeeded) ? data.improvementsNeeded : [],
      missingSkills: Array.isArray(data.missingSkills) ? data.missingSkills : [],
      recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
      industryInsights: {
        averageScore: Math.max(0, Math.min(100, data.industryInsights?.averageScore || 0)),
        topSkillsInDemand: Array.isArray(data.industryInsights?.topSkillsInDemand) 
          ? data.industryInsights.topSkillsInDemand 
          : [],
        salaryImpact: data.industryInsights?.salaryImpact || "Not specified"
      },
      extractedContent: data.extractedContent || {
        workExperience: [],
        education: [],
        skills: [],
        summary: ""
      }
    };
  };

  return (
    <ResumeContext.Provider
      value={{
        analysisData,
        isAnalyzing,
        error,
        analyzeResume,
        setAnalysisData,
        clearAnalysisData,
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
}

export function useResumeContext() {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error("useResumeContext must be used within a ResumeProvider");
  }
  return context;
}