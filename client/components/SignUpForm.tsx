import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Target,
} from "lucide-react";

interface SignUpFormProps {
  onSubmit: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  onSwitchToLogin: () => void;
  isLoading: boolean;
  error: string;
}

export default function SignUpForm({ onSubmit, onGoogleSignIn, onSwitchToLogin, isLoading, error }: SignUpFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData.name, formData.email, formData.password, formData.confirmPassword);
  };

  return (
    <>
      {/* Beautiful Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-gray-950/80 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl shadow-violet-500/10">
            <div className="text-center">
              <div className="relative mb-6">
                <div className="w-16 h-16 border-4 border-violet-500/20 rounded-full mx-auto"></div>
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Target className="w-6 h-6 text-violet-400" />
                </div>
              </div>

              <h3 className="text-xl font-semibold text-gray-50 mb-2">
                Creating Your Account
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                Setting up your resume analysis dashboard...
              </p>

              <div className="flex items-center justify-center space-x-1">
                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-md animate-fade-in">
        <div className="card-premium p-8 hover:shadow-2xl hover:shadow-violet-500/10 transition-all duration-300">
          <div className="text-center mb-8">
            <div className="inline-flex items-center px-4 py-2 bg-gray-800 border border-gray-700 rounded-full mb-6 animate-scale-in">
              <Target className="w-4 h-4 text-violet-400 mr-2" />
              <span className="text-violet-400 text-sm font-medium">
                Resume Analysis Platform
              </span>
            </div>

            <h1 className="text-4xl font-black text-white mb-4 animate-slide-up">
              Join PerilixAI
            </h1>
            <p className="text-gray-400 text-lg animate-slide-up" style={{ animationDelay: "0.1s" }}>
              Discover why you're getting rejected and fix it
            </p>
          </div>

          {error && (
            <Alert className="mb-6 border-red-500/30 bg-red-500/10">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-300">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Label htmlFor="name" className="text-gray-300 font-medium">
                Full Name
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="pl-10 bg-gray-850/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-violet-500 focus:ring-violet-500/20 h-12 rounded-xl transition-all duration-200 hover:bg-gray-800/50 focus:scale-105"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 animate-slide-up" style={{ animationDelay: "0.3s" }}>
              <Label htmlFor="email" className="text-gray-300 font-medium">
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="pl-10 bg-gray-850/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-violet-500 focus:ring-violet-500/20 h-12 rounded-xl transition-all duration-200 hover:bg-gray-800/50 focus:scale-105"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 animate-slide-up" style={{ animationDelay: "0.4s" }}>
              <Label htmlFor="password" className="text-gray-300 font-medium">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  className="pl-10 pr-10 bg-gray-850/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-violet-500 focus:ring-violet-500/20 h-12 rounded-xl transition-all duration-200 hover:bg-gray-800/50"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-gray-300 font-medium">
                Confirm Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                  className="pl-10 bg-gray-850/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-violet-500 focus:ring-violet-500/20 h-12 rounded-xl transition-all duration-200 hover:bg-gray-800/50"
                  required
                />
              </div>
            </div>

            <div className="animate-slide-up" style={{ animationDelay: "0.5s" }}>
              <Button
                type="submit"
                className="btn-accent w-full text-lg py-4 h-auto font-semibold hover-lift transition-all duration-300"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="relative">
                      <div className="w-5 h-5 border-2 border-black/20 rounded-full"></div>
                      <div className="absolute top-0 left-0 w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <span className="ml-3">Creating your account...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <span>Create Account</span>
                    <ArrowLeft className="w-5 h-5 ml-2 rotate-180" />
                  </div>
                )}
              </Button>
            </div>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full bg-gray-700/50" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-gray-900 px-4 text-gray-400">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="mt-6">
              <Button
                onClick={onGoogleSignIn}
                className="btn-secondary w-full"
                disabled={isLoading}
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </Button>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-gray-400">
              Already have an account?
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="ml-2 font-semibold text-white hover:text-purple-400 transition-colors"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
