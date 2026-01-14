// Sign up endpoint for Vercel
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
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    // For now, return a mock response
    // You'll need to implement actual user creation logic
    const mockUser = {
      id: 'user_' + Date.now(),
      name,
      email,
      createdAt: new Date().toISOString()
    };

    const mockToken = 'mock_token_' + Date.now();

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: mockUser,
      token: mockToken,
    });

  } catch (error) {
    console.error('Sign up error:', error);
    res.status(500).json({
      success: false,
      message: "Failed to create account. Please try again.",
    });
  }
};
