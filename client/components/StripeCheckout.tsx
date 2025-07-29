import React, { useCallback, useState, useEffect } from "react";
import { loadStripe } from '@stripe/stripe-js';
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout
} from '@stripe/react-stripe-js';

// Make sure to call loadStripe outside of a component's render to avoid
// recreating the Stripe object on every render.
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

interface StripeCheckoutProps {
  userId?: string;
  email?: string;
  onClose: () => void;
  type: 'subscription' | 'onetime';
}

export default function StripeCheckout({ userId, email, onClose, type }: StripeCheckoutProps) {
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClientSecret = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const endpoint = type === 'subscription' 
        ? '/api/stripe/create-checkout-session'
        : '/api/stripe/create-onetime-payment';

      const body = type === 'subscription' 
        ? { userId, email }
        : { email };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Server error response:', errorData);
        throw new Error(`Failed to create checkout session: ${response.status} - ${errorData}`);
      }

      const { clientSecret } = await response.json();
      setClientSecret(clientSecret);
    } catch (err) {
      console.error('Error creating checkout session:', err);
      setError('Failed to initialize payment. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [userId, email, type]);

  useEffect(() => {
    fetchClientSecret();
  }, [fetchClientSecret]);

  const options = {
    clientSecret,
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] animate-fade-in">
        <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl border border-gray-700/50 animate-slide-up">
          <div className="text-center">
            <div className="relative mb-6">
              <div className="w-12 h-12 border-4 border-gray-700 rounded-full mx-auto"></div>
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-12 border-4 border-violet-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Setting up your payment</h3>
            <p className="text-gray-400 text-sm">This will only take a moment...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] animate-fade-in">
        <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl border border-gray-700/50 animate-slide-up">
          <div className="text-center">
            <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Payment Setup Failed</h3>
            <p className="text-red-400 mb-6 text-sm">{error}</p>
            <div className="flex gap-3">
              <button
                onClick={fetchClientSecret}
                className="btn-accent px-6 py-2 text-sm font-medium"
              >
                Try Again
              </button>
              <button
                onClick={onClose}
                className="btn-secondary px-6 py-2 text-sm font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] animate-fade-in">
      {/* Close button - floating in top right */}
      <button
        onClick={onClose}
        className="fixed top-4 right-4 z-[101] text-gray-400 hover:text-white transition-colors duration-200 p-3 hover:bg-gray-800/50 rounded-full backdrop-blur-sm"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Let Stripe take the full screen with its own scrolling */}
      <div className="w-full h-full overflow-auto">
        <div className="min-h-full flex items-center justify-center p-4">
          <div className="w-full max-w-2xl">
            <EmbeddedCheckoutProvider
              stripe={stripePromise}
              options={options}
            >
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </div>
        </div>
      </div>
    </div>
  );
}

// Return component for handling successful payments
interface PaymentReturnProps {
  sessionId: string;
  type: 'subscription' | 'onetime';
  onSuccess: () => void;
}

export function PaymentReturn({ sessionId, type, onSuccess }: PaymentReturnProps) {
  const [status, setStatus] = useState<string>('loading');
  const [customerEmail, setCustomerEmail] = useState<string>('');

  useEffect(() => {
    const fetchSessionStatus = async () => {
      try {
        const response = await fetch(`/api/stripe/session-status?session_id=${sessionId}`);
        const data = await response.json();
        
        setStatus(data.status);
        setCustomerEmail(data.customer_email || '');
        
        if (data.status === 'complete') {
          // Payment successful, trigger success callback
          setTimeout(() => {
            onSuccess();
          }, 2000);
        }
      } catch (error) {
        console.error('Error fetching session status:', error);
        setStatus('error');
      }
    };

    fetchSessionStatus();
  }, [sessionId, onSuccess]);

  if (status === 'loading') {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-400 mx-auto mb-4"></div>
        <p className="text-gray-300">Verifying payment...</p>
      </div>
    );
  }

  if (status === 'complete') {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Payment Successful!</h3>
        <p className="text-gray-300 mb-4">
          {type === 'subscription' 
            ? 'Your monthly unlimited subscription is now active.'
            : 'Your analysis has been unlocked.'
          }
        </p>
        {customerEmail && (
          <p className="text-sm text-gray-400">
            Confirmation sent to {customerEmail}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="text-center py-8">
      <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
      <h3 className="text-xl font-bold text-white mb-2">Payment Failed</h3>
      <p className="text-gray-300">
        There was an issue processing your payment. Please try again.
      </p>
    </div>
  );
}
