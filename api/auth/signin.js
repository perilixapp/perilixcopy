// Sign in endpoint for Vercel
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
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // For now, return a mock response
    // You'll need to implement actual user validation logic
    const mockUser = {
      id: 'user_123',
      name: 'Test User',
      email,
      createdAt: new Date().toISOString()
    };

    const mockToken = 'mock_token_' + Date.now();

    res.status(200).json({
      success: true,
      message: "Signed in successfully",
      user: mockUser,
      token: mockToken,
    });

  } catch (error) {
    console.error('Sign in error:', error);
    res.status(500).json({
      success: false,
      message: "Failed to sign in. Please try again.",
    });
  }
};
