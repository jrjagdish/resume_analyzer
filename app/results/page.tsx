"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, TrendingUp, FileText, AlertCircle, Target, Lightbulb, BarChart3 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { useResumeContext } from "@/lib/resume-context";

export default function ResultsPage() {
  const router = useRouter();
  const { analysisData, clearAnalysisData } = useResumeContext();
  const [activeTab, setActiveTab] = useState<
    "overview" | "skills" | "recommendations" | "insights"
  >("overview");

  useEffect(() => {
    if (!analysisData) {
      router.push("/analyze");
    }
  }, [analysisData, router]);

  if (!analysisData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground text-lg">
            Loading analysis data...
          </p>
        </div>
      </div>
    );
  }

  const CircularProgress = ({ percentage }: { percentage: number }) => {
    const circumference = 2 * Math.PI * 45;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative w-32 h-32">
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-muted/20"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className="text-primary transition-all duration-1000 ease-out"
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">
              {percentage}%
            </div>
            <div className="text-xs text-muted-foreground">Score</div>
          </div>
        </div>
      </div>
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800 border-green-200";
    if (score >= 60) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleAnalyzeAnother = () => {
    clearAnalysisData();
    router.push("/analyze");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation variant="minimal" />

      {/* Header */}
      <div className="bg-muted/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Resume Analysis Results
              </h1>
              <p className="text-muted-foreground">
                Detailed analysis of your resume match
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Score Overview */}
        <div className="grid lg:grid-cols-4 gap-6 mb-8">
          <Card className="lg:col-span-1 border-border bg-card">
            <CardContent className="p-6 text-center">
              <CircularProgress percentage={analysisData.overallScore} />
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-card-foreground">
                  Overall Score
                </h3>
                <Badge className={`mt-2 ${getScoreBadgeColor(analysisData.overallScore)}`}>
                  {analysisData.overallScore >= 80
                    ? "Excellent"
                    : analysisData.overallScore >= 60
                    ? "Good"
                    : "Needs Improvement"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3 border-border bg-card">
            <CardContent className="p-6">
              <div className="grid md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {analysisData.atsPercentage}%
                  </div>
                  <p className="text-sm text-muted-foreground">
                    ATS Compatible
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent mb-1">
                    {analysisData.matchedSkills.length}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Matched Skills
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-destructive mb-1">
                    {analysisData.missingSkills.length}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Missing Skills
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary mb-1">
                    {analysisData.industryInsights.averageScore}%
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Industry Average
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs Navigation */}
        <div className="border-b border-border mb-8">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: "overview", label: "Overview", icon: BarChart3 },
              { id: "skills", label: "Skills Analysis", icon: Target },
              { id: "recommendations", label: "Recommendations", icon: Lightbulb },
              { id: "insights", label: "Industry Insights", icon: TrendingUp },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mb-8">
          {activeTab === "overview" && (
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Matched Skills
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {analysisData.matchedSkills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    Improvements Needed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {analysisData.improvementsNeeded.map((improvement, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                        <span>{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "skills" && (
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle>Missing Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysisData.missingSkills.map((skill, index) => (
                      <div key={index} className="p-3 border border-border rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium">{skill.skill}</span>
                          <Badge className={getImpactColor(skill.impact)}>
                            {skill.impact} Impact
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {skill.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle>Skills Gap Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-sm font-medium">Skills You Have</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {analysisData.matchedSkills.length} skills
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                      <span className="text-sm font-medium">Skills You Need</span>
                      <Badge variant="secondary" className="bg-red-100 text-red-800">
                        {analysisData.missingSkills.length} skills
                      </Badge>
                    </div>
                    <div className="text-center p-4 border border-border rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        Focus on acquiring the high-impact missing skills to improve your score by{" "}
                        <span className="font-medium text-foreground">
                          {Math.max(0, 100 - analysisData.overallScore)}%
                        </span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "recommendations" && (
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle>Actionable Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysisData.recommendations.map((rec, index) => (
                    <div key={index} className="p-4 border border-border rounded-lg">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-semibold text-lg">{rec.title}</h4>
                        <Badge className={getPriorityColor(rec.priority)}>
                          {rec.priority} Priority
                        </Badge>
                      </div>
                      <p className="text-muted-foreground">{rec.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "insights" && (
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle>Industry Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium">Your Score</span>
                      <Badge className={getScoreBadgeColor(analysisData.overallScore)}>
                        {analysisData.overallScore}%
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm font-medium">Industry Average</span>
                      <Badge variant="secondary">
                        {analysisData.industryInsights.averageScore}%
                      </Badge>
                    </div>
                    <div className="p-3 border border-border rounded-lg">
                      <p className="text-sm text-muted-foreground mb-2">
                        Salary Impact:
                      </p>
                      <p className="font-medium">{analysisData.industryInsights.salaryImpact}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle>Top Skills in Demand</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {analysisData.industryInsights.topSkillsInDemand.map((skill, index) => (
                      <Badge key={index} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
          <Button
            onClick={handleAnalyzeAnother}
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Analyze Another Resume
          </Button>
          <Button variant="outline" size="lg">
            Download Report
          </Button>
          <Button variant="outline" size="lg">
            Share Results
          </Button>
        </div>
      </div>

      <Footer />
    </div>
  );
}