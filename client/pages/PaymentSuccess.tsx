import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PaymentSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    const paymentType = urlParams.get('type');

    if (sessionId) {
      // Set payment success flags in sessionStorage
      sessionStorage.setItem('perilixPaymentSuccess', 'true');
      sessionStorage.setItem('perilixPaymentSessionId', sessionId);
      sessionStorage.setItem('perilixPaymentType', paymentType || 'subscription');
      
      // For one-time payments, set unlock flags
      if (paymentType === 'onetime') {
        sessionStorage.setItem('perilixOneTimeUnlock', 'true');
        sessionStorage.setItem('perilixAnalysesUsed', '0');
        sessionStorage.setItem('perilixResultsUnlocked', 'true');
      } else {
        // For subscription payments
        const expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + 30);
        sessionStorage.setItem('perilixSubscriptionActive', 'true');
        sessionStorage.setItem('perilixSubscriptionExpires', expirationDate.toISOString());
      }

      console.log('💳 Payment success detected, redirecting back to dashboard with unlock flags');
      
      // Redirect back to dashboard immediately
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Payment Successful!</h1>
        <p className="text-gray-400">Redirecting you back to your results...</p>
      </div>
    </div>
  );
}
