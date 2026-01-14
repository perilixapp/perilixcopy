// Stripe checkout session endpoint for Vercel
const Stripe = require('stripe');

// Initialize Stripe
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || process.env.VITE_STRIPE_SECRET_KEY;
let stripe = null;

if (STRIPE_KEY) {
  stripe = new Stripe(STRIPE_KEY, {
    apiVersion: '2023-10-16',
  });
}

const YOUR_DOMAIN = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : process.env.NODE_ENV === 'production'
    ? 'https://your-vercel-app.vercel.app'
    : 'http://localhost:8080';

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
    if (!stripe) {
      return res.status(500).json({
        error: 'Stripe not configured',
        code: 'STRIPE_NOT_CONFIGURED'
      });
    }

    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'User ID is required',
        code: 'MISSING_USER_ID'
      });
    }

    const session = await stripe.checkout.sessions.create({
      ui_mode: 'embedded',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Monthly Unlimited Resume Analysis',
              description: 'Unlimited resume analysis and optimization for one month',
            },
            unit_amount: 1500, // $15.00 in cents
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      return_url: `${YOUR_DOMAIN}/payment-success?session_id={CHECKOUT_SESSION_ID}&type=subscription`,
      automatic_tax: { enabled: false },
      metadata: {
        userId: userId,
      },
    });

    res.json({
      clientSecret: session.client_secret,
      sessionId: session.id,
    });

  } catch (error) {
    console.error('Stripe checkout error:', error);
    res.status(500).json({
      error: 'Failed to create checkout session',
      code: 'CHECKOUT_FAILED',
      details: error.message
    });
  }
};
