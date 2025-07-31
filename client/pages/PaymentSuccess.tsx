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
      
      console.log('💳 Payment success detected, redirecting back to dashboard');
      
      // Redirect back to dashboard immediately
      // The dashboard will handle setting the appropriate unlock flags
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
