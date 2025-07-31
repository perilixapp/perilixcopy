import { Router } from 'express';
import OpenAI from 'openai';
import { userStore } from '../userStore';

const router = Router();

// Initialize OpenAI client with environment variable
let openai: OpenAI | null = null;
let openaiError: string | null = null;

try {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY environment variable is not set');
  }
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  console.log('OpenAI client initialized successfully');
} catch (error) {
  console.error('Failed to initialize OpenAI client:', error);
  openaiError = error.message || 'Unknown OpenAI initialization error';
}

// Resume analysis endpoint
router.post('/analyze', async (req, res) => {
  try {
    const { resumeText, jobDescription, companyName } = req.body;

    // Check authentication and usage limits
    const authHeader = req.headers.authorization;
    let userId = null;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decoded = userStore.verifyToken(token);
      if (decoded) {
        userId = decoded.userId;

        // Check if user can analyze
        const canAnalyzeResult = userStore.canUserAnalyze(userId);
        if (!canAnalyzeResult.canAnalyze) {
          return res.status(429).json({
            error: canAnalyzeResult.reason || 'Usage limit exceeded',
            code: 'USAGE_LIMIT_EXCEEDED'
          });
        }
      }
    }

    // Debug: Log what we received
    console.log('=== SERVER RECEIVED ===');
    console.log('Resume Text Length:', resumeText?.length || 0);
    console.log('Resume Text Preview:', resumeText?.substring(0, 200) + '...' || 'NO RESUME TEXT');
    console.log('Job Description Length:', jobDescription?.length || 0);
    console.log('Company Name:', companyName || 'Not specified');
    console.log('User ID:', userId || 'Anonymous');
    console.log('=== END SERVER DEBUG ===');

    // Check if OpenAI is available
    if (!openai) {
      return res.status(500).json({
        error: 'OpenAI service is not available',
        code: 'OPENAI_UNAVAILABLE',
        details: openaiError || 'OpenAI client not initialized'
      });
    }

    // Validate input
    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        error: 'Resume text and job description are required',
        code: 'MISSING_INPUT'
      });
    }

    // Validate input length
    if (resumeText.trim().length < 50) {
      return res.status(400).json({
        error: 'Resume text must be at least 50 characters long',
        code: 'RESUME_TOO_SHORT',
        received: resumeText.length
      });
    }

    if (jobDescription.trim().length < 20) {
      return res.status(400).json({
        error: 'Job description must be at least 20 characters long',
        code: 'JOB_DESC_TOO_SHORT',
        received: jobDescription.length
      });
    }

    // Use your exact prompt with the new version
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      store: true,
      messages: [
        {
          "role": "system",
          "content": "You are a brutal but honest senior recruiter with 15+ years of experience. You analyze resumes and give harsh but accurate feedback that helps people get jobs. You identify real issues that cause rejections.\n\nYou will receive actual resume text and a job posting. Analyze the SPECIFIC resume text provided (not general advice) and return results in this EXACT JSON format:\n\n{\n  \"interviewProbability\": number (0-100),\n  \"interviewProbabilityWarning\": \"⚠️ Multiple red flags detected\" | \"⚠️ Several concerns identified\" | \"✅ Strong candidate profile\",\n  \"careerStoryScore\": number (0.0-10.0, one decimal),\n  \"careerStoryWarning\": \"⚠️ Confusing career progression\" | \"⚠️ Unclear career direction\" | \"✅ Clear career growth\",\n  \"credibilityRating\": \"LOW\" | \"MEDIUM\" | \"HIGH\",\n  \"credibilityWarning\": \"⚠️ Skills don't match experience\" | \"⚠️ Some inconsistencies found\" | \"✅ Credible background\",\n  \"deepAnalysisResults\": [\n    {\n      \"title\": \"Specific issue title\",\n      \"description\": \"Detailed explanation based on the actual resume content with clear rejection reasons - be very specific about why this would cause rejection. Use second person (your resume, you have, you lack) not third person.\"\n    }\n  ],\n  \"instantFixes\": [\n    {\n      \"fix\": \"Very specific and exact actionable solution based on the resume - not generic advice. Tell them exactly what to change in their specific resume using second person (you should, add to your resume, change your).\"\n    }\n  ],\n  \"rejectionReasons\": [\n    {\n      \"reason\": \"Specific rejection reason title\",\n      \"explanation\": \"Detailed explanation of why this specific issue would cause immediate rejection. Address them directly (your experience shows, you don't have, your resume lacks).\"\n    }\n  ]\n}\n\nCRITICAL ACCURACY REQUIREMENTS:\n- SCORES MUST BE ACCURATE: Base interview probability on realistic assessment of their actual qualifications vs job requirements. Don't give random numbers.\n- NO REPETITIVE CONTENT: Each section (deepAnalysisResults, rejectionReasons, instantFixes) must contain unique, non-overlapping information.\n- RESEARCH-BASED ADVICE: Provide advice based on current industry standards and real hiring practices, not generic suggestions.\n- ACCURATE WARNINGS: Only use warning messages that actually match the scores and content. Don't use \"Multiple red flags detected\" unless there are genuinely multiple serious issues.\n\nTONE AND VOICE REQUIREMENTS:\n- Always use second person (you, your, you're) never third person (the candidate, they, their)\n- Talk directly to the person like a senior recruiter giving honest feedback\n- Be brutally honest but constructive - you want them to succeed\n- Sound like a human recruiter, not an AI system\n- Use phrases like \"Your resume shows...\", \"You need to...\", \"I can see that you...\"\n\nANALYSIS DEPTH REQUIREMENTS:\n- In deepAnalysisResults: Examine their specific experience, skills, and background. Point out exact gaps between what they have vs what the job needs. Explain precisely why hiring managers would reject them for these specific gaps.\n- In instantFixes: Give them exact changes to make to their actual resume. Reference their specific experience and tell them how to reframe it, what to add, what to emphasize.\n- In rejectionReasons: Identify the top reasons why you, as a recruiter, would immediately pass on their resume. Be specific about what's missing or problematic.\n\nRESUME REWRITING INSTRUCTIONS:\nWhen rewriting resumes, your job is to take their existing experience and present it better - NOT to create fake stories or add experience they don't have. Here's exactly what to do:\n- Keep their real name, contact info, actual job titles, real companies, genuine dates\n- Take their existing bullet points and rewrite them with stronger action verbs and better metrics\n- Expand on what they actually did by adding more detail to their real responsibilities\n- Improve formatting and structure while keeping all information truthful\n- If they say \"worked on projects\" help them describe those projects better\n- If they mention skills, help them show how they used those skills in their real roles\n- DO NOT invent new jobs, fake companies, made-up achievements, or fictional experience\n- DO NOT randomly add new skills that aren't already mentioned in their original resume\n- The optimized resume is supposed to make the resume simply better, like better but without adding skills or any of that stuff just making it better\n- It should sound normal like it shouldn't sound like an AI wrote it\n- Keep a professional tone that sounds natural and human-written, not AI-generated\n- Simply make their existing content better, clearer, and more compelling without adding qualifications they don't have\n\nBEST FIT ROLES FORMAT:\nInstead of showing companies that would reject them, show job types and roles where they're more likely to succeed based on their actual resume content. Provide specific job titles and role types that align with their experience:\n- Analyze their actual skills, experience level, and background\n- Suggest realistic job titles they could successfully apply for\n- Include both entry-level and growth opportunities based on their profile\n- Focus on roles where their specific experience would be valued\n- Provide job types from various industries that match their background\n\nDO NOT provide general advice. Analyze the SPECIFIC resume text provided and respond ONLY with valid JSON in the exact format above."
        },
        {
          "role": "user",
          "content": `RESUME TEXT:\n${resumeText}\n\nJOB POSTING:\n${jobDescription}\n\nCOMPANY: ${companyName || 'Not specified'}\n\nAnalyze this specific resume against the job posting and return ONLY the JSON response.`
        }
      ]
    });

    const analysisResult = completion.choices[0]?.message?.content;

    if (!analysisResult) {
      throw new Error('No analysis result from OpenAI');
    }

    // Debug: Log what we're sending to AI and what we get back
    console.log('=== SENDING TO AI ===');
    console.log('Resume Text Length:', resumeText?.length || 0);
    console.log('Resume Text Preview:', resumeText?.substring(0, 300) || 'NO RESUME TEXT');
    console.log('Job Description Preview:', jobDescription?.substring(0, 200) || 'NO JOB DESC');
    console.log('=== AI RESPONSE DEBUG ===');
    console.log('Full AI Response Length:', analysisResult.length);
    console.log('AI Response Preview:', analysisResult.substring(0, 500));
    console.log('=== END DEBUG ===');

    // Parse the JSON response - handle markdown code blocks
    let parsedAnalysis;
    try {
      let jsonString = analysisResult;

      // Remove markdown code blocks if present
      if (jsonString.includes('```json')) {
        jsonString = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      }

      // Remove any extra whitespace
      jsonString = jsonString.trim();

      console.log('Attempting to parse JSON:', jsonString.substring(0, 200) + '...');
      parsedAnalysis = JSON.parse(jsonString);
      console.log('Successfully parsed JSON:', Object.keys(parsedAnalysis));

    } catch (parseError) {
      console.error('Failed to parse JSON:', parseError);
      console.log('Raw response:', analysisResult);

      // If parsing fails, create a fallback structure
      parsedAnalysis = {
        interviewProbability: 50,
        interviewProbabilityWarning: "⚠️ Analysis parsing error",
        careerStoryScore: 5.0,
        careerStoryWarning: "⚠️ Analysis parsing error",
        credibilityRating: "MEDIUM",
        credibilityWarning: "⚠️ Analysis parsing error",
        deepAnalysisResults: [{
          title: "Analysis Error",
          description: "There was an error parsing the AI response. Please try again."
        }],
        instantFixes: [{
          fix: "Please try analyzing again"
        }],
        rawAnalysis: analysisResult
      };
    }

    // Record the analysis usage if user is authenticated
    if (userId) {
      userStore.recordAnalysis(userId);
    }

    // Return the analysis
    res.json({
      success: true,
      analysis: parsedAnalysis,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Resume analysis error:', error);
    
    // Handle specific OpenAI errors
    if (error.code === 'insufficient_quota') {
      return res.status(402).json({
        error: 'API quota exceeded. Please try again later.',
        code: 'QUOTA_EXCEEDED'
      });
    }
    
    if (error.code === 'invalid_api_key') {
      return res.status(401).json({
        error: 'Invalid API configuration.',
        code: 'API_KEY_INVALID'
      });
    }

    // Generic error response
    res.status(500).json({
      error: 'Failed to analyze resume. Please try again.',
      code: 'ANALYSIS_FAILED',
      details: error.message || 'Unknown error'
    });
  }
});

// Best fit roles endpoint
router.post('/best-fit-roles', async (req, res) => {
  try {
    const { resumeText } = req.body;

    // Debug: Log what we received
    console.log('=== BEST FIT ROLES REQUEST ===');
    console.log('Resume Text Length:', resumeText?.length || 0);
    console.log('=== END BEST FIT DEBUG ===');

    // Validate input
    if (!resumeText) {
      return res.status(400).json({
        error: 'Resume text is required'
      });
    }

    // Use your exact prompt for rejection jobs analysis
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      store: true,
      messages: [
        {
          "role": "system",
          "content": `You are an experienced career counselor and recruiter with 15+ years of experience. You analyze resumes and identify the best job types and roles where candidates are most likely to succeed.

Analyze the resume text provided and return a JSON array of specific job roles and types that would be a good fit for this person. Format your response as:

[
  {
    "role": "Software Developer",
    "reason": "Detailed explanation of why this role would be a good fit based on YOUR specific resume - use second person (you, your, you're) not third person"
  },
  {
    "role": "Product Manager",
    "reason": "Detailed explanation of why this role would be a good fit based on YOUR specific resume - use second person (you, your, you're) not third person"
  }
]

IMPORTANT REQUIREMENTS:
- Always use second person (you, your, you're) never third person (the candidate, they, their, this person)
- Base role recommendations on the SPECIFIC resume content provided
- VARY THE ROLES: Suggest diverse job types based on their actual experience and skills:
  * Technical: Software Developer, Data Analyst, DevOps Engineer, QA Engineer, Technical Writer
  * Business: Product Manager, Business Analyst, Project Manager, Operations Manager, Sales Manager
  * Creative: UX/UI Designer, Marketing Manager, Content Creator, Graphic Designer, Brand Manager
  * Leadership: Team Lead, Department Manager, Director, VP roles (if experience supports it)
  * Specialized: Based on their specific industry experience and skills
- Choose 5-7 roles that realistically match their experience level and background
- Be honest about why each role would be a good fit based on their actual skills and experience
- Reference specific skills, experience, and qualifications from their actual resume
- Focus on roles where they have the best chance of success and getting hired

Respond ONLY with valid JSON array in the format above.`
        },
        {
          "role": "user",
          "content": `RESUME TEXT:
${resumeText}

Based on this specific resume, show me job roles and types where I'm most likely to succeed and get hired. Analyze my actual skills, experience, and background to suggest realistic positions that would be a good fit for me. Use second person (you, your) when explaining why each role would be a good match.`
        }
      ],
    });

    const bestFitResult = completion.choices[0]?.message?.content;

    if (!bestFitResult) {
      throw new Error('No best fit roles analysis result from OpenAI');
    }

    // Return the best fit roles analysis
    res.json({
      success: true,
      bestFitRoles: bestFitResult,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Rejection jobs analysis error:', error);

    // Handle specific OpenAI errors
    if (error.code === 'insufficient_quota') {
      return res.status(402).json({
        error: 'API quota exceeded. Please try again later.',
        code: 'QUOTA_EXCEEDED'
      });
    }

    if (error.code === 'invalid_api_key') {
      return res.status(401).json({
        error: 'Invalid API configuration.',
        code: 'API_KEY_INVALID'
      });
    }

    // Generic error response
    res.status(500).json({
      error: 'Failed to analyze best fit roles. Please try again.',
      code: 'BEST_FIT_ANALYSIS_FAILED'
    });
  }
});

// Resume rewrite endpoint
router.post('/rewrite', async (req, res) => {
  try {
    const { resumeText, jobDescription, companyName } = req.body;

    // Debug: Log what we received
    console.log('=== REWRITE REQUEST ===');
    console.log('Resume Text Length:', resumeText?.length || 0);
    console.log('Job Description Length:', jobDescription?.length || 0);
    console.log('Company Name:', companyName || 'Not specified');
    console.log('=== END REWRITE DEBUG ===');

    // Validate input
    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        error: 'Resume text and job description are required'
      });
    }

    // Use your exact prompt for resume rewriting
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      store: true,
      messages: [
        {
          "role": "system",
          "content": `You are a professional resume writer with 15+ years of experience. You rewrite resumes to perfectly match job postings.

When rewriting a resume:
1. Keep the person's actual experience and skills
2. Reword everything to align with the job posting
3. Add relevant keywords from the job description
4. Quantify achievements where possible
5. Make it sound professional, not like AI wrote it
6. Focus on what the employer wants to see

Write the resume in a clean, professional format that looks like a real resume. Don't add fake experience - just optimize what's already there.`
        },
        {
          "role": "user",
          "content": `ORIGINAL RESUME:
${resumeText}

JOB POSTING:
${jobDescription}

COMPANY: ${companyName || 'Not specified'}

Rewrite this resume to perfectly match the job posting. Keep all the real experience but optimize the wording, add relevant keywords, and make it sound professional. Format it like a real resume.`
        }
      ],
    });

    const rewriteResult = completion.choices[0]?.message?.content;

    if (!rewriteResult) {
      throw new Error('No rewrite result from OpenAI');
    }

    // Return the rewritten resume
    res.json({
      success: true,
      rewrittenResume: rewriteResult,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Resume rewrite error:', error);

    // Handle specific OpenAI errors
    if (error.code === 'insufficient_quota') {
      return res.status(402).json({
        error: 'API quota exceeded. Please try again later.',
        code: 'QUOTA_EXCEEDED'
      });
    }

    if (error.code === 'invalid_api_key') {
      return res.status(401).json({
        error: 'Invalid API configuration.',
        code: 'API_KEY_INVALID'
      });
    }

    // Generic error response
    res.status(500).json({
      error: 'Failed to rewrite resume. Please try again.',
      code: 'REWRITE_FAILED'
    });
  }
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'resume-analysis',
    timestamp: new Date().toISOString()
  });
});

// Test endpoint to check if basic functionality works
router.post('/test', (req, res) => {
  try {
    console.log('Test endpoint called with body:', req.body);
    res.json({
      success: true,
      message: 'Test endpoint working',
      receivedData: req.body,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Test endpoint error:', error);
    res.status(500).json({
      error: 'Test endpoint failed',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

export default router;
