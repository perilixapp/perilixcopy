import { RequestHandler } from "express";
import Stripe from 'stripe';
import { userStore } from '../userStore';

// Initialize Stripe with your secret key
const STRIPE_KEY = process.env.VITE_STRIPE_SECRET_KEY;
if (!STRIPE_KEY) {
  throw new Error('VITE_STRIPE_SECRET_KEY environment variable is required');
}
// console.log('🔑 Stripe key loaded:', STRIPE_KEY.substring(0, 20) + '...');
const stripe = new Stripe(STRIPE_KEY, {
  apiVersion: '2023-10-16',
});

const YOUR_DOMAIN = process.env.NODE_ENV === 'production' 
  ? 'https://your-domain.com' 
  : 'http://localhost:8081';

// Create checkout session for monthly subscription
export const createCheckoutSession: RequestHandler = async (req, res) => {
  try {
    const { userId, email } = req.body;

    if (!userId || !email) {
      return res.status(400).json({ error: 'User ID and email are required' });
    }

    // Create or retrieve Stripe customer
    let customer;
    try {
      const customers = await stripe.customers.list({
        email: email,
        limit: 1,
      });
      
      if (customers.data.length > 0) {
        customer = customers.data[0];
      } else {
        customer = await stripe.customers.create({
          email: email,
          metadata: {
            userId: userId,
          },
        });
      }
    } catch (error) {
      console.error('Error creating/retrieving customer:', error);
      return res.status(500).json({ error: 'Failed to create customer' });
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      ui_mode: 'embedded',
      customer: customer.id,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'PerilixAI Monthly Unlimited',
              description: 'Unlimited resume analyses, job-specific recommendations, and company rejection analysis',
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
      return_url: `${YOUR_DOMAIN}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      automatic_tax: { enabled: false },
      metadata: {
        userId: userId,
      },
    });

    res.json({ clientSecret: session.client_secret });
  } catch (error) {
    console.error('❌ STRIPE ERROR - Subscription session creation failed:');
    console.error('Error message:', error.message);
    console.error('Error type:', error.type);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    res.status(500).json({ error: 'Failed to create checkout session', details: error.message });
  }
};

// Get session status
export const getSessionStatus: RequestHandler = async (req, res) => {
  try {
    const { session_id } = req.query;

    if (!session_id || typeof session_id !== 'string') {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const session = await stripe.checkout.sessions.retrieve(session_id);

    res.json({
      status: session.status,
      customer_email: session.customer_details?.email,
      payment_status: session.payment_status,
    });
  } catch (error) {
    console.error('Error retrieving session:', error);
    res.status(500).json({ error: 'Failed to retrieve session' });
  }
};

async function fulfillCheckout(sessionId: string) {
  console.log('Fulfilling Checkout Session', sessionId);

  try {
    // Retrieve the Checkout Session from the API with line_items expanded
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items', 'subscription'],
    });

    // Check if fulfillment has already been performed
    const userId = (checkoutSession.metadata as any)?.userId;
    if (!userId) {
      console.error('No user ID found in session metadata');
      return;
    }

    // Check the Checkout Session's payment_status property
    if (checkoutSession.payment_status === 'paid') {
      // Update user's subscription status in userStore
      await userStore.updateUserSubscription(userId, {
        status: 'active',
        stripeCustomerId: checkoutSession.customer as string,
        stripeSubscriptionId: (checkoutSession.subscription as any)?.id || null,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        plan: 'monthly_unlimited',
        amount: 1500,
        currency: 'usd',
      });

      console.log(`Subscription activated for user ${userId}`);
    }
  } catch (error) {
    console.error('Error fulfilling checkout:', error);
  }
}

// Webhook handler for Stripe events
export const handleWebhook: RequestHandler = async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err: any) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object as Stripe.Checkout.Session;
      await fulfillCheckout(session.id);
      break;
    
    case 'invoice.payment_succeeded':
      const invoice = event.data.object as Stripe.Invoice;
      if (invoice.subscription) {
        // Handle successful subscription renewal
        const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
        const userId = (subscription.metadata as any)?.userId;

        if (userId) {
          await userStore.updateUserSubscription(userId, {
            status: 'active',
            currentPeriodStart: new Date(subscription.current_period_start * 1000),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          });
        }
      }
      break;

    case 'invoice.payment_failed':
      const failedInvoice = event.data.object as Stripe.Invoice;
      if (failedInvoice.subscription) {
        const subscription = await stripe.subscriptions.retrieve(failedInvoice.subscription as string);
        const userId = (subscription.metadata as any)?.userId;

        if (userId) {
          await userStore.updateUserSubscription(userId, {
            status: 'past_due',
          });
        }
      }
      break;

    case 'customer.subscription.deleted':
      const deletedSubscription = event.data.object as Stripe.Subscription;
      const userId = (deletedSubscription.metadata as any)?.userId;

      if (userId) {
        await userStore.updateUserSubscription(userId, {
          status: 'canceled',
        });
      }
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
};

// Create one-time payment session for $3 analysis
export const createOneTimePayment: RequestHandler = async (req, res) => {
  try {
    const { email } = req.body;

    const session = await stripe.checkout.sessions.create({
      ui_mode: 'embedded',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Resume Analysis',
              description: 'Complete resume analysis with rejection insights and improvement recommendations',
            },
            unit_amount: 300, // $3.00 in cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      return_url: `${YOUR_DOMAIN}/payment-success?session_id={CHECKOUT_SESSION_ID}&type=onetime`,
      automatic_tax: { enabled: false },
      customer_creation: 'if_required',
      customer_email: email,
    });

    res.json({ clientSecret: session.client_secret });
  } catch (error) {
    console.error('❌ STRIPE ERROR - One-time payment session creation failed:');
    console.error('Error message:', error.message);
    console.error('Error type:', error.type);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    res.status(500).json({ error: 'Failed to create payment session', details: error.message });
  }
};
