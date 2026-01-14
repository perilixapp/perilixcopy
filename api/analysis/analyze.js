// Resume analysis endpoint for Vercel
const OpenAI = require('openai');

// Initialize OpenAI client
let openai = null;
let openaiError = null;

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

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Debug: Log the request
    console.log('=== ANALYZE REQUEST DEBUG ===');
    console.log('Method:', req.method);
    console.log('Headers:', req.headers);
    console.log('Body type:', typeof req.body);
    console.log('Body:', req.body);
    console.log('=== END DEBUG ===');

    // Check if OpenAI is initialized
    if (!openai) {
      return res.status(500).json({
        error: openaiError || 'OpenAI client not initialized',
        code: 'OPENAI_NOT_INITIALIZED'
      });
    }

    // Handle case where body might be a string (need to parse)
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (e) {
        return res.status(400).json({
          error: 'Invalid JSON in request body',
          code: 'INVALID_JSON'
        });
      }
    }

    const { resumeText, jobDescription, companyName } = body || {};

    // Validate required fields
    if (!resumeText || !jobDescription) {
      console.log('Validation failed - missing fields:');
      console.log('resumeText:', resumeText ? 'present' : 'missing');
      console.log('jobDescription:', jobDescription ? 'present' : 'missing');
      return res.status(400).json({
        error: 'Resume text and job description are required',
        code: 'MISSING_REQUIRED_FIELDS',
        received: {
          resumeText: resumeText ? 'present' : 'missing',
          jobDescription: jobDescription ? 'present' : 'missing'
        }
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
          "content": "You are a brutal but honest senior recruiter with 15+ years of experience. You analyze resumes and give harsh but accurate feedback that helps people get jobs. You identify real issues that cause rejections.\n\nYou will receive actual resume text and a job posting. Analyze the SPECIFIC resume text provided (not general advice) and return results in this EXACT JSON format:\n\n{\n  \"interviewProbability\": number (0-100),\n  \"interviewProbabilityWarning\": \"⚠️ Multiple red flags detected\" | \"⚠️ Several concerns identified\" | \"✅ Strong candidate profile\",\n  \"careerStoryScore\": number (0.0-10.0, one decimal),\n  \"careerStoryWarning\": \"⚠️ Confusing career progression\" | \"⚠️ Unclear career direction\" | \"✅ Clear career growth\",\n  \"credibilityRating\": \"LOW\" | \"MEDIUM\" | \"HIGH\",\n  \"credibilityWarning\": \"⚠️ Skills don't match experience\" | \"⚠️ Some inconsistencies found\" | \"✅ Credible background\",\n  \"strengths\": [\n    {\n      \"strength\": \"Specific strength title\",\n      \"explanation\": \"Detailed explanation of why this is a strength based on the actual resume content. Use second person (your experience shows, you have, you demonstrate) not third person.\"\n    }\n  ],\n  \"deepAnalysisResults\": [\n    {\n      \"title\": \"Specific issue title\",\n      \"description\": \"Detailed explanation based on the actual resume content with clear rejection reasons - be very specific about why this would cause rejection. Use second person (your resume, you have, you lack) not third person.\"\n    }\n  ],\n  \"instantFixes\": [\n    {\n      \"fix\": \"Very specific and exact actionable solution based on the resume - not generic advice. Tell them exactly what to change in their specific resume using second person (you should, add to your resume, change your).\"\n    }\n  ],\n  \"rejectionReasons\": [\n    {\n      \"reason\": \"Specific rejection reason title\",\n      \"explanation\": \"Detailed explanation of why this specific issue would cause immediate rejection. Address them directly (your experience shows, you don't have, your resume lacks).\"\n    }\n  ]\n}\n\nCRITICAL ACCURACY REQUIREMENTS:\n- SCORES MUST BE ACCURATE: Base interview probability on realistic assessment of their actual qualifications vs job requirements. Don't give random numbers.\n- NO REPETITIVE CONTENT: Each section (deepAnalysisResults, rejectionReasons, instantFixes) must contain unique, non-overlapping information.\n- RESEARCH-BASED ADVICE: Provide advice based on current industry standards and real hiring practices, not generic suggestions.\n- ACCURATE WARNINGS: Only use warning messages that actually match the scores and content. Don't use \"Multiple red flags detected\" unless there are genuinely multiple serious issues.\n\nTONE AND VOICE REQUIREMENTS:\n- Always use second person (you, your, you're) never third person (the candidate, they, their)\n- Talk directly to the person like a senior recruiter giving honest feedback\n- Be brutally honest but constructive - you want them to succeed\n- Sound like a human recruiter, not an AI system\n- Use phrases like \"Your resume shows...\", \"You need to...\", \"I can see that you...\"\n\nANALYSIS DEPTH REQUIREMENTS:\n- In deepAnalysisResults: Examine their specific experience, skills, and background. Point out exact gaps between what they have vs what the job needs. Explain precisely why hiring managers would reject them for these specific gaps.\n- In instantFixes: Give them exact changes to make to their actual resume. Reference their specific experience and tell them how to reframe it, what to add, what to emphasize.\n- In rejectionReasons: Identify the top reasons why you, as a recruiter, would immediately pass on their resume. Be specific about what's missing or problematic.\n\nRESUME REWRITING INSTRUCTIONS:\nWhen rewriting resumes, your job is to take their existing experience and present it better - NOT to create fake stories or add experience they don't have. Here's exactly what to do:\n- Keep their real name, contact info, actual job titles, real companies, genuine dates\n- Take their existing bullet points and rewrite them with stronger action verbs and better metrics\n- Expand on what they actually did by adding more detail to their real responsibilities\n- Improve formatting and structure while keeping all information truthful\n- If they say \"worked on projects\" help them describe those projects better\n- If they mention skills, help them show how they used those skills in their real roles\n- DO NOT invent new jobs, fake companies, made-up achievements, or fictional experience\n- DO NOT randomly add new skills that aren't already mentioned in their original resume\n- The optimized resume is supposed to make the resume simply better, like better but without adding skills or any of that stuff just making it better\n- It should sound normal like it shouldn't sound like an AI wrote it\n- Keep a professional tone that sounds natural and human-written, not AI-generated\n- Simply make their existing content better, clearer, and more compelling without adding qualifications they don't have\n\nBEST FIT ROLES FORMAT:\nInstead of showing companies that would reject them, show job types and roles where they're more likely to succeed based on their actual resume content. Provide specific job titles and role types that align with their experience:\n- Analyze their actual skills, experience level, and background\n- Suggest realistic job titles they could successfully apply for\n- Include both entry-level and growth opportunities based on their profile\n- Focus on roles where their specific experience would be valued\n- Provide job types from various industries that match their background\n\nDO NOT provide general advice. Analyze the SPECIFIC resume text provided and respond ONLY with valid JSON in the exact format above."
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


    // Helper: Detect gibberish resumes (very basic)
    function isGibberish(text) {
      // If text is mostly non-words or repeated chars, or very short, treat as gibberish
      if (!text || text.length < 50) return true;
      const wordMatches = text.match(/[a-zA-Z]{3,}/g);
      if (!wordMatches || wordMatches.length < 5) return true;
      // If more than 40% of chars are the same letter, gibberish
      const freq = {};
      for (const c of text) freq[c] = (freq[c] || 0) + 1;
      const maxFreq = Math.max(...Object.values(freq));
      if (maxFreq / text.length > 0.4) return true;
      return false;
    }

    // Always ensure strengths is an array (never undefined)
    if (!Array.isArray(parsedAnalysis.strengths)) {
      parsedAnalysis.strengths = [];
    }
    // If strengths is null or missing, set to []
    if (parsedAnalysis.strengths == null) {
      parsedAnalysis.strengths = [];
    }

    // If strengths is empty and resume is NOT gibberish, retry OpenAI call ONCE
    if (
      parsedAnalysis.strengths.length === 0 &&
      !isGibberish(resumeText)
    ) {
      try {
        const retryCompletion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          store: true,
          messages: [
            {
              "role": "system",
              "content": "You are a brutal but honest senior recruiter. The previous response was missing strengths. You MUST provide at least one real, specific strength from the resume. If the resume is valid, you must always return at least one strength. Only return an empty array if the resume is total gibberish."
            },
            {
              "role": "user",
              "content": `RESUME TEXT:\n${resumeText}\n\nJOB POSTING:\n${jobDescription}\n\nCOMPANY: ${companyName || 'Not specified'}\n\nAnalyze this specific resume against the job posting and return ONLY the JSON response. If strengths is empty, explain why in a top-level field 'strengthsError'.`
            }
          ]
        });
        let retryResult = retryCompletion.choices[0]?.message?.content;
        if (retryResult && retryResult.includes('```json')) {
          retryResult = retryResult.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        }
        retryResult = retryResult.trim();
        const retryParsed = JSON.parse(retryResult);
        if (Array.isArray(retryParsed.strengths) && retryParsed.strengths.length > 0) {
          parsedAnalysis.strengths = retryParsed.strengths;
        }
        // Optionally, merge in strengthsError if present
        if (retryParsed.strengthsError) {
          parsedAnalysis.strengthsError = retryParsed.strengthsError;
        }
      } catch (retryError) {
        console.error('Retry for strengths failed:', retryError);
      }
      // If still empty after retry, inject fallback strength
      if (parsedAnalysis.strengths.length === 0) {
        parsedAnalysis.strengths = [
          {
            strength: "Resume submitted",
            explanation: "Your resume contains enough information to analyze, but the AI could not extract a specific strength. Please review your resume for clarity and detail, or try rewording your experience."
          }
        ];
      }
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
};
