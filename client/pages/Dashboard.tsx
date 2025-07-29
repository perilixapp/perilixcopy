import React, { useState, useRef } from "react";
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
import StripeCheckout, { PaymentReturn } from "../components/StripeCheckout";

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
  const [isContentUnlocked, setIsContentUnlocked] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showStripeCheckout, setShowStripeCheckout] = useState(false);
  const [checkoutType, setCheckoutType] = useState<'subscription' | 'onetime'>('subscription');
  const [paymentSessionId, setPaymentSessionId] = useState<string | null>(null);
  const [hasSessionUnlock, setHasSessionUnlock] = useState(false);
  const [oneTimeAnalysesUsed, setOneTimeAnalysesUsed] = useState(0);
  const [subscriptionDaysLeft, setSubscriptionDaysLeft] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper function to check subscription validity
  const checkSubscriptionValidity = () => {
    const subscriptionActive = sessionStorage.getItem('perilixSubscriptionActive') === 'true';
    const subscriptionExpires = sessionStorage.getItem('perilixSubscriptionExpires');

    if (subscriptionActive && subscriptionExpires) {
      const expirationDate = new Date(subscriptionExpires);
      const now = new Date();
      const isValid = now < expirationDate;

      if (isValid) {
        const daysLeft = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        setSubscriptionDaysLeft(daysLeft);
        return true;
      } else {
        // Clean up expired subscription
        sessionStorage.removeItem('perilixSubscriptionActive');
        sessionStorage.removeItem('perilixSubscriptionExpires');
        setSubscriptionDaysLeft(null);
        return false;
      }
    }

    setSubscriptionDaysLeft(null);
    return false;
  };

  // Payment handlers
  const handleUnlockContent = async () => {
    console.log('handleUnlockContent clicked - opening Stripe checkout');

    // Save current analysis results to sessionStorage before payment
    if (analysisResult) {
      sessionStorage.setItem('perilixPendingAnalysis', JSON.stringify({
        analysisResult,
        rewrittenResume,
        bestFitRoles,
        resumeText,
        resumeFile: resumeFile ? { name: resumeFile.name, size: resumeFile.size } : null,
        jobDescription,
        companyName
      }));
    }

    // For $3 one-time payment
    setCheckoutType('onetime');
    setShowStripeCheckout(true);
  };

  const handleSubscription = async () => {
    console.log('handleSubscription clicked - opening Stripe checkout', { user, isDemo });
    // For $15 monthly subscription
    if (!user && !isDemo) {
      // Redirect to signup for monthly subscription
      console.log('Redirecting to auth');
      navigate("/auth");
      return;
    }

    // Save current analysis results to sessionStorage before payment
    if (analysisResult) {
      sessionStorage.setItem('perilixPendingAnalysis', JSON.stringify({
        analysisResult,
        rewrittenResume,
        bestFitRoles,
        resumeText,
        resumeFile: resumeFile ? { name: resumeFile.name, size: resumeFile.size } : null,
        jobDescription,
        companyName
      }));
    }

    console.log('Opening subscription checkout');
    setCheckoutType('subscription');
    setShowStripeCheckout(true);
  };

  const handlePaymentSuccess = () => {
    console.log('🎉 PAYMENT SUCCESS! Setting content unlocked to true');
    console.log('Current analysisResult:', !!analysisResult);
    console.log('Current checkoutType:', checkoutType);

    setShowStripeCheckout(false);
    setPaymentSessionId(null);
    setIsContentUnlocked(true);

    // Clean up saved analysis data
    sessionStorage.removeItem('perilixPendingAnalysis');

    // For one-time payments, set session unlock for ONE analysis only
    if (checkoutType === 'onetime') {
      setHasSessionUnlock(true);

      // If there's already an analysis result, they're paying to unlock it
      if (analysisResult) {
        // Set a special flag to show they paid to unlock existing results
        sessionStorage.setItem('perilixOneTimeUnlock', 'true');
        sessionStorage.setItem('perilixAnalysesUsed', '0'); // They haven't "used" it yet, just unlocked it
        sessionStorage.setItem('perilixResultsUnlocked', 'true'); // Flag to show current results
        setOneTimeAnalysesUsed(0);
        toast.success("Payment successful! Analysis results unlocked.");
        console.log('✅ One-time payment: Results should be unblurred now!');
      } else {
        // No existing analysis, give them a fresh analysis
        setOneTimeAnalysesUsed(0);
        sessionStorage.setItem('perilixOneTimeUnlock', 'true');
        sessionStorage.setItem('perilixAnalysesUsed', '0');
        toast.success("Payment successful! One resume analysis unlocked.");
      }
    } else {
      // For subscription payments, give unlimited access for the current month
      setHasSessionUnlock(true);

      // Set subscription with expiration date (30 days from now)
      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() + 30);

      sessionStorage.setItem('perilixSubscriptionActive', 'true');
      sessionStorage.setItem('perilixSubscriptionExpires', expirationDate.toISOString());

      // Clear any one-time payment limitations
      sessionStorage.removeItem('perilixOneTimeUnlock');
      sessionStorage.removeItem('perilixAnalysesUsed');
      sessionStorage.removeItem('perilixResultsUnlocked');
      setOneTimeAnalysesUsed(0);

      toast.success("Monthly subscription activated! Unlimited access for 30 days.");
      // Note: The webhook will update the user's subscription status in the background
    }
  };

  // Check for payment success flags and unblur content immediately
  React.useEffect(() => {
    const paymentSuccess = sessionStorage.getItem('perilixPaymentSuccess');
    const paymentSessionId = sessionStorage.getItem('perilixPaymentSessionId');
    const paymentType = sessionStorage.getItem('perilixPaymentType');

    if (paymentSuccess === 'true' && paymentSessionId) {
      console.log('🎉 PAYMENT SUCCESS DETECTED! Unblurring content immediately');

      // Restore analysis results from sessionStorage
      const savedAnalysis = sessionStorage.getItem('perilixPendingAnalysis');
      if (savedAnalysis) {
        try {
          const parsed = JSON.parse(savedAnalysis);
          setAnalysisResult(parsed.analysisResult);
          setRewrittenResume(parsed.rewrittenResume || '');
          setBestFitRoles(parsed.bestFitRoles || []);
          setResumeText(parsed.resumeText || '');
          setJobDescription(parsed.jobDescription || '');
          setCompanyName(parsed.companyName || '');
          console.log('✅ Analysis results restored after payment');
        } catch (error) {
          console.error('Error restoring analysis results:', error);
        }
      }

      // IMMEDIATELY UNBLUR CONTENT
      setIsContentUnlocked(true);
      setHasSessionUnlock(true);

      console.log('🔓 Content unlocked! analysisResult exists:', !!analysisResult);
      console.log('🔓 isContentUnlocked set to:', true);

      if (paymentType === 'onetime') {
        setOneTimeAnalysesUsed(0);
        toast.success("Payment successful! Analysis results unlocked.");
      } else {
        toast.success("Monthly subscription activated! Unlimited access for 30 days.");
      }

      // Clean up payment success flags (but keep analysis results!)
      sessionStorage.removeItem('perilixPaymentSuccess');
      sessionStorage.removeItem('perilixPaymentSessionId');
      sessionStorage.removeItem('perilixPaymentType');
      // DON'T remove perilixPendingAnalysis yet - keep it as backup
    }
  }, []);

  // Check user's subscription status and session unlock
  React.useEffect(() => {
    // Check for subscription access first (highest priority)
    const sessionSubscriptionValid = checkSubscriptionValidity();
    const hasActiveSubscription = user?.isPremium ||
      (user?.subscription && user?.subscription.status === 'active');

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

      // Track usage only for one-time payments, not for valid subscription users
      const subscriptionActive = sessionStorage.getItem('perilixSubscriptionActive') === 'true';
      const subscriptionExpires = sessionStorage.getItem('perilixSubscriptionExpires');
      const hasActiveSubscription = user?.isPremium ||
        (user?.subscription && user?.subscription.status === 'active');

      // Check if session subscription is still valid
      let sessionSubscriptionValid = false;
      if (subscriptionActive && subscriptionExpires) {
        const expirationDate = new Date(subscriptionExpires);
        const now = new Date();
        sessionSubscriptionValid = now < expirationDate;
      }

      if (sessionSubscriptionValid || hasActiveSubscription || isDemo) {
        // Valid subscription users get unlimited access - no usage tracking
        toast.success("Analysis complete!");
      } else {
        // Track usage for one-time payments only
        const oneTimeUnlock = sessionStorage.getItem('perilixOneTimeUnlock') === 'true';
        if (oneTimeUnlock) {
          // Clear the "results unlocked" flag since they're running a new analysis
          sessionStorage.removeItem('perilixResultsUnlocked');

          // Only increment if they haven't already used their analysis
          if (oneTimeAnalysesUsed === 0) {
            const newUsageCount = 1;
            setOneTimeAnalysesUsed(newUsageCount);
            sessionStorage.setItem('perilixAnalysesUsed', newUsageCount.toString());
            setIsContentUnlocked(false); // Lock for future analyses
            toast.success("Analysis complete! Your one-time analysis has been used.");
          } else {
            toast.success("Analysis complete!");
          }
        } else {
          toast.success("Analysis complete!");
        }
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
    const hasActiveSubscription = user?.isPremium ||
      (user?.subscription && user?.subscription.status === 'active');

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

      if (oneTimeUnlock) {
        // For one-time payments, check if they've used their analysis
        setIsContentUnlocked(analysesUsed < 1);
      } else {
        // No payment, no access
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
                    "Finally got past the ATS! Landed my dream job at Microsoft after 6 months of rejections. This tool showed me exactly what was wrong."
                  </p>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-violet-500 rounded-full flex items-center justify-center mr-3">
                      <span className="text-black font-semibold text-sm">SM</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-50 text-sm">Sarah Mitchell</p>
                      <p className="text-gray-400 text-xs">Software Engineer at Microsoft</p>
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
                    "Went from 2% response rate to 40% in one week. The keyword optimization was a game-changer. Got 3 offers!"
                  </p>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-violet-500 rounded-full flex items-center justify-center mr-3">
                      <span className="text-black font-semibold text-sm">MJ</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-50 text-sm">Marcus Johnson</p>
                      <p className="text-gray-400 text-xs">Product Manager at Google</p>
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
                    "This is what I needed! Showed me why I was getting auto-rejected. Fixed my resume and got hired within 2 weeks."
                  </p>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-violet-500 rounded-full flex items-center justify-center mr-3">
                      <span className="text-black font-semibold text-sm">AR</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-50 text-sm">Alex Rodriguez</p>
                      <p className="text-gray-400 text-xs">UX Designer at Meta</p>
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
                Find Out Why You're Getting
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



                <div className="mt-6">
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

                <Textarea
                  placeholder="Paste the complete job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="input-linear min-h-[200px] resize-none text-sm leading-relaxed"
                />
                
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
                        Why Are You Getting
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

                    <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
                      <span>30 Seconds</span>
                    </div>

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
                  {user?.isPremium || (user?.subscription?.status === 'active') ? (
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
              <div className={`space-y-6 ${!isContentUnlocked ? 'content-blur' : ''}`}>
                {/* Two Column Layout for Better Space Usage */}
                <div className="grid lg:grid-cols-2 gap-6">

                  {/* Left Column - Scores */}
                  <div className="space-y-3">

                    {/* Interview Probability */}
                    <div className="bg-gray-800 rounded-lg p-3 border-l-4 border-red-500">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-50 font-semibold text-sm">Interview Probability</h3>
                        <div className={`text-xl font-bold text-red-400 ${!isContentUnlocked ? 'blur-content' : ''}`}>{analysisResult.aiAnalysis.interviewProbability}%</div>
                      </div>
                      <div className={`w-full bg-gray-700 rounded-full h-1.5 ${!isContentUnlocked ? 'blur-content' : ''}`}>
                        <div className="bg-red-400 h-1.5 rounded-full" style={{ width: `${analysisResult.aiAnalysis.interviewProbability}%` }}></div>
                      </div>
                      {analysisResult.aiAnalysis.interviewProbabilityWarning && (
                        <p className={`text-red-300 text-xs mt-1 ${!isContentUnlocked ? 'blur-content' : ''}`}>{analysisResult.aiAnalysis.interviewProbabilityWarning}</p>
                      )}
                    </div>

                    {/* Career Story Score */}
                    <div className="bg-gray-800 rounded-lg p-3 border-l-4 border-yellow-500">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-50 font-semibold text-sm">Career Story Score</h3>
                        <div className={`text-xl font-bold text-yellow-400 ${!isContentUnlocked ? 'blur-content' : ''}`}>{analysisResult.aiAnalysis.careerStoryScore}/10</div>
                      </div>
                      <div className={`w-full bg-gray-700 rounded-full h-1.5 ${!isContentUnlocked ? 'blur-content' : ''}`}>
                        <div className="bg-yellow-400 h-1.5 rounded-full" style={{ width: `${(analysisResult.aiAnalysis.careerStoryScore / 10) * 100}%` }}></div>
                      </div>
                      {analysisResult.aiAnalysis.careerStoryWarning && (
                        <p className={`text-yellow-300 text-xs mt-1 ${!isContentUnlocked ? 'blur-content' : ''}`}>{analysisResult.aiAnalysis.careerStoryWarning}</p>
                      )}
                    </div>

                    {/* Credibility Rating */}
                    <div className="bg-gray-800 rounded-lg p-3 border-l-4 border-orange-500">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-gray-50 font-semibold text-sm">Credibility Rating</h3>
                        <div className={`text-xl font-bold text-orange-400 ${!isContentUnlocked ? 'blur-content' : ''}`}>{analysisResult.aiAnalysis.credibilityRating}</div>
                      </div>
                      <div className={`w-full bg-gray-700 rounded-full h-1.5 ${!isContentUnlocked ? 'blur-content' : ''}`}>
                        <div className="bg-orange-400 h-1.5 rounded-full" style={{
                          width: analysisResult.aiAnalysis.credibilityRating === 'HIGH' ? '80%' :
                                 analysisResult.aiAnalysis.credibilityRating === 'MEDIUM' ? '50%' : '25%'
                        }}></div>
                      </div>
                      {analysisResult.aiAnalysis.credibilityWarning && (
                        <p className={`text-orange-300 text-xs mt-1 ${!isContentUnlocked ? 'blur-content' : ''}`}>{analysisResult.aiAnalysis.credibilityWarning}</p>
                      )}
                    </div>
                  </div>

                  {/* Right Column - Analysis Details */}
                  <div className="space-y-4">



                    {/* Rejection Reasons - Compact */}
                    {analysisResult.aiAnalysis.rejectionReasons && analysisResult.aiAnalysis.rejectionReasons.length > 0 && (
                      <div className="bg-gray-800 rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-gray-50 mb-3">❌ Why You Would Be Rejected</h3>
                        <div className="space-y-2">
                          {/* Show all rejection reasons but blur content */}
                          {analysisResult.aiAnalysis.rejectionReasons.slice(0, 3).map((rejection, index) => (
                            <div key={index} className="border-l-2 border-red-500 pl-3">
                              <h4 className={`text-red-300 font-medium text-xs mb-1 ${!isContentUnlocked ? 'blur-content' : ''}`}>{rejection.reason}</h4>
                              <p className={`text-gray-400 text-xs leading-relaxed ${!isContentUnlocked ? 'blur-content' : ''}`}>{rejection.explanation}</p>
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
                          {/* Show all fixes but blur their content */}
                          {analysisResult.aiAnalysis.instantFixes.slice(0, 4).map((fix, index) => (
                            <div key={index} className="flex items-start">
                              <Check className="w-3 h-3 text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                              <p className={`text-gray-300 text-xs leading-relaxed ${!isContentUnlocked ? 'blur-content' : ''}`}>{fix.fix}</p>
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
                            <li key={index} className={`text-gray-300 text-sm flex items-start ${!isContentUnlocked ? 'blur-content' : ''}`}>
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
                            <li key={index} className={`text-gray-300 text-sm flex items-start ${!isContentUnlocked ? 'blur-content' : ''}`}>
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
              <div className={`bg-white rounded-xl p-8 border border-gray-300 shadow-lg ${!isContentUnlocked ? 'content-blur' : ''}`}>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center mr-4">
                      <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className={`text-2xl font-bold text-gray-900 ${!isContentUnlocked ? 'first-line-visible' : ''}`}>✨ Your Optimized Resume</h3>
                      <p className={`text-gray-600 text-sm ${!isContentUnlocked ? 'blur-content' : ''}`}>Tailored for this specific job</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => navigator.clipboard.writeText(rewrittenResume)}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center"
                    >
                      <span className="mr-2">📋</span>
                      Copy Resume
                    </Button>
                  </div>
                </div>

                {/* Resume Content - Compact Version */}
                <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm max-h-96 overflow-y-auto">
                  <div className={`resume-content text-gray-900 leading-relaxed ${!isContentUnlocked ? 'blur-content' : ''}`}>
                    <pre className="whitespace-pre-wrap font-sans text-xs leading-5">
                      {rewrittenResume}
                    </pre>
                  </div>
                </div>



                <div className="mt-6 bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                    <p className="text-green-800 font-medium">Resume optimized for better job matching!</p>
                  </div>
                  <p className="text-green-700 text-sm mt-1">
                    This version is tailored to highlight the skills and experience most relevant to the job posting.
                  </p>
                </div>
              </div>
            )}

            {/* Main Paywall Overlay - Positioned between resume and best fit roles */}
            {!isContentUnlocked && (
              <div className="paywall-overlay">
                <div className="text-center">
                  <div className="bg-gray-900/90 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 max-w-sm">
                    {/* Icon */}
                    <div className="mb-4">
                      <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <Lock className="w-6 h-6 text-black" />
                      </div>
                    </div>

                    {/* Header */}
                    <div className="mb-6">
                      {oneTimeAnalysesUsed >= 1 ? (
                        <>
                          <h3 className="text-xl font-bold text-white mb-2">Analysis Used</h3>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            You've used your one-time analysis. Upgrade to unlimited for more analyses.
                          </p>
                        </>
                      ) : (
                        <>
                          <h3 className="text-xl font-bold text-white mb-2">Unlock Full Analysis</h3>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            See why you're getting rejected and exactly how to fix your resume to get more interviews
                          </p>
                        </>
                      )}
                    </div>

                    {/* Primary Option */}
                    <div className="mb-4">
                      <div className="text-3xl font-bold text-violet-400 mb-4">$3</div>
                      <button
                        onClick={handleUnlockContent}
                        disabled={isProcessingPayment}
                        className="btn-accent w-full py-3 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed mb-3"
                      >
                        {isProcessingPayment ? (
                          <div className="flex items-center justify-center">
                            <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin mr-2"></div>
                            Processing...
                          </div>
                        ) : (
                          oneTimeAnalysesUsed >= 1 ? 'Get Another Analysis ($3)' : 'Unlock Now'
                        )}
                      </button>
                    </div>

                    {/* Divider */}
                    <div className="flex items-center mb-4">
                      <div className="flex-1 h-px bg-gray-700"></div>
                      <span className="px-3 text-gray-400 text-xs">or</span>
                      <div className="flex-1 h-px bg-gray-700"></div>
                    </div>

                    {/* Secondary Option */}
                    <button
                      onClick={handleSubscription}
                      className="w-full py-2 text-sm font-medium bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600 rounded-lg transition-colors"
                    >
                      $15 Monthly Unlimited
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Best Fit Roles Section */}
            {bestFitRoles && bestFitRoles.length > 0 && (
              <div className="bg-green-500/5 rounded-xl p-8 border border-green-500/20">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mr-4">
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-50">✅ Best Fit Roles for You</h3>
                    <p className="text-gray-400 text-sm">Job types where you're more likely to succeed based on your background</p>
                  </div>
                </div>

                {/* Display companies as a clean list */}
                <div className={`space-y-3 ${!isContentUnlocked ? 'content-blur' : ''}`}>
                  {bestFitRoles.map((item, index) => {
                    const isExpanded = expandedRole === index;

                    return (
                      <div key={index} className={`bg-green-500/5 rounded-lg border border-green-500/10 ${!isContentUnlocked ? 'blur-content' : ''}`}>
                        <div className="flex items-center justify-between p-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center mr-3">
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            </div>
                            <span className={`text-gray-300 font-medium text-lg ${!isContentUnlocked && index === 0 ? 'first-line-visible' : ''}`}>{item.role}</span>
                          </div>
                          <Button
                            onClick={() => setExpandedRole(isExpanded ? null : index)}
                            className="bg-green-500/20 hover:bg-green-500/30 text-green-300 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                          >
                            {isExpanded ? 'Hide' : 'Why?'}
                          </Button>
                        </div>
                        {isExpanded && (
                          <div className="px-4 pb-4 border-t border-green-500/10 pt-4">
                            <div className="bg-green-500/5 rounded-lg p-4">
                              <p className="text-gray-300 leading-relaxed">{item.reason}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Paywall Overlay for Best Fit Roles */}
                {!isContentUnlocked && (
                  <div className="paywall-overlay">
                    <div className="text-center">
                      <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 backdrop-blur-md rounded-2xl p-8 border border-gray-600/30 shadow-2xl max-w-sm">
                        {/* Header */}
                        <div className="mb-6">
                          <div className="text-3xl mb-3">🔓</div>
                          <h3 className="text-2xl font-bold text-white mb-3 leading-tight">Unlock Best Fit Roles</h3>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            Discover job types where you'll avoid rejection and have the best chance of success
                          </p>
                        </div>

                        {/* Primary Option */}
                        <div className="mb-6">
                          <div className="text-4xl font-bold text-violet-400 mb-4">$3</div>
                          <button
                            onClick={handleUnlockContent}
                            disabled={isProcessingPayment}
                            className="btn-accent w-full py-4 text-base font-bold disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                          >
                            {isProcessingPayment ? (
                              <div className="flex items-center justify-center">
                                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin mr-2"></div>
                                Processing...
                              </div>
                            ) : (
                              'Unlock Now'
                            )}
                          </button>
                        </div>

                        {/* Divider */}
                        <div className="flex items-center mb-6">
                          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-600 to-transparent"></div>
                          <span className="px-4 text-gray-400 text-sm font-medium">or</span>
                          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-600 to-transparent"></div>
                        </div>

                        {/* Secondary Option */}
                        <button className="w-full py-3 text-sm font-semibold bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105">
                          <span className="text-lg font-bold">$15</span>
                          <span className="ml-2">Monthly Unlimited</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="bg-gray-800/30 rounded-xl p-8 border border-gray-600">
              <h3 className="text-xl font-bold text-gray-50 mb-6 text-center">Next Steps</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <Button
                  onClick={handleRewriteResume}
                  disabled={isRewriting || (!resumeText.trim() && !resumeFile)}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-4 rounded-xl font-semibold flex items-center justify-center transition-all duration-300 hover:scale-105"
                >
                  {isRewriting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Get Optimized Resume
                    </>
                  )}
                </Button>

                <Button
                  onClick={handleBestFitRoles}
                  disabled={isAnalyzingRejections || (!resumeText.trim() && !resumeFile)}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-4 rounded-xl font-semibold flex items-center justify-center transition-all duration-300 hover:scale-105"
                >
                  {isAnalyzingRejections ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Best Fit Roles for Me
                    </>
                  )}
                </Button>

                <Button
                  onClick={resetAnalysis}
                  className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white px-6 py-4 rounded-xl font-semibold flex items-center justify-center transition-all duration-300 hover:scale-105"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Analyze Another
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
