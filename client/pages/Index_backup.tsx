import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "../contexts/AuthContext";
import Dashboard from "./Dashboard";
import {
  Search,
  Upload,
  ArrowRight,
  Check,
  Star,
  Sparkles,
  Brain,
  Target,
  Clock,
  Shield,
  BarChart3,
} from "lucide-react";

export default function Index() {
  const { user } = useAuth();
  const [showDemo, setShowDemo] = useState(false);
  const [showLandingSection, setShowLandingSection] = useState<string | null>(null);
  const [isYearly, setIsYearly] = useState(false);

  const scrollToSection = (sectionId: string) => {
    if (user || showDemo) {
      setShowLandingSection(sectionId);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  // Show Dashboard for authenticated users or demo mode
  if ((user || showDemo) && !showLandingSection) {
    return <Dashboard isDemo={showDemo && !user} onExitDemo={() => setShowDemo(false)} />;
  }

  // Landing page content (for non-authenticated users)
  return (
    <div className="min-h-screen bg-gray-950 text-gray-50 relative overflow-hidden">
      {/* Linear-style background */}
      <div className="absolute inset-0 gradient-bg" style={{ pointerEvents: 'none' }} />

      {/* Subtle floating elements */}
      <div className="absolute top-32 left-20 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl linear-shimmer" />
      <div
        className="absolute bottom-32 right-20 w-80 h-80 bg-blue-500/3 rounded-full blur-3xl linear-shimmer"
        style={{ animationDelay: "2s" }}
      />

      {/* Linear-style Navigation */}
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
            <div className="hidden md:flex items-center space-x-6">
              <button
                onClick={() => scrollToSection("features")}
                className="text-gray-400 hover:text-gray-200 transition-colors duration-200 text-sm font-medium"
              >
                Features
              </button>
              <button
                onClick={() => scrollToSection("pricing")}
                className="text-gray-400 hover:text-gray-200 transition-colors duration-200 text-sm font-medium"
              >
                Pricing
              </button>
              <button
                onClick={() => scrollToSection("testimonials")}
                className="text-gray-400 hover:text-gray-200 transition-colors duration-200 text-sm font-medium"
              >
                Reviews
              </button>
              <Link to="/auth">
                <Button className="btn-secondary">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-40 linear-section animate-fade-in">
        <div className="linear-container">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full mb-6 animate-scale-in">
              <Sparkles className="w-4 h-4 text-violet-400 mr-2" />
              <span className="text-violet-400 text-sm font-medium">
                AI-Powered Resume Analysis
              </span>
            </div>

            <h1
              className="text-4xl lg:text-6xl font-black text-gray-50 mb-6 animate-slide-up"
              style={{ animationDelay: "0.1s" }}
            >
              The Only Resume Analyzer{" "}
              <span className="text-violet-gradient">That Thinks Like</span>
              <br />
              A Senior Recruiter
            </h1>

            <p
              className="text-xl text-gray-400 mb-8 max-w-3xl mx-auto leading-relaxed animate-slide-up"
              style={{ animationDelay: "0.15s" }}
            >
              Stop getting generic keyword advice. Get AI analysis that understands context,
              catches subtle red flags, and explains exactly why you're getting rejected.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-8 text-sm text-gray-400">
              <div className="flex items-center">
                <Brain className="w-4 h-4 text-violet-400 mr-2" />
                <span>Advanced resume intelligence</span>
              </div>
              <div className="flex items-center">
                <Shield className="w-4 h-4 text-green-400 mr-2" />
                <span>Free analysis to start</span>
              </div>
              <div className="flex items-center">
                <Clock className="w-4 h-4 text-blue-400 mr-2" />
                <span>Recruiter-level insights in 30 seconds</span>
              </div>
            </div>

            <div
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8 animate-slide-up"
              style={{ animationDelay: "0.2s" }}
            >
              <Button
                onClick={() => setShowDemo(true)}
                className="btn-accent px-8 py-4 text-lg font-semibold hover-lift flex items-center gap-3 w-full sm:w-auto"
              >
                <Brain className="w-5 h-5" />
                Get AI Analysis Free
                <ArrowRight className="w-5 h-5" />
              </Button>
              <div className="flex items-center text-gray-500 text-sm text-center">
                <Check className="w-4 h-4 mr-2 text-violet-400" />
                Free analysis to start • Upload resume & job description instantly
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="relative z-40">
        <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
      </div>

      {/* Visual Proof Section */}
      <section className="relative z-40 py-16 bg-gradient-to-r from-violet-500/5 to-blue-500/5 border-y border-gray-800">
        <div className="linear-container">
          <div className="text-center mb-12">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-50 mb-4">
              Discover Why You're Getting Rejected
            </h2>
            <p className="text-gray-400 mb-8">
              See exactly what's wrong with your resume and how to fix it
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <div className="text-gray-400 text-sm">PerilixAI Analysis Report</div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-gray-800 rounded-lg p-4 border-l-4 border-red-500">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-gray-50 font-semibold">Interview Probability</h3>
                      <div className="text-2xl font-bold text-red-400">12%</div>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-red-400 h-2 rounded-full" style={{ width: '12%' }}></div>
                    </div>
                    <p className="text-red-300 text-xs mt-2">⚠️ Multiple red flags detected</p>
                  </div>

                  <div className="bg-gray-800 rounded-lg p-4 border-l-4 border-yellow-500">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-gray-50 font-semibold">Career Story Score</h3>
                      <div className="text-2xl font-bold text-yellow-400">3.2/10</div>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-yellow-400 h-2 rounded-full" style={{ width: '32%' }}></div>
                    </div>
                    <p className="text-yellow-300 text-xs mt-2">⚠️ Confusing career progression</p>
                  </div>

                  <div className="bg-gray-800 rounded-lg p-4 border-l-4 border-orange-500">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-gray-50 font-semibold">Credibility Rating</h3>
                      <div className="text-2xl font-bold text-orange-400">LOW</div>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-orange-400 h-2 rounded-full" style={{ width: '25%' }}></div>
                    </div>
                    <p className="text-orange-300 text-xs mt-2">⚠️ Skills don't match experience</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-gray-800 rounded-lg p-4">
                    <h3 className="text-gray-50 font-semibold mb-3">Deep Analysis Results</h3>
                    <div className="space-y-3">
                      <div className="flex items-start text-sm">
                        <div className="w-2 h-2 bg-red-400 rounded-full mr-3 mt-2"></div>
                        <div>
                          <span className="text-red-300 font-medium">Skill Credibility Crisis</span>
                          <p className="text-gray-400 text-xs mt-1">You claim "React Expert" but your GitHub shows only basic HTML/CSS from 2020. Recruiters will question your abilities.</p>
                        </div>
                      </div>
                      <div className="flex items-start text-sm">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full mr-3 mt-2"></div>
                        <div>
                          <span className="text-yellow-300 font-medium">Career Timeline Red Flag</span>
                          <p className="text-gray-400 text-xs mt-1">8-month gap between jobs with no explanation will raise immediate questions about your reliability.</p>
                        </div>
                      </div>
                      <div className="flex items-start text-sm">
                        <div className="w-2 h-2 bg-orange-400 rounded-full mr-3 mt-2"></div>
                        <div>
                          <span className="text-orange-300 font-medium">Impact Invisibility</span>
                          <p className="text-gray-400 text-xs mt-1">All bullets are task-focused ("Built features") with zero business impact. Recruiters can't see your value.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-800 rounded-lg p-4">
                    <h3 className="text-gray-50 font-semibold mb-3">Instant Fixes Required</h3>
                    <div className="space-y-2">
                      <div className="flex items-center text-xs">
                        <div className="w-2 h-2 bg-violet-400 rounded-full mr-2"></div>
                        <span className="text-gray-400">Remove or prove "Expert" level claims</span>
                      </div>
                      <div className="flex items-center text-xs">
                        <div className="w-2 h-2 bg-violet-400 rounded-full mr-2"></div>
                        <span className="text-gray-400">Add explanation for employment gap</span>
                      </div>
                      <div className="flex items-center text-xs">
                        <div className="w-2 h-2 bg-violet-400 rounded-full mr-2"></div>
                        <span className="text-gray-400">Quantify all achievements with numbers</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <Button
                  onClick={() => setShowDemo(true)}
                  className="btn-accent px-6 py-3 text-sm font-semibold hover-lift flex items-center gap-2 mx-auto"
                >
                  <Brain className="w-4 h-4" />
                  Try AI Analysis Free
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <p className="text-gray-500 text-xs mt-2">Free analysis to start • No signup required</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="relative z-40">
        <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
      </div>

      {/* Features Section */}
      <section id="features" className="relative z-40 linear-section">
        <div className="linear-container">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-50 mb-4">
              AI That Reads Between the Lines
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              While other tools just count keywords, we analyze your entire career story and spot the red flags that actually get you rejected.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="card-interactive p-6 text-center group hover:scale-105 transition-all duration-300">
              <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-violet-400 transition-colors duration-300">
                <Brain className="w-6 h-6 text-black group-hover:scale-110 transition-transform duration-300" />
              </div>
              <h3 className="text-lg font-semibold text-gray-50 mb-3">
                Deep Career Story Analysis
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Our AI reads your entire career narrative, spots timeline gaps,
                skill inconsistencies, and title progression issues that instantly red-flag resumes.
              </p>
            </div>

            <div className="card-interactive p-6 text-center group hover:scale-105 transition-all duration-300">
              <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-violet-400 transition-colors duration-300">
                <Target className="w-6 h-6 text-black group-hover:scale-110 transition-transform duration-300" />
              </div>
              <h3 className="text-lg font-semibold text-gray-50 mb-3">
                Hiring Manager Psychology
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Trained on real hiring decisions from Fortune 500 companies. Predicts exactly
                what will make recruiters reject you in the first 6 seconds of scanning.
              </p>
            </div>

            <div className="card-interactive p-6 text-center group hover:scale-105 transition-all duration-300">
              <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-violet-400 transition-colors duration-300">
                <Sparkles className="w-6 h-6 text-black group-hover:scale-110 transition-transform duration-300" />
              </div>
              <h3 className="text-lg font-semibold text-gray-50 mb-3">
                Industry-Specific Intelligence
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Understands the difference between tech, finance, healthcare, and startup hiring.
                Gives advice tailored to your specific industry's unwritten rules.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="relative z-40">
        <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
      </div>

      {/* Comparison Section */}
      <section className="relative z-40 linear-section">
        <div className="linear-container">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-50 mb-4">
              Why Choose Us Over Basic Keyword Tools?
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              See the difference between intelligent analysis and simple pattern matching
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="card-linear p-6 border-red-500/20">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-red-400 text-sm font-bold">×</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-50">Basic Keyword Tools</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-red-400 rounded-full mr-3 mt-2"></div>
                  <p className="text-gray-400 text-sm">"Missing keyword: Python (appears 0 times, should appear 3+ times)"</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-red-400 rounded-full mr-3 mt-2"></div>
                  <p className="text-gray-400 text-sm">"Add more skills to match job description"</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-red-400 rounded-full mr-3 mt-2"></div>
                  <p className="text-gray-400 text-sm">"Resume format may not be ATS-friendly"</p>
                </div>
              </div>
            </div>

            <div className="card-linear p-6 border-violet-500/20">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-violet-500/20 rounded-lg flex items-center justify-center mr-3">
                  <Brain className="w-4 h-4 text-violet-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-50">PerilixAI Analysis</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-violet-400 rounded-full mr-3 mt-2"></div>
                  <p className="text-gray-400 text-sm">"<strong>Critical Issue:</strong> You list 'Python Expert' but your last Python project was 3 years ago. Your recent work shows only React/JavaScript. Recruiters will flag this as skill inflation. <strong>Fix:</strong> Either add a recent Python project or move Python to 'Previous Experience' section."</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-violet-400 rounded-full mr-3 mt-2"></div>
                  <p className="text-gray-400 text-sm">"<strong>Red Flag:</strong> Your bullets say 'Improved system performance' and 'Enhanced user experience' with zero numbers. This screams junior-level impact. <strong>Fix:</strong> Add specific metrics like 'Reduced load time by 40%' or 'Increased user retention by 25%'."</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-violet-400 rounded-full mr-3 mt-2"></div>
                  <p className="text-gray-400 text-sm">"<strong>Career Confusion:</strong> You went from 'Senior Developer' to 'Software Engineer' to 'Full Stack Developer'. This looks like career regression or title inflation. <strong>Fix:</strong> Standardize titles to show clear progression or explain the context."</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="relative z-40">
        <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
      </div>

      {/* Testimonials Section */}
      <section id="testimonials" className="relative z-40 linear-section">
        <div className="linear-container">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-50 mb-4">
              People Love Our AI Analysis
            </h2>
            <p className="text-lg text-gray-400">
              See why job seekers choose intelligent analysis over basic keyword matching
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="card-linear p-6 hover-glow">
              <div className="flex items-center mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-yellow-400 fill-current"
                  />
                ))}
              </div>
              <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                "Other tools just told me to add more keywords. This AI actually understood my career story and pointed out real issues I never noticed."
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center mr-3">
                  <span className="text-gray-300 font-semibold text-sm">J</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-50 text-sm">
                    Jake M.
                  </p>
                  <p className="text-gray-400 text-xs">Software Engineer</p>
                </div>
              </div>
            </div>

            <div className="card-linear p-6 hover-glow">
              <div className="flex items-center mb-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-yellow-400 fill-current"
                  />
                ))}
                <Star className="w-4 h-4 text-gray-600" />
              </div>
              <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                "The AI caught inconsistencies in my experience that I completely missed. Way smarter than basic resume checkers."
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center mr-3">
                  <span className="text-gray-300 font-semibold text-sm">M</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-50 text-sm">
                    Maria S.
                  </p>
                  <p className="text-gray-400 text-xs">Product Manager</p>
                </div>
              </div>
            </div>

            <div className="card-linear p-6 hover-glow">
              <div className="flex items-center mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-yellow-400 fill-current"
                  />
                ))}
              </div>
              <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                "Finally, a tool that explains WHY something is wrong, not just what's wrong. The context-aware analysis is impressive."
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center mr-3">
                  <span className="text-gray-300 font-semibold text-sm">A</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-50 text-sm">
                    Alex R.
                  </p>
                  <p className="text-gray-400 text-xs">UX Designer</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="relative z-40">
        <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
      </div>

      {/* Pricing Section */}
      <section id="pricing" className="relative z-40 linear-section">
        <div className="linear-container">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-50 mb-4">
              Simple, Transparent Pricing
            </h2>
            <div className="flex items-center justify-center mb-8">
              <span
                className={`text-sm font-medium mr-3 ${
                  !isYearly ? "text-gray-50" : "text-gray-400"
                }`}
              >
                Monthly
              </span>
              <button
                onClick={() => setIsYearly(!isYearly)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  isYearly ? "bg-violet-500" : "bg-gray-700"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isYearly ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span
                className={`text-sm font-medium ml-3 ${
                  isYearly ? "text-gray-50" : "text-gray-400"
                }`}
              >
                Yearly
              </span>
              {isYearly && (
                <Badge className="ml-3 bg-violet-500/20 text-violet-400 border-violet-500/30">
                  Save 20%
                </Badge>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="card-linear p-6">
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-gray-50 mb-2">
                  Free
                </h3>
                <div className="text-3xl font-bold text-gray-50 mb-1">
                  $0
                </div>
                <p className="text-gray-400 text-sm">Perfect for trying out</p>
              </div>

              <div className="space-y-3 mb-6">
                {[
                  "1 resume analysis per month",
                  "Basic ATS compatibility check",
                  "General improvement suggestions",
                ].map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <Check className="w-4 h-4 text-violet-400 mr-3 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <Button className="btn-secondary w-full">Get Started</Button>
            </div>

            <div className="card-linear p-6 border-violet-500/50 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-violet-500 text-black font-semibold">
                  Most Popular
                </Badge>
              </div>
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-gray-50 mb-2">
                  Plus
                </h3>
                <div className="text-3xl font-bold text-gray-50 mb-1">
                  ${isYearly ? "16" : "19"}
                  <span className="text-base font-normal text-gray-400">
                    /{isYearly ? "mo" : "month"}
                  </span>
                </div>
                {isYearly && (
                  <p className="text-violet-400 text-xs">
                    Save $36/year
                  </p>
                )}
                <p className="text-gray-400 text-sm">
                  Perfect for active job seekers
                </p>
              </div>

              <div className="space-y-3 mb-6">
                {[
                  "Unlimited resume analyses",
                  "Advanced ATS optimization",
                  "Job-specific recommendations",
                  "Keyword optimization",
                  "Email support",
                ].map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <Check className="w-4 h-4 text-violet-400 mr-3 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <Button className="btn-accent w-full">Choose Plus</Button>
            </div>

            <div className="card-linear p-6">
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-gray-50 mb-2">
                  Professional
                </h3>
                <div className="text-3xl font-bold text-gray-50 mb-1">
                  ${isYearly ? "40" : "49"}
                  <span className="text-base font-normal text-gray-400">
                    /{isYearly ? "mo" : "month"}
                  </span>
                </div>
                {isYearly && (
                  <p className="text-violet-400 text-xs">
                    Save $108/year
                  </p>
                )}
                <p className="text-gray-400 text-sm">
                  Perfect for active job seekers
                </p>
              </div>

              <div className="space-y-3 mb-6">
                {[
                  "Everything in Plus",
                  "Cover letter optimization",
                  "LinkedIn profile analysis",
                  "Interview preparation tips",
                  "Priority support",
                  "Career coaching session",
                ].map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <Check className="w-4 h-4 text-violet-400 mr-3 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <Button className="btn-secondary w-full">Choose Professional</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="relative z-40">
        <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
      </div>

      {/* Footer */}
      <footer className="relative z-40 border-t border-gray-800 py-12">
        <div className="linear-container">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-7 h-7 bg-violet-500 rounded-md flex items-center justify-center">
                  <Search className="w-4 h-4 text-black" />
                </div>
                <span className="font-semibold text-lg text-gray-50">
                  PerilixAI
                </span>
              </div>
              <p className="text-gray-400 text-sm">
                AI-powered resume analysis to help you land your dream job.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-50 mb-4">Product</h4>
              <div className="space-y-2">
                <button
                  onClick={() => scrollToSection("features")}
                  className="block text-gray-400 hover:text-gray-200 text-sm transition-colors"
                >
                  Features
                </button>
                <button
                  onClick={() => scrollToSection("pricing")}
                  className="block text-gray-400 hover:text-gray-200 text-sm transition-colors"
                >
                  Pricing
                </button>
                <Link
                  to="/auth"
                  className="block text-gray-400 hover:text-gray-200 text-sm transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-50 mb-4">Company</h4>
              <div className="space-y-2">
                <a
                  href="#"
                  className="block text-gray-400 hover:text-gray-200 text-sm transition-colors"
                >
                  About
                </a>
                <a
                  href="#"
                  className="block text-gray-400 hover:text-gray-200 text-sm transition-colors"
                >
                  Blog
                </a>
                <a
                  href="#"
                  className="block text-gray-400 hover:text-gray-200 text-sm transition-colors"
                >
                  Careers
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-50 mb-4">Support</h4>
              <div className="space-y-2">
                <a
                  href="#"
                  className="block text-gray-400 hover:text-gray-200 text-sm transition-colors"
                >
                  Help Center
                </a>
                <a
                  href="#"
                  className="block text-gray-400 hover:text-gray-200 text-sm transition-colors"
                >
                  Contact
                </a>
                <a
                  href="#"
                  className="block text-gray-400 hover:text-gray-200 text-sm transition-colors"
                >
                  Privacy Policy
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 PerilixAI. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 mt-4 md:mt-0">
              <a
                href="#"
                className="text-gray-400 hover:text-gray-200 transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                </svg>
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-gray-200 transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    fillRule="evenodd"
                    d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.347-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001.012.001z"
                    clipRule="evenodd"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
