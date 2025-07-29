import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Search, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LoginForm from "../components/LoginForm";
import SignUpForm from "../components/SignUpForm";

export default function Auth() {
  // Check URL parameter to default to signup
  const urlParams = new URLSearchParams(window.location.search);
  const shouldSignUp = urlParams.get('signup') === 'true';
  const [isSignUp, setIsSignUp] = useState(shouldSignUp);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { signUp, signIn, signInWithGoogle } = useAuth();
  const navigate = useNavigate();



  const handleSignUp = async (name: string, email: string, password: string, confirmPassword: string) => {
    // Clear any existing errors
    setError("");

    // Validation
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    if (!password.trim()) {
      setError("Password is required");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setIsLoading(true);

    try {
      const result = await signUp({
        name,
        email,
        password,
      });

      if (result.success) {
        navigate("/dashboard");
      } else {
        setError(result.message || "Failed to create account");
      }
    } catch (error) {
      console.error("Signup error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (email: string, password: string) => {
    // Clear any existing errors
    setError("");

    // Validation
    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    if (!password.trim()) {
      setError("Password is required");
      return;
    }

    setIsLoading(true);

    try {
      const result = await signIn({
        email,
        password,
      });

      if (result.success) {
        navigate("/dashboard");
      } else {
        setError(result.message || "Failed to sign in");
      }
    } catch (error) {
      console.error("SignIn error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setIsLoading(true);

    try {
      const result = await signInWithGoogle();

      if (result.success) {
        navigate("/dashboard");
      } else {
        setError(result.message || "Failed to sign in with Google");
      }
    } catch (error) {
      console.error("Google SignIn error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 gradient-bg" />

      {/* Navigation */}
      <nav className="relative z-50 border-b border-gray-800/50 bg-gray-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-violet-500 rounded-md flex items-center justify-center">
                <Search className="w-5 h-5 text-black" />
              </div>
              <span className="font-bold text-xl text-gray-50">
                PerilixAI
              </span>
            </Link>
            <Link to="/">
              <Button className="btn-secondary">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="relative z-40 flex items-center justify-center py-16 px-6">
        {isSignUp ? (
          <SignUpForm
            onSubmit={handleSignUp}
            onGoogleSignIn={handleGoogleSignIn}
            onSwitchToLogin={() => setIsSignUp(false)}
            isLoading={isLoading}
            error={error}
          />
        ) : (
          <LoginForm
            onSubmit={handleSignIn}
            onGoogleSignIn={handleGoogleSignIn}
            onSwitchToSignUp={() => setIsSignUp(true)}
            isLoading={isLoading}
            error={error}
          />
        )}
      </div>
    </div>
  );
}
