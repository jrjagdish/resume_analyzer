// app/analyze/page.tsx
"use client";

import React, { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Target, Search, AlertCircle, CheckCircle2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { useResumeContext } from "@/lib/resume-context";
import { Input } from "@/components/ui/input";

const jobCategories = [
  { value: "frontend-developer", label: "Frontend Developer" },
  { value: "backend-developer", label: "Backend Developer" },
  { value: "fullstack-developer", label: "Full Stack Developer" },
  { value: "devops-engineer", label: "DevOps Engineer" },
  { value: "software-engineer", label: "Software Engineer" },
  { value: "data-scientist", label: "Data Scientist" },
  { value: "data-analyst", label: "Data Analyst" },
  { value: "machine-learning-engineer", label: "Machine Learning Engineer" },
  { value: "ai-engineer", label: "AI Engineer" },
  { value: "cloud-engineer", label: "Cloud Engineer" },
  { value: "cybersecurity-analyst", label: "Cybersecurity Analyst" },
  { value: "qa-engineer", label: "QA Engineer" },
  { value: "mobile-developer", label: "Mobile Developer" },
  { value: "game-developer", label: "Game Developer" },
  { value: "ui-ux-designer", label: "UI/UX Designer" },
  { value: "product-manager", label: "Product Manager" },
  { value: "project-manager", label: "Project Manager" },
  { value: "digital-marketing", label: "Digital Marketing" },
  { value: "sales-representative", label: "Sales Representative" },
  { value: "business-analyst", label: "Business Analyst" },
  { value: "hr-specialist", label: "HR Specialist" },
  { value: "content-writer", label: "Content Writer" },
  { value: "technical-writer", label: "Technical Writer" },
  { value: "system-administrator", label: "System Administrator" },
  { value: "network-engineer", label: "Network Engineer" },
  { value: "database-administrator", label: "Database Administrator" },
];

export default function AnalyzePage() {
  const router = useRouter();
  const { analyzeResume, isAnalyzing, error } = useResumeContext();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragCounter = useRef(0);

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ["application/pdf"];

  const isValidFile = (file: File) => {
    const isPDF = file.type === "application/pdf" || file.name.toLowerCase().endsWith('.pdf');
    const sizeOk = file.size <= MAX_FILE_SIZE;
    return isPDF && sizeOk;
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current += 1;
    setIsDragOver(true);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDragOver(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files || []);
    if (!files.length) return;
    const file = files[0];

    if (!isValidFile(file)) {
      alert("Please upload a valid PDF file (max 10MB).");
      return;
    }

    setSelectedFile(file);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isValidFile(file)) {
      alert("Please upload a valid PDF file (max 10MB).");
      return;
    }
    setSelectedFile(file);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || !selectedCategory) {
      alert("Please select both a PDF resume and job category.");
      return;
    }

    try {
      // Simulate upload progress
      setUploadProgress(0);
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      await analyzeResume(selectedFile, selectedCategory);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      // Navigate to results after a brief delay to show completion
      setTimeout(() => {
        router.push("/results");
      }, 500);
      
    } catch (err) {
      setUploadProgress(0);
      console.error(err);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const filteredCategories = jobCategories.filter(category => 
    category.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation variant="minimal" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4 px-4 py-2">
            Step 1 of 2
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Upload Your Resume PDF
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload your PDF resume and select your target job category for comprehensive AI-powered analysis.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* PDF Upload Card */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <Upload className="h-5 w-5" />
                Upload PDF Resume
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  isDragOver 
                    ? "border-primary bg-primary/5" 
                    : selectedFile 
                    ? "border-green-500 bg-green-50" 
                    : "border-border hover:border-primary/50"
                }`}
              >
                <input
                  ref={fileInputRef}
                  id="file-upload"
                  type="file"
                  accept=".pdf,application/pdf"
                  className="sr-only"
                  onChange={handleFileSelect}
                />

                {selectedFile ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center">
                      <FileText className="h-12 w-12 text-green-600" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-card-foreground truncate max-w-[200px]">
                          {selectedFile.name}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile();
                          }}
                          className="h-8 w-8 p-0 hover:bg-red-50"
                        >
                          <X className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(selectedFile.size)}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-green-600">
                        <CheckCircle2 className="h-4 w-4" />
                        PDF Ready for Analysis
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center">
                      <Upload className="h-12 w-12 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-card-foreground mb-2">
                        Drop your PDF resume here
                      </p>
                      <p className="text-muted-foreground mb-4">or click to browse files</p>
                      <label htmlFor="file-upload">
                        <Button variant="outline" className="cursor-pointer bg-transparent">
                          Choose PDF File
                        </Button>
                      </label>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground justify-center">
                      <AlertCircle className="h-4 w-4" />
                      Supports PDF files up to 10MB
                    </div>
                  </div>
                )}
              </div>

              {/* Upload Progress */}
              {isAnalyzing && uploadProgress > 0 && (
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Uploading...</span>
                    <span className="text-muted-foreground">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Job Category Card */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <Target className="h-5 w-5" />
                Select Job Category
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-2 block">
                  Target Role
                </label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a job category" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60 overflow-y-auto">
                    <div className="sticky top-0 z-10 bg-background px-2 py-1.5">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="search"
                          placeholder="Search categories..."
                          className="pl-8"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </div>
                    {filteredCategories.length > 0 ? (
                      filteredCategories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))
                    ) : (
                      <div className="py-4 text-center text-sm text-muted-foreground">
                        No categories found
                      </div>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-card-foreground">What we'll analyze:</p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                    Overall match score and ATS compatibility
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                    Skills alignment with target role
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                    Missing high-impact skills
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                    Specific improvement recommendations
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                    Industry insights and salary impact
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Section */}
        <div className="mt-12 text-center">
          <Button
            onClick={handleAnalyze}
            disabled={!selectedFile || !selectedCategory || isAnalyzing}
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 text-lg min-w-[200px]"
          >
            {isAnalyzing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                {uploadProgress < 100 ? "Uploading..." : "Analyzing..."}
              </div>
            ) : (
              "Analyze Resume"
            )}
          </Button>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg max-w-md mx-auto">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">Analysis Error</span>
              </div>
              <p className="text-red-600 text-sm mt-1 text-left">{error}</p>
            </div>
          )}

          {!selectedFile && (
            <p className="text-sm text-muted-foreground mt-4">
              Please upload a PDF resume to continue
            </p>
          )}

          {selectedFile && !selectedCategory && (
            <p className="text-sm text-muted-foreground mt-4">
              Please select a job category to continue
            </p>
          )}
        </div>

        {/* Features Grid */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          <Card className="border-border bg-card">
            <CardContent className="p-6 text-center">
              <FileText className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Direct PDF Analysis</h3>
              <p className="text-sm text-muted-foreground">
                Upload your PDF directly - no text extraction needed. Our AI analyzes the complete document.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="p-6 text-center">
              <Target className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Role-Specific Insights</h3>
              <p className="text-sm text-muted-foreground">
                Get tailored feedback based on your target job category and industry standards.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="p-6 text-center">
              <CheckCircle2 className="h-8 w-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Actionable Results</h3>
              <p className="text-sm text-muted-foreground">
                Receive specific recommendations to improve your resume and increase hiring chances.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Footer />
    </div>
  );
}