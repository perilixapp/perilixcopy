// Best fit roles analysis endpoint for Vercel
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

    const { resumeText } = body || {};

    // Validate required fields
    if (!resumeText) {
      console.log('Best-fit validation failed - missing resumeText');
      return res.status(400).json({
        error: 'Resume text is required',
        code: 'MISSING_REQUIRED_FIELDS'
      });
    }

    // Use your exact prompt for best fit roles analysis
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

REQUIREMENTS:
- Analyze their ACTUAL resume content, skills, and experience
- Use second person (you, your, you're) when explaining why each role fits
- Be specific about how their background aligns with each role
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

    // Parse the JSON response - handle markdown code blocks
    let parsedBestFit;
    try {
      let jsonString = bestFitResult;

      // Remove markdown code blocks if present
      if (jsonString.includes('```json')) {
        jsonString = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      }

      // Remove any extra whitespace
      jsonString = jsonString.trim();

      console.log('Attempting to parse best fit JSON:', jsonString.substring(0, 200) + '...');
      parsedBestFit = JSON.parse(jsonString);
      console.log('Successfully parsed best fit JSON');

    } catch (parseError) {
      console.error('Failed to parse best fit JSON:', parseError);
      console.log('Raw response:', bestFitResult);

      // If parsing fails, return a fallback structure
      parsedBestFit = [{
        role: "Analysis Error",
        reason: "There was an error parsing the AI response. Please try again."
      }];
    }

    // Return the best fit roles analysis
    res.json({
      success: true,
      bestFitRoles: parsedBestFit,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Best fit roles analysis error:', error);
    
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
      code: 'BEST_FIT_ANALYSIS_FAILED',
      details: error.message || 'Unknown error'
    });
  }
};
