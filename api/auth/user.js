// Get user endpoint for Vercel
module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader.substring(7);
    
    // For now, return a mock response
    // You'll need to implement actual token validation logic
    if (!token || token === 'invalid') {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    const mockUser = {
      id: 'user_123',
      name: 'Test User',
      email: 'test@example.com',
      createdAt: new Date().toISOString(),
      subscription: {
        status: 'active',
        plan: 'monthly'
      }
    };

    res.status(200).json({
      success: true,
      user: mockUser,
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: "Failed to get user. Please try again.",
    });
  }
};
