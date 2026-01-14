// Resume rewrite endpoint for Vercel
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

    const { resumeText, jobDescription, companyName } = body || {};

    // Validate required fields
    if (!resumeText || !jobDescription) {
      console.log('Rewrite validation failed - missing fields:');
      console.log('resumeText:', resumeText ? 'present' : 'missing');
      console.log('jobDescription:', jobDescription ? 'present' : 'missing');
      return res.status(400).json({
        error: 'Resume text and job description are required',
        code: 'MISSING_REQUIRED_FIELDS'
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
      code: 'REWRITE_FAILED',
      details: error.message || 'Unknown error'
    });
  }
};
