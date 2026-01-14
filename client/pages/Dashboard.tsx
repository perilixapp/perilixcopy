import React, { useState, useRef } from "react";
// Add missing imports for components if available
// import StripeCheckout from "../components/StripeCheckout";
// import PaymentReturn from "../components/PaymentReturn";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Upload,
  FileText,
  Brain,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Building,
  Shield,
  Clock,
  Check,
  Search,
  Target,
  Star,
  X,
  Zap,
  TrendingUp,
  Lock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DashboardProps {
  isDemo?: boolean;
  onExitDemo?: () => void;
}

export default function Dashboard({ isDemo = false, onExitDemo }: DashboardProps = {}) {
  const { user, signOut, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect to auth if not logged in (after auth loading is complete)
  React.useEffect(() => {
    if (!authLoading && !user && !isDemo) {
      navigate("/auth");
    }
  }, [user, authLoading, isDemo, navigate]);


  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [rewrittenResume, setRewrittenResume] = useState<string>("");
  const [isAnalyzingRejections, setIsAnalyzingRejections] = useState(false);
  const [bestFitRoles, setBestFitRoles] = useState<any[]>([]);
  const [expandedRole, setExpandedRole] = useState<number | null>(null);
  const [showFullscreenSection, setShowFullscreenSection] = useState<string | null>(null);
  const [isYearly, setIsYearly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fix: Declare missing state for paywall logic
  const [isContentUnlocked, setIsContentUnlocked] = useState(false);
  const [hasSessionUnlock, setHasSessionUnlock] = useState(false);
  const [oneTimeAnalysesUsed, setOneTimeAnalysesUsed] = useState(0);
  // Fix: Declare missing state for Stripe checkout modal
  const [showStripeCheckout, setShowStripeCheckout] = useState(false);
  const [checkoutType, setCheckoutType] = useState<'onetime' | 'subscription'>('onetime');
  // Fix: Declare missing state for payment session
  const [paymentSessionId, setPaymentSessionId] = useState<string | null>(null);
  // Fix: Placeholder for subscriptionDaysLeft (if not already set elsewhere)
  const [subscriptionDaysLeft] = useState<number | null>(null);


  // Fix: Implement checkSubscriptionValidity
  function checkSubscriptionValidity() {
    const subscriptionActive = sessionStorage.getItem('perilixSubscriptionActive') === 'true';
    const subscriptionExpires = sessionStorage.getItem('perilixSubscriptionExpires');
    if (subscriptionActive && subscriptionExpires) {
      const expirationDate = new Date(subscriptionExpires);
      const now = new Date();
      return now < expirationDate;
    }
    return false;
  }

  // Fix: Placeholder for handlePaymentSuccess (should be implemented elsewhere)
  const handlePaymentSuccess = () => {
    setPaymentSessionId(null);
    setShowStripeCheckout(false);
  };

  // Fix: Placeholder components if not imported
  // Remove these if you have real imports above
  type StripeCheckoutProps = {
    userId?: string;
    email?: string;
    onClose?: () => void;
    type?: 'onetime' | 'subscription';
  };
  const StripeCheckout = (props: StripeCheckoutProps) => null;

  type PaymentReturnProps = {
    sessionId?: string;
    type?: 'onetime' | 'subscription';
    onSuccess?: () => void;
  };
  const PaymentReturn = (props: PaymentReturnProps) => null;


  // Check for payment success flags and unblur content immediately
  React.useEffect(() => {
    const paymentSuccess = sessionStorage.getItem('perilixPaymentSuccess');
    const paymentSessionId = sessionStorage.getItem('perilixPaymentSessionId');
    const paymentType = sessionStorage.getItem('perilixPaymentType');

    if (paymentSuccess === 'true' && paymentSessionId) {
      console.log('🎉 PAYMENT SUCCESS DETECTED! Restoring and unblurring analysis results');

      // Restore analysis results from sessionStorage if they exist
      const savedAnalysis = sessionStorage.getItem('perilixCurrentAnalysis');
      if (savedAnalysis) {
        try {
          const parsedAnalysis = JSON.parse(savedAnalysis);
          console.log('📋 Restoring saved analysis results:', parsedAnalysis);

          // Restore all the form data and analysis results
          setAnalysisResult(parsedAnalysis.analysisResult);
          setResumeText(parsedAnalysis.resumeText || "");
          setJobDescription(parsedAnalysis.jobDescription || "");
          setCompanyName(parsedAnalysis.companyName || "");
        } catch (error) {
          console.error('Failed to restore analysis results:', error);
        }
      }

      // IMMEDIATELY UNBLUR CONTENT
      setIsContentUnlocked(true);
      setHasSessionUnlock(true);

      console.log('🔓 Content unlocked! Current analysisResult exists:', !!analysisResult);
      console.log('🔓 isContentUnlocked set to:', true);

      if (paymentType === 'onetime') {
        // $3 payment: Only unlock the CURRENT analysis, not future ones
        setOneTimeAnalysesUsed(1);
        sessionStorage.setItem('perilixCurrentAnalysisUnlocked', 'true'); // Flag for current analysis only
        sessionStorage.removeItem('perilixOneTimeUnlock'); // Remove general unlock flag
        sessionStorage.removeItem('perilixAnalysesUsed'); // Remove usage tracking
        sessionStorage.removeItem('perilixResultsUnlocked'); // Remove general results flag

        // IMMEDIATELY unlock the current analysis content
        setIsContentUnlocked(true);

        toast.success("Payment successful! Current analysis unlocked.");
      } else {
        // For subscription, give unlimited access
        const expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + 30);
        sessionStorage.setItem('perilixSubscriptionActive', 'true');
        sessionStorage.setItem('perilixSubscriptionExpires', expirationDate.toISOString());

        // IMMEDIATELY unlock content for subscription users
        setIsContentUnlocked(true);

        toast.success("Monthly subscription activated! Unlimited access for 30 days.");
      }

      // Clean up payment success flags and cached analysis
      sessionStorage.removeItem('perilixPaymentSuccess');
      sessionStorage.removeItem('perilixPaymentSessionId');
      sessionStorage.removeItem('perilixPaymentType');
      sessionStorage.removeItem('perilixCurrentAnalysis'); // Remove cached analysis after restoration
    }
  }, [analysisResult]); // Add analysisResult as dependency to ensure we have current results

  // Check if current analysis should be unlocked (for $3 payments)
  React.useEffect(() => {
    if (analysisResult) {
      const subscriptionActive = sessionStorage.getItem('perilixSubscriptionActive') === 'true';
      const subscriptionExpires = sessionStorage.getItem('perilixSubscriptionExpires');
      const hasActiveSubscription = user?.usage?.isPremium;

      // Check if session subscription is still valid
      let sessionSubscriptionValid = false;
      if (subscriptionActive && subscriptionExpires) {
        const expirationDate = new Date(subscriptionExpires);
        const now = new Date();
        sessionSubscriptionValid = now < expirationDate;
      }

      if (sessionSubscriptionValid || hasActiveSubscription || isDemo) {
        // Subscription users always get unlocked content
        setIsContentUnlocked(true);
      } else {
        // Check if current analysis is unlocked (from $3 payment)
        const currentAnalysisUnlocked = sessionStorage.getItem('perilixCurrentAnalysisUnlocked') === 'true';
        setIsContentUnlocked(currentAnalysisUnlocked);
      }
    }
  }, [analysisResult, user, isDemo]);

  // Check user's subscription status and session unlock
  React.useEffect(() => {
    // Check for subscription access first (highest priority)
    const sessionSubscriptionValid = checkSubscriptionValidity();
    const hasActiveSubscription = user?.usage?.isPremium;

    if (sessionSubscriptionValid || hasActiveSubscription || isDemo) {
      setHasSessionUnlock(true);
      setIsContentUnlocked(true);
      return;
    }

    // Check for one-time payment unlock
    const oneTimeUnlock = sessionStorage.getItem('perilixOneTimeUnlock') === 'true';
    const analysesUsed = parseInt(sessionStorage.getItem('perilixAnalysesUsed') || '0');
    const resultsUnlocked = sessionStorage.getItem('perilixResultsUnlocked') === 'true';

    if (oneTimeUnlock) {
      setHasSessionUnlock(true);
      setOneTimeAnalysesUsed(analysesUsed);

      // If they paid to unlock existing results, show them
      if (resultsUnlocked && analysisResult) {
        setIsContentUnlocked(true);
        return;
      }

      // Otherwise, one-time payment allows only 1 analysis
      setIsContentUnlocked(analysesUsed < 1);
      return;
    }

    // No payment, no access
    setIsContentUnlocked(false);
  }, [user, isDemo, hasSessionUnlock, oneTimeAnalysesUsed, analysisResult]);

  // Show loading screen for 2 seconds when component mounts
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Show loading screen
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-gray-950 flex items-center justify-center z-50">
        <div className="text-center animate-fade-in">
          <div className="relative mb-8">
            <div className="w-20 h-20 border-4 border-violet-500/20 rounded-full"></div>
            <div className="absolute top-0 left-0 w-20 h-20 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Search className="w-8 h-8 text-violet-400" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-50">Welcome to PerilixAI</h2>
            <p className="text-gray-400">Setting up your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsUploading(true);

      try {
        // Create FormData to send file
        const formData = new FormData();
        formData.append('resume', file);

        // Call text extraction API
        const response = await fetch('/api/upload/extract-text', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to extract text from file');
        }

        const data = await response.json();

        // Set the extracted text and file info
        setResumeText(data.extractedText);
        setResumeFile(file);
        setIsUploading(false);
        toast.success(`Text extracted from ${data.fileName}!`);

      } catch (error) {
        console.error('File upload error:', error);
        setIsUploading(false);
        toast.error(error instanceof Error ? error.message : "Failed to extract text from file");
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setIsUploading(true);

      try {
        // Create FormData to send file
        const formData = new FormData();
        formData.append('resume', file);

        // Call text extraction API
        const response = await fetch('/api/upload/extract-text', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to extract text from file');
        }

        const data = await response.json();

        // Set the extracted text and file info
        setResumeText(data.extractedText);
        setResumeFile(file);
        setIsUploading(false);
        toast.success(`Text extracted from ${data.fileName}!`);

      } catch (error) {
        console.error('File drop error:', error);
        setIsUploading(false);
        toast.error(error instanceof Error ? error.message : "Failed to extract text from file");
      }
    }
  };

  const handleLabelClick = () => {
    fileInputRef.current?.click();
  };

  const removeFile = () => {
    setResumeFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAnalyze = async () => {
    // Check if we have either resume text OR a resume file, plus job description
    if ((!resumeText.trim() && !resumeFile) || !jobDescription.trim()) {
      toast.error("Please upload a resume file or paste resume text, and add job description");
      return;
    }

    // Validate minimum character requirements
    if (resumeText.trim() && resumeText.trim().length < 50) {
      toast.error("Resume text must be at least 50 characters long");
      return;
    }

    if (jobDescription.trim().length < 20) {
      toast.error("Job description must be at least 20 characters long");
      return;
    }

    // Clear any previous analysis unlock flags since this is a NEW analysis
    sessionStorage.removeItem('perilixCurrentAnalysisUnlocked');

    setIsAnalyzing(true);

    try {
      // Determine what resume text to use
      let finalResumeText = resumeText.trim();

      // If no text but we have a file (like PDF), create a placeholder
      if (!finalResumeText && resumeFile) {
        finalResumeText = `Resume file uploaded: ${resumeFile.name}

This is a ${resumeFile.type} file that the user uploaded. Please analyze this resume file against the job posting and provide your standard analysis. Since the text content couldn't be automatically extracted, please provide general guidance about resume optimization and job matching based on the job requirements provided.`;
      }

      // Debug: Log what we're sending
      console.log('=== DEBUGGING RESUME ANALYSIS ===');
      console.log('Resume Text Length:', finalResumeText.length);
      console.log('Resume Text Preview:', finalResumeText.substring(0, 200) + '...');
      console.log('Job Description Length:', jobDescription.trim().length);
      console.log('Company Name:', companyName || 'Not specified');
      console.log('=== END DEBUG ===');

      // Call the real API with actual user's resume text
      const response = await fetch('/api/analysis/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText: finalResumeText,
          jobDescription: jobDescription.trim(),
          companyName: companyName || undefined
        }),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        console.error('Response not OK, status:', response.status);
        try {
          const errorData = await response.json();
          console.error('API Error:', errorData);
          throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError);
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }

      const data = await response.json();
      console.log('API Response:', data);

      if (!data || !data.analysis) {
        console.error('Invalid response structure:', data);
        throw new Error('Invalid response from server');
      }

      console.log('Analysis object:', data.analysis);
      console.log('Analysis properties:', Object.keys(data.analysis));

      setAnalysisResult({
        fileName: "your resume",
        companyName: companyName || "the company",
        aiAnalysis: data.analysis
      });

      // Save analysis results to sessionStorage so they persist through payment redirect
      sessionStorage.setItem('perilixCurrentAnalysis', JSON.stringify({
        analysisResult: {
          fileName: "your resume",
          companyName: companyName || "the company",
          aiAnalysis: data.analysis
        },
        resumeText: finalResumeText,
        jobDescription: jobDescription.trim(),
        companyName: companyName || undefined,
        timestamp: new Date().toISOString()
      }));

      // Track usage only for one-time payments, not for valid subscription users
      const subscriptionActive = sessionStorage.getItem('perilixSubscriptionActive') === 'true';
      const subscriptionExpires = sessionStorage.getItem('perilixSubscriptionExpires');
      const hasActiveSubscription = user?.usage?.isPremium;

      // Check if session subscription is still valid
      let sessionSubscriptionValid = false;
      if (subscriptionActive && subscriptionExpires) {
        const expirationDate = new Date(subscriptionExpires);
        const now = new Date();
        sessionSubscriptionValid = now < expirationDate;
      }

      if (sessionSubscriptionValid || hasActiveSubscription || isDemo) {
        // Valid subscription users get unlimited access - no usage tracking
        setIsContentUnlocked(true);
        toast.success("Analysis complete!");
      } else {
        // For non-subscription users, always start with blurred content for new analyses
        // They need to pay $3 for each individual analysis
        setIsContentUnlocked(false);

        // Clear any previous one-time unlock flags since this is a new analysis
        sessionStorage.removeItem('perilixOneTimeUnlock');
        sessionStorage.removeItem('perilixAnalysesUsed');
        sessionStorage.removeItem('perilixResultsUnlocked');
        setOneTimeAnalysesUsed(0);

        // Notification removed as requested
        // toast.success("Analysis complete! Pay $3 to unlock results.");
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      toast.error(error instanceof Error ? error.message : "Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRewriteResume = async () => {
    if (!resumeText.trim() && !resumeFile) {
      toast.error("No resume content to rewrite");
      return;
    }

    setIsRewriting(true);

    try {
      // Use the same resume text logic as analysis
      let finalResumeText = resumeText.trim();

      if (!finalResumeText && resumeFile) {
        finalResumeText = `Resume file uploaded: ${resumeFile.name}

This is a ${resumeFile.type} file that the user uploaded. Please rewrite this resume to better align with the job posting requirements.`;
      }

      const response = await fetch('/api/analysis/rewrite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText: finalResumeText,
          jobDescription: jobDescription.trim(),
          companyName: companyName || undefined
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to rewrite resume');
      }

      const data = await response.json();
      setRewrittenResume(data.rewrittenResume);
      toast.success("Resume rewritten successfully!");

    } catch (error) {
      console.error('Rewrite failed:', error);
      toast.error(error instanceof Error ? error.message : "Failed to rewrite resume");
    } finally {
      setIsRewriting(false);
    }
  };

  const handleBestFitRoles = async () => {
    if (!resumeText.trim() && !resumeFile) {
      toast.error("No resume content to analyze");
      return;
    }

    setIsAnalyzingRejections(true);

    try {
      // Use the same resume text logic as analysis
      let finalResumeText = resumeText.trim();

      if (!finalResumeText && resumeFile) {
        finalResumeText = `Resume file uploaded: ${resumeFile.name}

This is a ${resumeFile.type} file that the user uploaded. Please analyze this resume to show best fit roles.`;
      }

      const response = await fetch('/api/analysis/best-fit-roles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText: finalResumeText
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze best fit roles');
      }

      const data = await response.json();

      // Parse the best fit roles JSON if it's a string
      let rolesData = data.bestFitRoles;
      if (typeof rolesData === 'string') {
        try {
          rolesData = JSON.parse(rolesData);
        } catch (e) {
          console.error('Failed to parse best fit roles:', e);
          rolesData = [];
        }
      }

      setBestFitRoles(rolesData || []);
      toast.success("Best fit roles analysis complete!");

    } catch (error) {
      console.error('Best fit roles analysis failed:', error);
      toast.error(error instanceof Error ? error.message : "Failed to analyze best fit roles");
    } finally {
      setIsAnalyzingRejections(false);
    }
  };



  const resetAnalysis = () => {
    setResumeFile(null);
    setResumeText("");
    setJobDescription("");
    setCompanyName("");
    setAnalysisResult(null);
    setRewrittenResume("");
    setBestFitRoles([]);

    // Check unlock status after reset
    const subscriptionActive = sessionStorage.getItem('perilixSubscriptionActive') === 'true';
    const subscriptionExpires = sessionStorage.getItem('perilixSubscriptionExpires');
    const hasActiveSubscription = user?.usage?.isPremium;

    // Check if session subscription is still valid
    let sessionSubscriptionValid = false;
    if (subscriptionActive && subscriptionExpires) {
      const expirationDate = new Date(subscriptionExpires);
      const now = new Date();
      sessionSubscriptionValid = now < expirationDate;
    }

    if (sessionSubscriptionValid || hasActiveSubscription || isDemo) {
      // Valid subscription users and demo users keep unlimited access
      setIsContentUnlocked(true);
    } else {
      // Check one-time payment status
      const oneTimeUnlock = sessionStorage.getItem('perilixOneTimeUnlock') === 'true';
      const analysesUsed = parseInt(sessionStorage.getItem('perilixAnalysesUsed') || '0');

      if (oneTimeUnlock && analysesUsed < 1) {
        // They have a one-time unlock and haven't used it yet
        setIsContentUnlocked(true);
      } else {
        // Either no payment or they've used their one-time analysis
        setIsContentUnlocked(false);
      }
    }
  };

  // Fullscreen Features Section
  if (showFullscreenSection === "features") {
    return (
      <div className="fixed inset-0 bg-gray-950 text-gray-50 z-50 overflow-hidden animate-fade-in">
        <div className="absolute inset-0 gradient-bg" style={{ pointerEvents: 'none' }} />

        <nav className="relative z-50 linear-nav">
          <div className="linear-container">
            <div className="flex justify-between items-center h-14">
              <div className="flex items-center space-x-3">
                <div className="w-7 h-7 bg-violet-500 rounded-md flex items-center justify-center">
                  <Search className="w-4 h-4 text-black" />
                </div>
                <span className="font-semibold text-lg text-gray-50">
                  PerilixAI
                </span>
              </div>
              <div className="flex items-center space-x-6">
                <button
                  onClick={() => setShowFullscreenSection(null)}
                  className="text-gray-400 hover:text-gray-200 transition-colors duration-200 text-sm font-medium"
                >
                  ← Back to {isDemo ? 'Demo' : 'Dashboard'}
                </button>
              </div>
            </div>
          </div>
        </nav>

        <div className="h-full overflow-hidden pt-14">
          <section className="relative z-40 py-16 bg-gradient-to-r from-violet-500/5 to-blue-500/5 border-y border-gray-800 h-full flex items-center">
            <div className="linear-container">
              <div className="text-center mb-16">
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-50 mb-4">
                  The Resume Analysis That Actually Gets You Hired
                </h2>
                <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                  Stop wondering why you're getting rejected. Get the insights that land interviews.
                </p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="card-interactive p-6 text-center group hover:scale-105 transition-all duration-300">
                  <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-violet-400 transition-colors duration-300">
                    <Brain className="w-6 h-6 text-black group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-50 mb-3">
                    Smart ATS Analysis
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Test your resume against real ATS systems used by top companies.
                    See exactly what gets filtered out and fix it before applying.
                  </p>
                </div>

                <div className="card-interactive p-6 text-center group hover:scale-105 transition-all duration-300">
                  <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-violet-400 transition-colors duration-300">
                    <Target className="w-6 h-6 text-black group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-50 mb-3">
                    Job-Specific Rejection Analysis
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Upload any job posting and discover exactly why you're getting rejected.
                    Get tailored fixes for each specific role you apply to.
                  </p>
                </div>

                <div className="card-interactive p-6 text-center group hover:scale-105 transition-all duration-300">
                  <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-violet-400 transition-colors duration-300">
                    <Clock className="w-6 h-6 text-black group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-50 mb-3">
                    Recruiter's Perspective Analysis
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    See your resume through a hiring manager's eyes.
                    Get insights from 1000+ recruitment patterns to land more interviews.
                  </p>
                </div>
              </div>

              {/* Section Separator */}
              <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent mt-16"></div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // Pricing section removed - users are already signed in


  // Fullscreen Testimonials Section
  if (showFullscreenSection === "testimonials") {
    return (
      <div className="fixed inset-0 bg-gray-950 text-gray-50 z-50 overflow-hidden animate-fade-in">
        <div className="absolute inset-0 gradient-bg" style={{ pointerEvents: 'none' }} />

        <nav className="relative z-50 linear-nav">
          <div className="linear-container">
            <div className="flex justify-between items-center h-14">
              <div className="flex items-center space-x-3">
                <div className="w-7 h-7 bg-violet-500 rounded-md flex items-center justify-center">
                  <Search className="w-4 h-4 text-black" />
                </div>
                <span className="font-semibold text-lg text-gray-50">
                  PerilixAI
                </span>
              </div>
              <div className="flex items-center space-x-6">
                <button
                  onClick={() => setShowFullscreenSection(null)}
                  className="text-gray-400 hover:text-gray-200 transition-colors duration-200 text-sm font-medium"
                >
                  ← Back to {isDemo ? 'Demo' : 'Dashboard'}
                </button>
              </div>
            </div>
          </div>
        </nav>

        <div className="h-full overflow-hidden pt-14">
          <section className="relative z-40 py-16 border-y border-gray-800 h-full flex items-center">
            <div className="linear-container">
              <div className="text-center mb-16">
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-50 mb-4">
                  Success Stories That Prove It Works
                </h2>
                <p className="text-lg text-gray-400">
                  Real people, real results, real job offers
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="card-linear p-6 hover-glow">
                  <div className="flex items-center mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                    "Finally, a tool that explains WHY something is wrong, not just what's wrong. The context-aware analysis is impressive."
                  </p>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-violet-500 rounded-full flex items-center justify-center mr-3">
                      <span className="text-black font-semibold text-sm">A</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-50 text-sm">Alex R.</p>
                      <p className="text-gray-400 text-xs">UX Designer</p>
                    </div>
                  </div>
                </div>

                <div className="card-linear p-6 hover-glow">
                  <div className="flex items-center mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                    "The AI caught inconsistencies in my experience that I completely missed. Way smarter than basic resume checkers."
                  </p>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-violet-500 rounded-full flex items-center justify-center mr-3">
                      <span className="text-black font-semibold text-sm">M</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-50 text-sm">Maria S.</p>
                      <p className="text-gray-400 text-xs">Product Manager</p>
                    </div>
                  </div>
                </div>

                <div className="card-linear p-6 hover-glow">
                  <div className="flex items-center mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                    "Other tools just told me to add more keywords. This AI actually understood my career story and pointed out real issues I never noticed."
                  </p>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-violet-500 rounded-full flex items-center justify-center mr-3">
                      <span className="text-black font-semibold text-sm">J</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-50 text-sm">Jake M.</p>
                      <p className="text-gray-400 text-xs">Software Engineer</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section Separator */}
              <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent mt-16"></div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 relative overflow-hidden">
      <div className="absolute inset-0 gradient-bg"></div>
      
      <nav className="sticky top-0 z-50 linear-nav">
        <div className="linear-container">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center space-x-3">
              <div className="w-7 h-7 bg-violet-500 rounded-md flex items-center justify-center">
                <Search className="w-4 h-4 text-black" />
              </div>
              <span className="font-semibold text-lg text-gray-50">
                PerilixAI
              </span>
            </div>
            <div className="flex items-center space-x-6">
              <div className="hidden md:flex items-center space-x-6">
                <button
                  onClick={() => setShowFullscreenSection("features")}
                  className="text-gray-400 hover:text-gray-200 transition-colors duration-200 text-sm font-medium"
                >
                  Features
                </button>

                <button
                  onClick={() => setShowFullscreenSection("testimonials")}
                  className="text-gray-400 hover:text-gray-200 transition-colors duration-200 text-sm font-medium"
                >
                  Reviews
                </button>
              </div>
              <div className="flex items-center text-sm text-gray-400">
                <div className="w-8 h-8 bg-violet-500 rounded-full flex items-center justify-center mr-3">
                  <span className="text-black font-semibold text-xs">
                    {isDemo ? 'D' : (user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U')}
                  </span>
                </div>
                <span className="hidden sm:block">
                  {isDemo ? 'Demo Mode' : (user?.displayName || user?.email)}
                </span>
              </div>
              <button
                onClick={async () => {
                  try {
                    if (isDemo && onExitDemo) {
                      onExitDemo();
                    } else {
                      await signOut();
                    }
                  } catch (error) {
                    console.error('Sign out error:', error);
                  }
                }}
                className="text-gray-400 hover:text-gray-200 transition-colors duration-200 text-sm font-medium"
              >
                {isDemo ? "Exit Demo" : "Sign Out"}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-40 linear-container py-8">
        {!analysisResult ? (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-50 mb-6">
                Find Out Why You'd Get
                <span className="block text-violet-gradient mt-2">
                  Rejected
                </span>
              </h1>

              <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
                Upload your resume and the job posting to see exactly why you're not getting interviews
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                <div className="flex items-center text-sm text-gray-500">
                  <Brain className="w-4 h-4 text-violet-400 mr-2" />
                  <span>AI-Powered Analysis</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="w-4 h-4 text-violet-400 mr-2" />
                  <span>Results in 30 Seconds</span>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="card-linear p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-violet-500 to-purple-600 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-gray-50">
                        Step 1: Resume Text
                      </h3>
                      <div className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium">
                        Required
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">
                      Paste your resume text below
                    </p>
                  </div>
                  {resumeFile && (
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>



                <div className="mt-6 relative">
                  <Textarea
                    placeholder="Paste your resume text here...

Example:
John Smith
Software Engineer

EXPERIENCE:
Senior Developer at TechCorp (2020-2023)
- Built React applications with 50,000+ users
- Reduced load times by 40% through optimization
- Led team of 3 junior developers

SKILLS:
React, Node.js, TypeScript, Python, AWS

EDUCATION:
Bachelor's in Computer Science (2018)"
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    className="input-linear min-h-[300px] resize-none text-sm leading-relaxed font-mono"
                  />
                  <div className="absolute bottom-2 right-2 text-xs text-gray-400 bg-gray-800/80 px-2 py-1 rounded">
                    {resumeText.length}/50 min
                    {resumeText.length < 50 && (
                      <span className="text-red-400 ml-1">({50 - resumeText.length} more needed)</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="card-linear p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                    <Building className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-gray-50">Step 2: Company Name</h3>
                      <div className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs font-medium">
                        Optional
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">
                      Get company-specific rejection insights (optional but recommended)
                    </p>
                  </div>
                  {companyName && (
                    <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>

                <Input
                  placeholder="e.g., Google, Microsoft, Meta..."
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="input-linear h-12"
                />
              </div>

              <div className="card-linear p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-gray-50">Step 3: Job Description</h3>
                      <div className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium">
                        Required
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">
                      Paste the complete job posting to get precise rejection analysis
                    </p>
                  </div>
                  {jobDescription.length > 100 && (
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>

                <div className="relative">
                  <Textarea
                    placeholder="Paste the complete job description here..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="input-linear min-h-[200px] resize-none text-sm leading-relaxed"
                  />
                  <div className="absolute bottom-2 right-2 text-xs text-gray-400 bg-gray-800/80 px-2 py-1 rounded">
                    {jobDescription.length}/20 min
                    {jobDescription.length < 20 && (
                      <span className="text-red-400 ml-1">({20 - jobDescription.length} more needed)</span>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-between items-center mt-2">
                  <div className="flex items-center gap-2">
                    {jobDescription.length > 100 ? (
                      <div className="flex items-center text-green-400 text-xs">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Good length for analysis
                      </div>
                    ) : jobDescription.length > 0 ? (
                      <div className="flex items-center text-yellow-400 text-xs">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Add more details for better results
                      </div>
                    ) : null}
                  </div>
                  <p className="text-gray-500 text-xs">{jobDescription.length} characters</p>
                </div>
              </div>

              <div className="text-center">
                <div className="card-linear p-8 max-w-2xl mx-auto">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-3xl font-bold text-gray-50 mb-3 leading-tight">
                        Why would you get 
                        <span className="block text-red-gradient">Rejected?</span>
                      </h3>
                      <p className="text-gray-400">
                        Find out in 30 seconds
                      </p>
                    </div>

                    <Button
                      onClick={handleAnalyze}
                      disabled={
                        (!resumeText.trim() && !resumeFile) ||
                        !jobDescription.trim() ||
                        isAnalyzing ||
                        (user && user.usage && !user.usage.canAnalyze)
                      }
                      className={`px-12 py-4 text-xl font-bold transition-all duration-300 ${
                        (!resumeText.trim() && !resumeFile) || !jobDescription.trim() || (user && user.usage && !user.usage.canAnalyze)
                          ? "btn-secondary opacity-50 cursor-not-allowed"
                          : isAnalyzing
                            ? "btn-secondary"
                            : "btn-accent hover-lift shadow-2xl shadow-violet-500/25"
                      }`}
                    >
                      {isAnalyzing ? (
                        <>
                          <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin mr-3" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Zap className="w-6 h-6 mr-3" />
                          Analyze My Resume
                        </>
                      )}
                    </Button>


                    {((!resumeText.trim() && !resumeFile) || !jobDescription.trim()) && (
                      <div className="text-yellow-400 text-sm">
                        {(!resumeText.trim() && !resumeFile) && !jobDescription.trim()
                          ? "Upload resume file or paste text, then add job description"
                          : (!resumeText.trim() && !resumeFile)
                            ? "Upload resume file or paste resume text above"
                            : "Add job description"
                        }
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Compact Header */}
            <div className="text-center mb-4">
              <div className="flex items-center justify-center mb-2">
                <CheckCircle className="w-8 h-8 text-green-400 mr-3" />
                <h1 className="text-2xl font-bold text-gray-50">Analysis Complete!</h1>
              </div>
              <div className="inline-block p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <p className="text-blue-300 text-xs">
                  {user?.usage?.isPremium ? (
                    <span className="font-semibold text-green-300">Monthly Unlimited: Unlimited analyses</span>
                  ) : subscriptionDaysLeft !== null ? (
                    <span className="font-semibold text-green-300">
                      Monthly Unlimited
                    </span>
                  ) : (
                    <span className="font-semibold">Analysis Complete</span>
                  )}
                </p>
              </div>
            </div>

            {analysisResult.aiAnalysis && (
              <div className="space-y-6">
                {/* Two Column Layout for Better Space Usage */}
                <div className="grid lg:grid-cols-2 gap-6">

                  {/* Left Column - Scores */}
                  <div className="space-y-3">

                    {/* Interview Probability */}
                    <div className="bg-gray-800 rounded-lg p-3 border-l-4 border-red-500">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-50 font-semibold text-sm">Interview Probability</h3>
                        <div className="text-xl font-bold text-red-400">{analysisResult.aiAnalysis.interviewProbability}%</div>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1.5">
                        <div className="bg-red-400 h-1.5 rounded-full" style={{ width: `${analysisResult.aiAnalysis.interviewProbability}%` }}></div>
                      </div>
                      {analysisResult.aiAnalysis.interviewProbabilityWarning && (
                        <p className="text-red-300 text-xs mt-1">{analysisResult.aiAnalysis.interviewProbabilityWarning}</p>
                      )}
                    </div>

                    {/* Career Story Score */}
                    <div className="bg-gray-800 rounded-lg p-3 border-l-4 border-yellow-500">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-50 font-semibold text-sm">Career Story Score</h3>
                        <div className="text-xl font-bold text-yellow-400">{analysisResult.aiAnalysis.careerStoryScore}/10</div>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1.5">
                        <div className="bg-yellow-400 h-1.5 rounded-full" style={{ width: `${(analysisResult.aiAnalysis.careerStoryScore / 10) * 100}%` }}></div>
                      </div>
                      {analysisResult.aiAnalysis.careerStoryWarning && (
                        <p className="text-yellow-300 text-xs mt-1">{analysisResult.aiAnalysis.careerStoryWarning}</p>
                      )}
                    </div>

                    {/* Credibility Rating */}
                    <div className="bg-gray-800 rounded-lg p-3 border-l-4 border-orange-500">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-50 font-semibold text-sm">Credibility Rating</h3>
                        <div className="text-xl font-bold text-orange-400">{analysisResult.aiAnalysis.credibilityRating}</div>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1.5">
                        <div className="bg-orange-400 h-1.5 rounded-full" style={{
                          width: analysisResult.aiAnalysis.credibilityRating === 'HIGH' ? '80%' :
                                 analysisResult.aiAnalysis.credibilityRating === 'MEDIUM' ? '50%' : '25%'
                        }}></div>
                      </div>
                      {analysisResult.aiAnalysis.credibilityWarning && (
                        <p className="text-orange-300 text-xs mt-1">{analysisResult.aiAnalysis.credibilityWarning}</p>
                      )}
                    </div>
                    {/* Overall Score - Show above Interview Probability */}
                    <div className="bg-gray-800 rounded-lg p-4 mb-4 border-l-4 border-green-500">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-green-400 flex items-center">
                          <Star className="w-5 h-5 mr-2 text-green-400" /> Overall Score
                        </h3>
                        {/* Calculate a simple overall score out of 100 */}
                        <span className="text-2xl font-bold text-green-300">
                          {(() => {
                            // Weighted: 60% interviewProbability, 30% careerStoryScore, 10% credibility
                            const ip = Number(analysisResult.aiAnalysis.interviewProbability) || 0;
                            const cs = Number(analysisResult.aiAnalysis.careerStoryScore) || 0;
                            const cr = analysisResult.aiAnalysis.credibilityRating === 'HIGH' ? 100 : analysisResult.aiAnalysis.credibilityRating === 'MEDIUM' ? 60 : 30;
                            const score = Math.round((ip * 0.6) + (cs * 10 * 0.3) + (cr * 0.1));
                            return score;
                          })()}/100
                        </span>
                      </div>
                      <div>
                        {/* Badge summary */}
                        {(() => {
                          const ip = Number(analysisResult.aiAnalysis.interviewProbability) || 0;
                          if (ip >= 80) return <span className="inline-block px-3 py-1 bg-green-700/30 text-green-300 rounded-full text-xs font-semibold">Excellent fit</span>;
                          if (ip >= 60) return <span className="inline-block px-3 py-1 bg-yellow-700/30 text-yellow-300 rounded-full text-xs font-semibold">Good fit</span>;
                          if (ip >= 40) return <span className="inline-block px-3 py-1 bg-orange-700/30 text-orange-300 rounded-full text-xs font-semibold">Moderate fit</span>;
                          return <span className="inline-block px-3 py-1 bg-red-700/30 text-red-300 rounded-full text-xs font-semibold">Low fit</span>;
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Analysis Details */}
                  <div className="space-y-4">



                    {/* Rejection Reasons - Compact */}
                    {analysisResult.aiAnalysis.rejectionReasons && analysisResult.aiAnalysis.rejectionReasons.length > 0 && (
                      <div className="bg-gray-800 rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-gray-50 mb-3">❌ Why You Would Be Rejected</h3>
                        <div className="space-y-2">
                          {analysisResult.aiAnalysis.rejectionReasons.slice(0, 3).map((rejection, index) => (
                            <div key={index} className="border-l-2 border-red-500 pl-3">
                              <h4 className="text-red-300 font-medium text-xs mb-1">{rejection.reason}</h4>
                              <p className="text-gray-400 text-xs leading-relaxed">{rejection.explanation}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Instant Fixes - Compact */}
                    {analysisResult.aiAnalysis.instantFixes && analysisResult.aiAnalysis.instantFixes.length > 0 && (
                      <div className="bg-gray-800 rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-gray-50 mb-3">✅ Quick Fixes</h3>
                        <div className="space-y-2">
                          {analysisResult.aiAnalysis.instantFixes.slice(0, 4).map((fix, index) => (
                            <div key={index} className="flex items-start">
                              <Check className="w-3 h-3 text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                              <p className="text-gray-300 text-xs leading-relaxed">{fix.fix}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Detailed Feedback */}
                {analysisResult.aiAnalysis.detailedFeedback && (
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Strengths */}
                    {analysisResult.aiAnalysis.detailedFeedback.strengths && analysisResult.aiAnalysis.detailedFeedback.strengths.length > 0 && (
                      <div className="bg-gray-800 rounded-lg p-6">
                        <h3 className="text-lg font-bold text-green-400 mb-4">Strengths</h3>
                        <ul className="space-y-2">
                          {analysisResult.aiAnalysis.detailedFeedback.strengths.map((strength, index) => (
                            <li key={index} className="text-gray-300 text-sm flex items-start">
                              <Check className="w-4 h-4 text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                              {strength}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Weaknesses */}
                    {analysisResult.aiAnalysis.detailedFeedback.weaknesses && analysisResult.aiAnalysis.detailedFeedback.weaknesses.length > 0 && (
                      <div className="bg-gray-800 rounded-lg p-6">
                        <h3 className="text-lg font-bold text-red-400 mb-4">Areas for Improvement</h3>
                        <ul className="space-y-2">
                          {analysisResult.aiAnalysis.detailedFeedback.weaknesses.map((weakness, index) => (
                            <li key={index} className="text-gray-300 text-sm flex items-start">
                              <AlertCircle className="w-4 h-4 text-red-400 mr-2 mt-0.5 flex-shrink-0" />
                              {weakness}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Rewritten Resume Section - Resume-Style Layout */}
            {rewrittenResume && (
              <div className="bg-gray-900 rounded-2xl p-8 border border-gray-700 shadow-2xl">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center mr-4">
                    <Sparkles className="w-6 h-6 text-violet-300" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-100">✨ Your Optimized Resume</h3>
                    <p className="text-gray-400 text-sm">Tailored for this specific job</p>
                  </div>
                  <div className="ml-auto flex gap-3">
                    <Button
                      onClick={() => navigator.clipboard.writeText(rewrittenResume)}
                      className="bg-gray-700 hover:bg-gray-600 text-gray-100 px-4 py-2 rounded-lg flex items-center"
                    >
                      <span className="mr-2">📋</span>
                      Copy Resume
                    </Button>
                  </div>
                </div>
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 shadow-inner max-h-96 overflow-y-auto">
                  <div className="resume-content text-gray-100 leading-relaxed">
                    <pre className="whitespace-pre-wrap font-sans text-xs leading-5">
                      {rewrittenResume}
                    </pre>
                  </div>
                </div>
                <div className="mt-6 bg-gray-900 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-violet-300 mr-2" />
                    <p className="text-gray-100 font-medium">Resume optimized for better job matching!</p>
                  </div>
                  <p className="text-gray-400 text-sm mt-1">
                    This version is tailored to highlight the skills and experience most relevant to the job posting.
                  </p>
                </div>
              </div>
            )}


            {/* Best Fit Roles Section */}
            {bestFitRoles && bestFitRoles.length > 0 && (
              <div className="bg-gray-900 rounded-2xl p-8 border border-gray-700 shadow-2xl mt-8">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center mr-4">
                    <CheckCircle className="w-6 h-6 text-violet-300" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-100">✅ Best Fit Roles for You</h3>
                    <p className="text-gray-400 text-sm">Job types where you're more likely to succeed based on your background</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {bestFitRoles.map((item, index) => {
                    const isExpanded = expandedRole === index;
                    return (
                      <div key={index} className="bg-gray-800 rounded-lg border border-gray-700">
                        <div className="flex items-center justify-between p-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center mr-3">
                              <CheckCircle className="w-4 h-4 text-violet-300" />
                            </div>
                            <span className="text-gray-100 font-medium text-lg">{item.role}</span>
                          </div>
                          <Button
                            onClick={() => setExpandedRole(isExpanded ? null : index)}
                            className="bg-gray-700 hover:bg-gray-600 text-gray-100 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                          >
                            {isExpanded ? 'Hide' : 'Why?'}
                          </Button>
                        </div>
                        {isExpanded && (
                          <div className="px-4 pb-4 border-t border-gray-700 pt-4">
                            <div className="bg-gray-900 rounded-lg p-4">
                              <p className="text-gray-100 leading-relaxed">{item.reason}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-gray-800/30 rounded-xl p-8 border border-gray-600">
              <h3 className="text-xl font-bold text-gray-50 mb-6 text-center">Next Steps</h3>
              <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
                <Button
                  onClick={handleRewriteResume}
                  disabled={isRewriting || (!resumeText.trim() && !resumeFile)}
                  className="btn-accent px-8 py-3 text-base font-semibold shadow-lg hover:shadow-violet-500/20 transition-all duration-200 flex items-center"
                >
                  {isRewriting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Get Optimized Resume
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleBestFitRoles}
                  disabled={isAnalyzingRejections || (!resumeText.trim() && !resumeFile)}
                  className="btn-secondary px-8 py-3 text-base font-semibold shadow-lg hover:shadow-white/30 hover:bg-white hover:text-black transition-all duration-200 flex items-center"
                >
                  {isAnalyzingRejections ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-5 h-5 mr-2" />
                      Show Best Fit Roles
                    </>
                  )}
                </Button>
                <Button
                  onClick={resetAnalysis}
                  className="btn-secondary px-8 py-3 text-base font-semibold border border-gray-700 text-black hover:bg-white hover:text-black transition-all duration-200 flex items-center"
                >
                  <FileText className="w-5 h-5 mr-2" />
                  Analyze Another Resume
                </Button>
              </div>
              <p className="text-gray-400 text-sm text-center mt-4">
                💡 Tip: Use the optimized resume to significantly boost your interview chances!
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Stripe Checkout Modal */}
      {showStripeCheckout && (
        <StripeCheckout
          userId={user?.uid}
          email={user?.email}
          onClose={() => setShowStripeCheckout(false)}
          type={checkoutType}
        />
      )}

      {/* Payment Return Handler */}
      {paymentSessionId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-xl p-8 max-w-md w-full mx-4">
            <PaymentReturn
              sessionId={paymentSessionId}
              type={checkoutType}
              onSuccess={handlePaymentSuccess}
            />
          </div>
        </div>
      )}
    </div>
  );
}
