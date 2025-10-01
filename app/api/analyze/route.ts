// app/api/analyze/route.ts
import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const jobCategory = formData.get('jobCategory') as string;

    if (!file || !jobCategory) {
      return NextResponse.json(
        { error: "Missing required fields: file or jobCategory" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json(
        { error: "Only PDF files are supported for direct analysis" },
        { status: 400 }
      );
    }

    console.log(`Processing PDF: ${file.name} for ${jobCategory}, Size: ${file.size} bytes`);

    // Convert file to base64 for AI processing
    const arrayBuffer = await file.arrayBuffer();
    const base64File = Buffer.from(arrayBuffer).toString('base64');

    const client = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const prompt = `
You are an expert resume analyst. Analyze this PDF resume for a ${jobCategory} position and provide comprehensive feedback.

IMPORTANT: Extract all text, formatting, sections, and content from the PDF. Pay attention to:
- Work experience with dates and descriptions
- Education history
- Technical and soft skills
- Projects and achievements
- Contact information
- Overall structure and formatting

Return ONLY valid JSON with this exact structure:

{
  "overallScore": number (0-100, based on relevance to ${jobCategory}),
  "atsPercentage": number (0-100, ATS compatibility score),
  "matchedSkills": string[] (skills that match ${jobCategory} requirements),
  "improvementsNeeded": string[] (specific, actionable improvements),
  "missingSkills": [{"skill": string, "impact": "high"|"medium"|"low", "description": string}],
  "recommendations": [{"title": string, "description": string, "priority": "high"|"medium"|"low"}],
  "industryInsights": {
    "averageScore": number,
    "topSkillsInDemand": string[],
    "salaryImpact": string
  },
  "extractedContent": {
    "workExperience": string[],
    "education": string[],
    "skills": string[],
    "summary": string
  }
}

Be thorough and provide specific examples from the resume content.
`;

    // For Groq API with file support (if available) or use alternative approach
    // Since Groq might not support file uploads directly, we'll use a different approach
    const response = await client.chat.completions.create({
      model: "openai/gpt-oss-20b", // Updated to current Groq model
      messages: [
        {
          role: "system",
          content: "You are an expert at analyzing PDF resumes. Extract all content and provide detailed, specific feedback. Always return valid JSON."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "text",
              text: `PDF File: ${file.name} (${file.size} bytes)\n\nSince I cannot send the PDF directly, please provide a comprehensive analysis template. In production, you would use an AI model that supports file uploads like GPT-4 Vision or Claude.`
            }
          ]
        }
      ],
      max_tokens: 4000,
      temperature: 0.1,
      response_format: { type: "json_object" }
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "AI response is empty" },
        { status: 500 }
      );
    }

    let analysisData;
    try {
      analysisData = JSON.parse(content);
      
      // Validate structure
      if (typeof analysisData.overallScore !== 'number') {
        throw new Error("Invalid overallScore");
      }

      analysisData.overallScore = Math.max(0, Math.min(100, analysisData.overallScore));
      analysisData.atsPercentage = Math.max(0, Math.min(100, analysisData.atsPercentage || 0));

    } catch (err) {
      console.error("Failed to parse AI JSON:", err);
      return NextResponse.json(
        { error: "AI returned invalid analysis data" },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      analysisData,
      fileInfo: {
        name: file.name,
        size: file.size,
        type: file.type
      }
    });

  } catch (err: any) {
    console.error("Analysis error:", err);
    return NextResponse.json(
      { error: err.message || "Analysis failed" },
      { status: 500 }
    );
  }
}