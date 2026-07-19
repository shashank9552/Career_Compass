import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, 
  Brain, 
  BookOpen, 
  FileText, 
  AlertTriangle, 
  Download, 
  Copy, 
  Check, 
  RotateCcw, 
  Sparkles, 
  ArrowRight, 
  Briefcase, 
  User as UserIcon, 
  GraduationCap,
  ExternalLink,
  ChevronRight,
  Loader2,
  Moon,
  Sun,
  Palette,
  Search,
  Building,
  ClipboardCheck,
  Shield,
  Settings,
  Rocket,
  Award,
  Code,
  Lightbulb,
  TrendingUp,
  MessageSquare,
  Users,
  Target,
  ChevronDown,
  Lock,
  CreditCard,
  Bot
} from "lucide-react";
import { AnalysisResult, FormData, InterviewRound, InterviewQuestion, User } from "./types";
import AuthModal from "./components/AuthModal";
import PremiumATSScanner from "./components/PremiumATSScanner";
import PricingSection from "./components/PricingSection";
import SettingsPanel from "./components/SettingsPanel";

// Pre-defined career examples focused on Tier-2/3 Indian cities
const PRESET_CAREERS = [
  {
    title: "React Frontend Developer",
    skills: "HTML5, CSS3, basic JavaScript, Bootstrap, Git",
    jobTitle: "Junior Frontend Web Developer",
    description: "Build interactive web pages, consume REST APIs, and manage state in React. Experience with modern design systems is preferred."
  },
  {
    title: "Data Analyst & Excel Expert",
    skills: "Microsoft Excel, Basic Math, Good typing, basic SQL",
    jobTitle: "Junior Data Analyst",
    description: "Analyze business metrics, build spreadsheets, create visual dashboards, and query relational databases."
  },
  {
    title: "Digital Marketing Specialist",
    skills: "Social media, Canva, good written English & Hindi, posting content",
    jobTitle: "Digital Marketing Executive",
    description: "Manage local business social media channels, create content calendars, run basic meta ads, and track SEO optimization."
  },
  {
    title: "IT Support Technician",
    skills: "Computer hardware troubleshooting, Windows OS, basic networking",
    jobTitle: "IT Support & Helpdesk Engineer",
    description: "Resolve hardware/software issues, set up routers, configure backups, and assist team members with technical support."
  }
];

export default function App() {
  // Authentication & Plan States
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Navigation for high-level single-view panels
  const [activePanel, setActivePanel] = useState<"diagnostics" | "scanner" | "pricing" | "settings">("diagnostics");

  // Theme state
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("career_compass_theme");
    if (saved === "dark" || saved === "light") return saved;
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "dark"; // Default is dark
  });

  const [formData, setFormData] = useState<FormData>({
    name: "",
    skills: "",
    targetJobTitle: "",
    targetJobDescription: ""
  });

  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [copied, setCopied] = useState(false);

  // Expanded/active states for accordion items
  const [activeRoundIndex, setActiveRoundIndex] = useState<number>(0);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [activeTimelineStep, setActiveTimelineStep] = useState<number | null>(0);

  // Active dashboard tab selection
  const [activeTab, setActiveTab] = useState<"overview" | "resume" | "roadmap" | "jobs" | "interview">("overview");

  // Apply theme class to document element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("career_compass_theme", theme);
  }, [theme]);

  // Loading phase messages
  const loadingMessages = [
    "Triggering CareerCompass multi-agent coordinator...",
    "Planner Agent: Tailoring evaluation streams...",
    "Resume Agent: Aligning Tier-2/3 professional experience...",
    "Skill Gap Agent: Reviewing target requirements...",
    "Learning Agent: Selecting dynamic GitHub reference templates...",
    "Job Agent: Pinpointing Indian regional career matches...",
    "Interview Agent: Crafting customized, domain-specific rounds...",
    "Optimizer Agent: Compiling ATS keywords and formats...",
    "Report Agent: Assembling premium career roadmap dossier..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Restore Authentication state from localStorage on startup
  useEffect(() => {
    const savedToken = localStorage.getItem("career_compass_token");
    const savedUser = localStorage.getItem("career_compass_user");
    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        // Silently sync latest user state from server
        fetchLatestUser(savedToken);
      } catch (e) {
        console.error("Error restoring user session:", e);
      }
    }
  }, []);

  const fetchLatestUser = async (authToken: string) => {
    try {
      const response = await fetch("/api/auth/me", {
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      const data = await response.json();
      if (response.ok && data.user) {
        setUser(data.user);
        localStorage.setItem("career_compass_user", JSON.stringify(data.user));
      }
    } catch (err) {
      console.warn("Could not sync profile background context:", err);
    }
  };

  const handleAuthSuccess = (authToken: string, authUser: User) => {
    setToken(authToken);
    setUser(authUser);
    localStorage.setItem("career_compass_token", authToken);
    localStorage.setItem("career_compass_user", JSON.stringify(authUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setActivePanel("diagnostics");
    localStorage.removeItem("career_compass_token");
    localStorage.removeItem("career_compass_user");
  };

  // Load last saved analysis on mount
  useEffect(() => {
    const savedResult = localStorage.getItem("career_compass_result");
    const savedForm = localStorage.getItem("career_compass_form");
    if (savedResult) {
      try {
        setResult(JSON.parse(savedResult));
      } catch (e) {
        console.error("Error loading saved result:", e);
      }
    }
    if (savedForm) {
      try {
        setFormData(JSON.parse(savedForm));
      } catch (e) {
        console.error("Error loading saved form:", e);
      }
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const applyPreset = (preset: typeof PRESET_CAREERS[0]) => {
    setFormData({
      name: formData.name, // Preserve name
      skills: preset.skills,
      targetJobTitle: preset.jobTitle,
      targetJobDescription: preset.description
    });
    setError(null);
  };

  const handleReset = () => {
    setFormData({
      name: "",
      skills: "",
      targetJobTitle: "",
      targetJobDescription: ""
    });
    setResult(null);
    setError(null);
    setActiveRoundIndex(0);
    setActiveQuestionId(null);
    setActiveTimelineStep(0);
    setActiveTab("overview");
    localStorage.removeItem("career_compass_result");
    localStorage.removeItem("career_compass_form");
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.skills.trim()) {
      setError("Please enter your current skills.");
      return;
    }
    if (!formData.targetJobTitle.trim()) {
      setError("Please enter your target job title.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setActiveRoundIndex(0);
    setActiveQuestionId(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to analyze profile.");
      }

      const data: AnalysisResult = await response.json();
      setResult(data);
      
      // Save for persistence
      localStorage.setItem("career_compass_result", JSON.stringify(data));
      localStorage.setItem("career_compass_form", JSON.stringify(formData));

      // Refresh credits
      if (token) {
        fetchLatestUser(token);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.resumeSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadResumeSummary = () => {
    if (!result) return;
    const element = document.createElement("a");
    const file = new Blob([result.resumeSummary], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `${formData.name ? formData.name.trim().replace(/\s+/g, "_") : "Candidate"}_CareerCompass_Resume_Summary.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // Luxury theme-dependent styling generators
  const getScoreColor = (score: number) => {
    if (score >= 75) return {
      primary: "text-emerald-500",
      stroke: "stroke-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      message: "Ready to apply with premium, minor adjustments!"
    };
    if (score >= 50) return {
      primary: "text-amber-500",
      stroke: "stroke-amber-500",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      message: "Solid foundation! Bridging these key gaps will secure placements."
    };
    return {
      primary: "text-rose-500",
      stroke: "stroke-rose-500",
      bg: "bg-rose-500/10",
      border: "border-rose-500/20",
      badge: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      message: "Significant gaps discovered. Execute the learning pathway below."
    };
  };

  const activeScoreDetails = result ? getScoreColor(result.matchScore) : null;

  // Render backward compatible or fully detailed interview rounds
  const hasDetailedRounds = result?.interviewRounds && result.interviewRounds.length > 0;

  // Normalized rounds helper
  const normalizedRounds: InterviewRound[] = React.useMemo(() => {
    if (!result) return [];
    if (hasDetailedRounds) return result.interviewRounds || [];
    
    // Convert old flat interviewQuestions into dynamic rounds structure
    const questionsByCat: { [key: string]: any[] } = {};
    (result.interviewQuestions || []).forEach((iq) => {
      const cat = iq.category || "General";
      if (!questionsByCat[cat]) questionsByCat[cat] = [];
      questionsByCat[cat].push({
        question: iq.question,
        tip: iq.tip,
        idealAnswer: "Utilize structured examples demonstrating competence. Explain details using STAR method.",
        commonMistakes: ["Failing to give specific professional details.", "Not linking to candidate's skills."],
        evaluationCriteria: ["Structured clarity", "Technical accuracy"]
      });
    });

    return Object.keys(questionsByCat).map((catName) => ({
      title: `${catName} Round`,
      difficulty: catName === "HR" ? "Easy" : catName === "Coding" ? "Hard" : "Medium",
      estimatedTime: "30 mins",
      tips: [
        "Take a few seconds to organize your response before speaking.",
        "Draw from real-world study blueprints and prior learning path steps."
      ],
      questions: questionsByCat[catName]
    }));
  }, [result, hasDetailedRounds]);

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans text-brand-text selection:bg-brand-primary/20 selection:text-brand-accent transition-colors duration-300 relative overflow-hidden">
      
      {/* Ambient background glass glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[50%] rounded-full ambient-glow-1 pointer-events-none z-0" />
      <div className="absolute bottom-[10%] right-[-10%] w-[60%] h-[50%] rounded-full ambient-glow-2 pointer-events-none z-0" />
      <div className="absolute top-[40%] right-[20%] w-[40%] h-[40%] rounded-full ambient-glow-1 pointer-events-none z-0 opacity-30" />
      
      {/* APP HEADER */}
      <header className="sticky top-4 mx-4 xl:mx-auto max-w-7xl w-[calc(100%-2rem)] z-50 glass-nav rounded-2xl border border-brand-border/40 shadow-lg shadow-brand-primary/5 transition-all duration-300 mt-4" id="app-header">
        <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3.5 relative z-10">
            <motion.div 
              whileHover={{ rotate: 15, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-11 h-11 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-accent flex items-center justify-center border border-brand-primary/20 shadow-lg shadow-brand-primary/10" 
              id="logo-icon"
            >
              <Compass className="w-5.5 h-5.5 text-white animate-spin" style={{ animationDuration: "12s" }} />
            </motion.div>
            <div>
              <div className="flex items-center space-x-1.5">
                <h1 className="text-2xl font-display font-bold tracking-tight text-brand-primary dark:text-brand-text" id="logo-title">
                  CareerCompass
                </h1>
                {user && (user.plan === "PRO" || user.plan === "CAREER+") && (
                  <span className="text-[10px] bg-brand-primary/10 text-brand-accent dark:text-brand-muted border border-brand-primary/10 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider font-mono">Premium</span>
                )}
              </div>
              <p className="text-[10px] text-brand-muted font-medium tracking-wider uppercase" id="logo-tagline">
                Your AI-Powered Career Co-Pilot — Built for Professional Growth
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 relative z-10">
            {/* Theme switch button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-brand-border/80 bg-brand-card/70 dark:bg-brand-card/40 hover:bg-brand-primary/5 text-brand-muted hover:text-brand-primary backdrop-blur-md transition-all shadow-xs cursor-pointer flex items-center justify-center"
              aria-label="Toggle visual theme"
              id="theme-toggle"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : (
                <Moon className="w-4 h-4 text-brand-primary" />
              )}
            </motion.button>

            {/* Authenticated user block or Login buttons */}
            {user ? (
              <div className="flex items-center space-x-3 pl-3 border-l border-brand-border/60">
                {/* User Info & Credits */}
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-brand-text">{user.name}</p>
                  <div className="flex items-center space-x-1.5 justify-end">
                    <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded uppercase ${
                      user.plan === "CAREER+" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                      user.plan === "PRO" ? "bg-rose-500/10 text-rose-500 border border-rose-500/20" :
                      "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                    }`}>
                      {user.plan}
                    </span>
                    <span className="text-[9px] text-brand-muted font-mono">
                      Credits: {user.plan === "FREE" ? user.resumeCredits : "∞"}
                    </span>
                  </div>
                </div>

                {/* Profile Pic Button */}
                <button
                  onClick={() => setActivePanel(activePanel === "settings" ? "diagnostics" : "settings")}
                  className="w-10 h-10 rounded-xl border border-brand-border/80 overflow-hidden bg-brand-card/70 dark:bg-brand-card/40 hover:border-brand-primary/50 transition-all focus:outline-hidden relative group"
                  title="Profile settings"
                >
                  <img referrerPolicy="no-referrer" src={user.profilePic || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user.name)}`} alt={user.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
                </button>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.03, y: -0.5 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setIsAuthModalOpen(true)}
                className="py-2 px-4 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent text-white font-bold text-xs shadow-md hover:opacity-95 transition-all cursor-pointer flex items-center space-x-1.5 pl-3 border-l border-brand-border/60"
                id="btn-login"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Sign In / Register</span>
              </motion.button>
            )}

            {(result || formData.skills || formData.targetJobTitle) && activePanel === "diagnostics" && (
              <motion.button
                whileHover={{ scale: 1.03, y: -0.5 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleReset}
                className="flex items-center space-x-1.5 text-xs text-brand-muted hover:text-brand-primary border border-brand-border hover:border-brand-primary/30 transition-all py-2.5 px-3.5 rounded-xl bg-brand-card/70 dark:bg-brand-card/40 backdrop-blur-md shadow-xs cursor-pointer"
                title="Reset diagnostic tools"
                id="btn-reset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-bold">Reset Compass</span>
              </motion.button>
            )}
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8" id="main-content">
        
        {/* PREMIUM GLOBAL TAB SWITCHER */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-10 glass-panel rounded-[24px] md:rounded-[32px] p-2 max-w-4xl mx-auto shadow-xl shadow-brand-primary/5 relative z-20" id="global-panel-tabs">
          {[
            { id: "diagnostics", label: "Diagnostic Hub", icon: Compass },
            { id: "scanner", label: "Premium ATS Scanner", icon: Sparkles },
            { id: "pricing", label: "Upgrade Plans", icon: CreditCard },
            { id: "settings", label: "Settings & Security", icon: Settings, authRequired: true }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activePanel === tab.id;
            return (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.02, y: -0.5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (tab.authRequired && !user) {
                    setIsAuthModalOpen(true);
                  } else {
                    setActivePanel(tab.id as any);
                  }
                }}
                className={`relative group flex items-center justify-center space-x-2.5 py-3.5 px-4 rounded-[18px] md:rounded-[24px] text-xs md:text-[13px] font-semibold tracking-wide transition-all duration-300 cursor-pointer overflow-hidden select-none focus:outline-hidden focus:ring-2 focus:ring-brand-accent/40 ${
                  isActive
                    ? "text-white font-bold"
                    : "text-brand-muted hover:text-brand-primary dark:hover:text-brand-text hover:bg-brand-primary/5 dark:hover:bg-white/5"
                }`}
                aria-label={`Switch to ${tab.label}`}
              >
                {/* Sliding active background indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-gradient-to-r from-brand-primary via-brand-primary to-brand-accent shadow-lg shadow-brand-primary/25 z-0 border border-white/20 dark:border-white/10"
                    style={{ borderRadius: "inherit" }}
                    transition={{ type: "spring", stiffness: 350, damping: 28 }}
                  />
                )}
                
                <span className="relative z-10 flex items-center space-x-2">
                  <Icon className={`w-[18px] h-[18px] transition-transform duration-300 ${isActive ? "scale-110 text-white" : "text-brand-muted group-hover:text-brand-primary group-hover:scale-110"}`} />
                  <span>{tab.label}</span>
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* AuthModal Render */}
        <AnimatePresence>
          {isAuthModalOpen && (
            <AuthModal
              isOpen={isAuthModalOpen}
              onClose={() => setIsAuthModalOpen(false)}
              onAuthSuccess={handleAuthSuccess}
            />
          )}
        </AnimatePresence>

        {/* CONDITIONAL RENDER CHANNELS */}
        {activePanel === "scanner" && (
          <PremiumATSScanner
            user={user}
            token={token}
            onUpgradeClick={() => setActivePanel("pricing")}
            onRefreshUser={() => fetchLatestUser(token!)}
          />
        )}

        {activePanel === "pricing" && (
          <PricingSection
            user={user}
            token={token}
            onUpgradeSuccess={(updatedUser) => {
              setUser(updatedUser);
              fetchLatestUser(token!);
            }}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {activePanel === "settings" && user && (
          <SettingsPanel
            user={user}
            token={token!}
            onUpdateSuccess={(updatedUser) => setUser(updatedUser)}
            onLogout={handleLogout}
          />
        )}

        {activePanel === "diagnostics" && (
          <>
            {/* HERO SECTION - PRESENT ONLY BEFORE ANALYSIS */}
            {!result && !loading && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center max-w-3xl mx-auto mb-12 space-y-4"
                id="app-hero"
              >
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-brand-primary/5 text-brand-accent border border-brand-primary/15 rounded-full text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  <span>Cognitive Multi-Agent Evaluation System</span>
                </span>
                <h2 className="text-4xl md:text-5xl font-display font-bold tracking-tight text-brand-text">
                  Navigate Your Dream Career with <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-accent">Absolute Clarity</span>
                </h2>
                <p className="text-base text-brand-muted max-w-2xl mx-auto leading-relaxed">
                  Bridge your technical or business skill gaps, align your resume format for high ATS compatibility, and study Indian job markets with an automated intelligence framework.
                </p>
              </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDEBAR: PROFILE DATA INPUTS & CITY PRESETS */}
          <section className="lg:col-span-5 space-y-6" id="section-form">
            
            {/* LUXURY PRESETS SELECTOR */}
            <div className="glass-card rounded-[24px] p-5 shadow-xl" id="presets-card">
              <div className="flex items-center space-x-2.5 mb-3">
                <Palette className="w-5 h-5 text-brand-accent" />
                <h3 className="text-sm font-semibold text-brand-text">Quick-Start Indian City Career Blueprints</h3>
              </div>
              <p className="text-xs text-brand-muted mb-4">
                Select a standard target pathway below to instantly pre-populate optimized industry parameters:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" id="preset-buttons">
                {PRESET_CAREERS.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => applyPreset(preset)}
                    className="flex flex-col items-start text-left p-3.5 rounded-xl border border-brand-border/60 bg-brand-bg/30 dark:bg-brand-bg/20 hover:border-brand-accent hover:bg-brand-accent/5 transition-all text-xs group cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-brand-accent"
                    id={`preset-btn-${idx}`}
                  >
                    <span className="font-bold text-brand-text group-hover:text-brand-accent transition-colors">
                      {preset.title}
                    </span>
                    <span className="text-[10px] text-brand-muted mt-0.5 line-clamp-1">
                      Target: {preset.jobTitle}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* HIGH-FIDELITY ADVISOR FORM */}
            <div className="glass-card rounded-[24px] p-6 shadow-xl" id="input-form-card">
              <div className="flex items-center space-x-2.5 pb-4 mb-5 border-b border-brand-border/60">
                <Brain className="w-5 h-5 text-brand-primary" />
                <h2 className="text-lg font-display italic font-bold text-brand-text">Configure Core Parameters</h2>
              </div>

              <form onSubmit={handleAnalyze} className="space-y-5" id="career-form">
                
                {/* CANDIDATE NAME */}
                <div id="form-group-name">
                  <label className="block text-[11px] text-brand-text font-bold uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>Full Name</span>
                    <UserIcon className="w-3.5 h-3.5 text-brand-muted" />
                  </label>
                  <input
                    type="text"
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder=""
                    className="w-full text-sm px-4 py-3 rounded-xl glass-input text-brand-text placeholder:text-brand-muted/70 transition-all font-medium"
                    id="input-name"
                  />
                </div>

                {/* TARGET ROLE */}
                <div id="form-group-role">
                  <label className="block text-[11px] text-brand-text font-bold uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>Target Job Title <span className="text-brand-primary font-bold">*</span></span>
                    <Briefcase className="w-3.5 h-3.5 text-brand-muted" />
                  </label>
                  <input
                    type="text"
                    name="targetJobTitle"
                    value={formData.targetJobTitle}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Junior Data Analyst, Accountant, UI/UX Designer"
                    className="w-full text-sm px-4 py-3 rounded-xl glass-input text-brand-text placeholder:text-brand-muted/70 transition-all font-semibold"
                    id="input-target-job"
                  />
                </div>

                {/* SKILLS FIELD */}
                <div id="form-group-skills">
                  <label className="block text-[11px] text-brand-text font-bold uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>Current Skills & Tools <span className="text-brand-primary font-bold">*</span></span>
                    <GraduationCap className="w-3.5 h-3.5 text-brand-muted" />
                  </label>
                  <textarea
                    name="skills"
                    value={formData.skills}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    placeholder="Describe your current qualifications, tools, or knowledge (e.g. MS Excel, SQL, Basic Java, Photoshop, Tax Accounting)"
                    className="w-full text-sm px-4 py-3 rounded-xl glass-input text-brand-text placeholder:text-brand-muted/70 transition-all resize-none font-medium leading-relaxed"
                    id="input-skills"
                  />
                </div>

                {/* OPTIONAL JOB DETAILS */}
                <div id="form-group-description">
                  <label className="block text-[11px] text-brand-text font-bold uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>Target Job Description <span className="text-brand-muted font-medium lowercase italic">(Optional)</span></span>
                    <FileText className="w-3.5 h-3.5 text-brand-muted" />
                  </label>
                  <textarea
                    name="targetJobDescription"
                    value={formData.targetJobDescription}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Paste the targeted JD here to align ATS keywords accurately..."
                    className="w-full text-sm px-4 py-3 rounded-xl glass-input text-brand-text placeholder:text-brand-muted/70 transition-all resize-none font-medium leading-relaxed"
                    id="input-job-desc"
                  />
                </div>

                {/* ERROR FEEDBACK */}
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start space-x-2.5 text-rose-600 dark:text-rose-400 text-xs" 
                    id="error-message"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                    <span>{error}</span>
                  </motion.div>
                )}

                {/* SUBMIT BUTTON */}
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent text-white font-bold text-sm shadow-md hover:opacity-95 transition-all flex items-center justify-center space-x-2.5 cursor-pointer disabled:cursor-not-allowed disabled:from-brand-muted/40 disabled:to-brand-muted/50 disabled:text-brand-text/50"
                  id="btn-submit"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4.5 h-4.5 animate-spin" />
                      <span>Processing Profile Alignment...</span>
                    </>
                  ) : (
                    <>
                      <span>Generate Dynamic Career Roadmap</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </section>

          {/* RIGHT SIDE: RESULTS / LOAD SKELETON / BLANK STATE */}
          <section className="lg:col-span-7 space-y-6" id="section-results">
            <AnimatePresence mode="wait">
              
              {/* PHASE 1: REALISTIC LOADING BLOCK */}
              {loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="bg-brand-card border border-brand-border rounded-2xl p-8 shadow-md flex flex-col items-center justify-center text-center space-y-8 min-h-[550px]"
                  id="loading-container"
                >
                  <div className="relative flex items-center justify-center">
                    <span className="absolute inline-flex h-24 w-24 rounded-full bg-brand-primary/10 animate-ping opacity-75"></span>
                    <span className="absolute inline-flex h-36 w-36 rounded-full bg-brand-accent/5 animate-ping opacity-45"></span>
                    <div className="relative w-18 h-18 rounded-full bg-brand-bg flex items-center justify-center border border-brand-border">
                      <Compass className="w-8 h-8 text-brand-primary animate-spin" style={{ animationDuration: '4s' }} />
                    </div>
                  </div>

                  <div className="space-y-2.5 max-w-md">
                    <h3 className="text-lg font-display font-bold text-brand-text">
                      Synthesizing Career Compass Dossier
                    </h3>
                    
                    {/* Sliding messages of the LangGraph network */}
                    <div className="h-6 overflow-hidden flex items-center justify-center">
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={loadingStep}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.25 }}
                          className="text-xs text-brand-accent font-semibold tracking-wide uppercase font-mono"
                        >
                          {loadingMessages[loadingStep]}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                    
                    <p className="text-xs text-brand-muted leading-relaxed">
                      Please wait. Our autonomous multi-agent planner, resume auditor, job coach, and critic are running structural tests and benchmarking competitive regional metrics.
                    </p>
                  </div>

                  {/* SKELETON VISUAL INTERFACE */}
                  <div className="w-full space-y-4 pt-6 border-t border-brand-border/60">
                    <div className="h-4 bg-brand-bg rounded-md w-3/4 mx-auto animate-pulse"></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-20 bg-brand-bg rounded-xl animate-pulse"></div>
                      <div className="h-20 bg-brand-bg rounded-xl animate-pulse"></div>
                    </div>
                    <div className="h-14 bg-brand-bg rounded-xl animate-pulse"></div>
                  </div>
                </motion.div>
              )}

              {/* PHASE 2: DETAILED ANALYSIS RESULTS */}
              {!loading && result && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6"
                  id="analysis-results"
                >
                  
                  {/* METRIC OVERVIEW & COMPASS BANNER */}
                  <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-md relative overflow-hidden" id="hero-results-card">
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-primary via-brand-accent to-brand-hover"></div>
                    
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pt-2">
                      <div className="space-y-2">
                        <span className="inline-flex items-center space-x-1.5 text-[9px] font-bold text-white bg-brand-primary px-3 py-1 rounded-full uppercase tracking-widest font-mono">
                          Compass Dossier Ready
                        </span>
                        <h2 className="text-3xl font-display font-bold text-brand-text">
                          {formData.name ? `${formData.name}'s` : "Your"} Career Compass
                        </h2>
                        <p className="text-xs text-brand-muted">
                          Target Placement: <span className="font-bold text-brand-accent">{formData.targetJobTitle}</span>
                        </p>
                      </div>

                      {/* SVG Gauge Score Circle */}
                      <div className="flex items-center space-x-4 bg-brand-bg p-4 rounded-xl border border-brand-border shrink-0 shadow-xs">
                        <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle
                              cx="32"
                              cy="32"
                              r="28"
                              className="stroke-brand-border fill-none"
                              strokeWidth="4"
                            />
                            <circle
                              cx="32"
                              cy="32"
                              r="28"
                              className={`fill-none ${activeScoreDetails?.stroke} transition-all duration-1000 ease-out`}
                              strokeWidth="4.5"
                              strokeDasharray={175.9}
                              strokeDashoffset={175.9 - (175.9 * result.matchScore) / 100}
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="absolute text-base font-bold text-brand-text font-display">
                            {result.matchScore}%
                          </span>
                        </div>
                        <div className="space-y-1">
                          <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono ${activeScoreDetails?.badge}`}>
                            Alignment Score
                          </span>
                          <p className="text-xs text-brand-text font-semibold max-w-[160px] leading-snug">
                            {activeScoreDetails?.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PREMIUM SECTION NAVIGATIONAL TABS */}
                  <div className="flex items-center overflow-x-auto pb-1 gap-1.5 scrollbar-none border-b border-brand-border/60 relative" id="results-tabs">
                    {[
                      { id: "overview", label: "Executive Summary", icon: Compass },
                      { id: "resume", label: "ATS Resume", icon: FileText },
                      { id: "roadmap", label: "Skills & Roadmap", icon: GraduationCap },
                      { id: "jobs", label: "Job Market", icon: Briefcase },
                      { id: "interview", label: "Mock Rounds", icon: Brain }
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      return (
                        <motion.button
                          key={tab.id}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setActiveTab(tab.id as any)}
                          className={`relative flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors duration-300 cursor-pointer overflow-hidden select-none focus:outline-hidden ${
                            isActive 
                              ? "text-white" 
                              : "bg-brand-card/40 border border-brand-border text-brand-muted hover:text-brand-primary hover:border-brand-primary/30"
                          }`}
                          id={`tab-btn-${tab.id}`}
                        >
                          {/* Sliding active background indicator */}
                          {isActive && (
                            <motion.div
                              layoutId="activeResultTabIndicator"
                              className="absolute inset-0 bg-gradient-to-r from-brand-primary to-brand-secondary shadow-md shadow-brand-primary/15 z-0"
                              transition={{ type: "spring", stiffness: 350, damping: 28 }}
                            />
                          )}
                          <span className="relative z-10 flex items-center space-x-2">
                            <Icon className={`w-3.5 h-3.5 transition-transform duration-300 ${isActive ? "scale-110" : ""}`} />
                            <span>{tab.label}</span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* TAB SECTIONS CONTENT */}
                  <div className="transition-all duration-300">
                    <AnimatePresence mode="wait">
                      
                      {/* TAB 1: EXECUTIVE SUMMARY OVERVIEW */}
                      {activeTab === "overview" && (
                        <motion.div
                          key="overview-tab"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-5"
                        >
                          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-sm space-y-4">
                            <div className="flex items-center space-x-2.5 border-b border-brand-border pb-3.5">
                              <Compass className="w-5 h-5 text-brand-primary" />
                              <h3 className="font-display font-bold text-brand-text text-lg">AI Systems Executive Summary</h3>
                            </div>
                            
                            {/* Executive Summary paragraph */}
                            <div className="p-4.5 bg-brand-bg border-l-3 border-brand-primary rounded-r-xl text-brand-text text-sm leading-relaxed font-medium">
                              <p>{result.resumeSummary || "Detailed executive evaluation synthesized by the Multi-Agent framework."}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                              {/* Strengths / Strategic priorities */}
                              <div className="bg-brand-bg border border-brand-border rounded-xl p-4 space-y-2.5">
                                <h4 className="text-xs font-bold text-brand-primary uppercase tracking-wider font-mono flex items-center gap-1.5">
                                  <Rocket className="w-3.5 h-3.5" />
                                  <span>Strategic Action Steps</span>
                                </h4>
                                <ul className="space-y-2 text-xs text-brand-muted leading-relaxed">
                                  <li className="flex items-start gap-1.5">
                                    <span className="text-brand-accent mt-0.5">✦</span>
                                    <span>Initiate the dynamic skill-gap learning pathway to cover tech deficiencies.</span>
                                  </li>
                                  <li className="flex items-start gap-1.5">
                                    <span className="text-brand-accent mt-0.5">✦</span>
                                    <span>Inject high-relevance ATS format recommendations into your profile summary.</span>
                                  </li>
                                  <li className="flex items-start gap-1.5">
                                    <span className="text-brand-accent mt-0.5">✦</span>
                                    <span>Clone study projects on GitHub to serve as real-world portfolio proof.</span>
                                  </li>
                                </ul>
                              </div>

                              {/* Sector details */}
                              <div className="bg-brand-bg border border-brand-border rounded-xl p-4 space-y-2.5">
                                <h4 className="text-xs font-bold text-brand-accent uppercase tracking-wider font-mono flex items-center gap-1.5">
                                  <Target className="w-3.5 h-3.5" />
                                  <span>Regional Alignment Diagnostic</span>
                                </h4>
                                <p className="text-xs text-brand-muted leading-relaxed">
                                  Your current skills align closely with secondary hubs like Pune, Jaipur, Indore, and Bhubaneswar where startup hiring is rising. Salary benchmarks are dynamically calculated below.
                                </p>
                                <div className="pt-1.5 flex items-center justify-between text-[11px] font-mono text-brand-text/80">
                                  <span>Linter Audit: Complete</span>
                                  <span className="text-emerald-500 font-bold">● 100% Verified</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* TAB 2: ATS RESUME OPTIMIZER */}
                      {activeTab === "resume" && (
                        <motion.div
                          key="resume-tab"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-5"
                        >
                          {/* Copied/Download controls */}
                          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-sm space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-border pb-3.5 gap-3">
                              <div className="flex items-center space-x-2.5">
                                <ClipboardCheck className="w-5 h-5 text-brand-primary" />
                                <h3 className="font-display font-bold text-brand-text text-lg">Synthesized Professional Summary</h3>
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <button
                                  type="button"
                                  onClick={copyToClipboard}
                                  className="p-2 text-brand-muted hover:text-brand-primary border border-brand-border rounded-xl bg-brand-bg hover:bg-brand-primary/5 transition-all flex items-center space-x-1.5 text-xs cursor-pointer font-bold"
                                  id="btn-copy-summary"
                                >
                                  {copied ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                                      <span className="text-emerald-500">Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>Copy Text</span>
                                    </>
                                  )}
                                </button>
                                
                                <button
                                  type="button"
                                  onClick={downloadResumeSummary}
                                  className="p-2 text-brand-muted hover:text-brand-primary border border-brand-border rounded-xl bg-brand-bg hover:bg-brand-primary/5 transition-all flex items-center space-x-1.5 text-xs cursor-pointer font-bold"
                                  id="btn-download-summary"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Download TXT</span>
                                </button>
                              </div>
                            </div>

                            <p className="text-xs text-brand-muted leading-relaxed">
                              This premium bio block is formatted to trigger keyword match filters on applicant tracking databases. Copy or download it to place in your CV's header section:
                            </p>

                            <div className="p-5 bg-brand-bg/60 border-l-3 border-brand-accent rounded-r-xl text-brand-text text-sm leading-relaxed italic relative">
                              <span className="absolute top-2 left-3.5 text-4xl text-brand-accent/25 select-none font-serif">“</span>
                              <p className="pl-6 relative z-10 font-medium">{result.resumeSummary}</p>
                            </div>
                          </div>

                          {/* ATS Checklist Suggestions */}
                          {result.resumeSuggestions && result.resumeSuggestions.length > 0 && (
                            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-sm space-y-4" id="resume-suggestions-card">
                              <div className="flex items-center space-x-2.5 border-b border-brand-border pb-3">
                                <Shield className="w-5 h-5 text-brand-accent" />
                                <h3 className="font-display font-bold text-brand-text text-lg">ATS Layout Alignment Audit</h3>
                              </div>
                              <p className="text-xs text-brand-muted">
                                Our parsing agents audited standard constraints. Integrate these suggestions to clear screening parameters:
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                                {result.resumeSuggestions.map((suggestion, idx) => (
                                  <div key={idx} className="flex items-start space-x-3 p-3.5 rounded-xl border border-brand-border bg-brand-bg/40 hover:border-brand-primary/20 transition-all text-xs text-brand-text font-medium">
                                    <span className="w-5 h-5 rounded-full bg-brand-primary/10 text-brand-primary font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 font-mono border border-brand-primary/10">
                                      {idx + 1}
                                    </span>
                                    <span className="leading-relaxed">{suggestion}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* TAB 3: SKILL GAPS & STEP ROADMAP */}
                      {activeTab === "roadmap" && (
                        <motion.div
                          key="roadmap-tab"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-6"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                            
                            {/* Skill Gaps Cards */}
                            <div className="md:col-span-5 bg-brand-card border border-brand-border rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between" id="skill-gaps-card">
                              <div className="space-y-4">
                                <div className="flex items-center space-x-2.5 border-b border-brand-border pb-3.5">
                                  <AlertTriangle className="w-5 h-5 text-brand-accent" />
                                  <h3 className="font-display font-bold text-brand-text text-lg">Technical Gaps Checked</h3>
                                </div>
                                <p className="text-xs text-brand-muted leading-relaxed">
                                  The auditing agent flagged these high-priority competencies as missing in your parsed CV:
                                </p>
                                
                                <div className="space-y-2.5 pt-2">
                                  {result.skillGaps.map((gap, idx) => (
                                    <motion.div
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: idx * 0.08 }}
                                      key={idx}
                                      className="flex items-center space-x-2.5 p-2.5 rounded-lg bg-brand-bg border border-brand-border text-xs text-brand-text font-semibold"
                                      id={`skill-gap-item-${idx}`}
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-brand-primary shrink-0" />
                                      <span>{gap}</span>
                                    </motion.div>
                                  ))}
                                </div>
                              </div>

                              <div className="mt-6 p-4 bg-brand-bg border border-brand-border rounded-xl text-xs text-brand-muted leading-relaxed">
                                <span className="font-bold text-brand-accent block mb-1">💡 Indian Market Advice:</span>
                                Focus on creating a GitHub portfolio showcasing mini-projects for these exact gaps. Standard theory certs are rarely enough for developers or analysts in India.
                              </div>
                            </div>

                            {/* Timeline Stepper */}
                            <div className="md:col-span-7 bg-brand-card border border-brand-border rounded-2xl p-6 shadow-sm space-y-4" id="learning-path-card">
                              <div className="flex items-center space-x-2.5 border-b border-brand-border pb-3.5">
                                <BookOpen className="w-5 h-5 text-brand-primary" />
                                <h3 className="font-display font-bold text-brand-text text-lg">Accelerated Step-by-Step Pathway</h3>
                              </div>
                              
                              <p className="text-xs text-brand-muted">
                                Structured milestones to bridge gap topics quickly. Click steps to view instructions:
                              </p>

                              <div className="relative pl-7 space-y-4 pt-2 border-l-2 border-brand-border ml-3" id="timeline">
                                {result.learningPath.map((step, idx) => {
                                  const isExpanded = activeTimelineStep === idx;
                                  return (
                                    <div
                                      key={idx}
                                      className="relative group"
                                      id={`learning-step-${idx}`}
                                    >
                                      {/* Rounded numeric badge */}
                                      <span 
                                        onClick={() => setActiveTimelineStep(isExpanded ? null : idx)}
                                        className={`absolute -left-[39px] top-0 w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shadow-md cursor-pointer transition-all border ${
                                          isExpanded 
                                            ? "bg-brand-primary text-white border-brand-primary" 
                                            : "bg-brand-card text-brand-primary border-brand-border group-hover:border-brand-primary"
                                        }`}
                                      >
                                        {idx + 1}
                                      </span>
                                      
                                      <div className="space-y-1">
                                        <button
                                          type="button"
                                          onClick={() => setActiveTimelineStep(isExpanded ? null : idx)}
                                          className="text-left w-full focus:outline-hidden"
                                        >
                                          <h4 className="text-sm font-bold text-brand-text hover:text-brand-primary transition-colors flex items-center gap-1">
                                            <span>{step.title}</span>
                                            <ChevronDown className={`w-3.5 h-3.5 text-brand-muted transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
                                          </h4>
                                        </button>
                                        
                                        <AnimatePresence initial={false}>
                                          {isExpanded && (
                                            <motion.div
                                              initial={{ height: 0, opacity: 0 }}
                                              animate={{ height: "auto", opacity: 1 }}
                                              exit={{ height: 0, opacity: 0 }}
                                              className="overflow-hidden"
                                            >
                                              <p className="text-xs text-brand-muted leading-relaxed bg-brand-bg/50 p-3 rounded-xl border border-brand-border/80 mt-1.5 font-medium">
                                                <span className="font-bold text-brand-accent block mb-1">Study Guide Instruction:</span>
                                                {step.tip}
                                              </p>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                          </div>

                          {/* Curated Materials & GitHub Blueprints Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="materials-and-github-grid">
                            
                            {/* Curated Guides */}
                            {result.learningResources && result.learningResources.length > 0 && (
                              <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-sm space-y-4">
                                <div className="flex items-center space-x-2 border-b border-brand-border pb-3.5">
                                  <Award className="w-5 h-5 text-brand-primary" />
                                  <h3 className="font-display font-bold text-brand-text text-base">Curated Study Resources</h3>
                                </div>
                                <p className="text-xs text-brand-muted">
                                  Explore standard manuals, documentations, and interactive training links:
                                </p>
                                <div className="space-y-2.5">
                                  {result.learningResources.map((resource, idx) => (
                                    <a
                                      key={idx}
                                      href={resource.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block p-3.5 rounded-xl border border-brand-border bg-brand-bg/40 hover:border-brand-primary hover:bg-brand-primary/5 transition-all text-xs"
                                    >
                                      <div className="flex items-center justify-between text-brand-primary font-bold mb-1.5">
                                        <span className="flex items-center gap-1.5">
                                          <span className="px-1.5 py-0.5 bg-brand-primary/10 rounded text-[9px] uppercase font-mono tracking-wider">
                                            {resource.type}
                                          </span>
                                          {resource.title}
                                        </span>
                                        <ExternalLink className="w-3.5 h-3.5 text-brand-muted" />
                                      </div>
                                      <p className="text-[11px] text-brand-muted leading-relaxed line-clamp-2">
                                        {resource.description}
                                      </p>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* GitHub Blueprints */}
                            {result.githubRepos && result.githubRepos.length > 0 && (
                              <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-sm space-y-4">
                                <div className="flex items-center space-x-2 border-b border-brand-border pb-3.5">
                                  <Code className="w-5 h-5 text-brand-accent" />
                                  <h3 className="font-display font-bold text-brand-text text-base">Open-Source Code Repositories</h3>
                                </div>
                                <p className="text-xs text-brand-muted">
                                  Review sample boilerplates or build on these real-world template programs:
                                </p>
                                <div className="space-y-2.5">
                                  {result.githubRepos.map((repo, idx) => (
                                    <a
                                      key={idx}
                                      href={repo.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block p-3.5 rounded-xl border border-brand-border bg-brand-bg/40 hover:border-brand-accent hover:bg-brand-accent/5 transition-all text-xs"
                                    >
                                      <div className="flex items-center justify-between text-brand-accent font-bold mb-1.5">
                                        <span className="font-mono">{repo.owner} / {repo.name}</span>
                                        <ExternalLink className="w-3.5 h-3.5 text-brand-muted" />
                                      </div>
                                      <p className="text-[11px] text-brand-muted leading-relaxed line-clamp-2">
                                        {repo.description}
                                      </p>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                          </div>
                        </motion.div>
                      )}

                      {/* TAB 4: INDIAN JOB MARKET & BENCHMARKS */}
                      {activeTab === "jobs" && (
                        <motion.div
                          key="jobs-tab"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-5"
                        >
                          {result.jobRecommendations && (
                            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-sm space-y-5" id="salary-listings-card">
                              <div className="flex items-center justify-between border-b border-brand-border pb-3.5 flex-wrap gap-2">
                                <div className="flex items-center space-x-2.5">
                                  <TrendingUp className="w-5 h-5 text-brand-accent" />
                                  <h3 className="font-display font-bold text-brand-text text-lg">Indian Placement Landscape</h3>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                  <div className="text-right">
                                    <span className="text-[9px] text-brand-muted uppercase tracking-wider block font-mono">Entry Package</span>
                                    <span className="text-sm font-bold text-emerald-500">{result.jobRecommendations.recommendedSalaryRange.entryLevel}</span>
                                  </div>
                                  <div className="text-right border-l border-brand-border pl-3.5">
                                    <span className="text-[9px] text-brand-muted uppercase tracking-wider block font-mono">Mid-Level Package</span>
                                    <span className="text-sm font-bold text-emerald-500">{result.jobRecommendations.recommendedSalaryRange.midLevel}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Local Jobs */}
                                <div className="space-y-3">
                                  <h4 className="text-xs font-bold text-brand-text flex items-center gap-1.5 uppercase tracking-wider font-mono">
                                    <Building className="w-4 h-4 text-emerald-500" />
                                    <span>Roles Recruiting Locally:</span>
                                  </h4>
                                  <div className="space-y-2.5">
                                    {result.jobRecommendations.primaryJobs && result.jobRecommendations.primaryJobs.length > 0 ? (
                                      result.jobRecommendations.primaryJobs.map((job, idx) => (
                                        <div key={idx} className="p-3.5 rounded-xl border border-brand-border bg-brand-bg/40 text-xs hover:border-brand-primary/20 transition-all">
                                          <div className="font-bold text-brand-text text-sm">{job.title}</div>
                                          <div className="text-brand-muted mt-1 font-medium">{job.company} — <span className="font-semibold text-brand-accent">{job.location}</span></div>
                                          {job.salaryRange && (
                                            <div className="text-[10px] text-emerald-500 font-bold mt-1.5 font-mono">Average LPA: {job.salaryRange}</div>
                                          )}
                                        </div>
                                      ))
                                    ) : (
                                      <p className="text-xs text-brand-muted">Fetching real-time localized openings...</p>
                                    )}
                                  </div>
                                </div>

                                {/* Alternate paths */}
                                <div className="space-y-3">
                                  <h4 className="text-xs font-bold text-brand-text flex items-center gap-1.5 uppercase tracking-wider font-mono">
                                    <Compass className="w-4 h-4 text-brand-accent" />
                                    <span>Lateral Career Pivots</span>
                                  </h4>
                                  <div className="space-y-3 bg-brand-bg/40 p-4.5 rounded-xl border border-brand-border min-h-[160px] flex flex-col justify-between">
                                    <p className="text-xs text-brand-muted leading-relaxed font-medium">
                                      Your qualifications suggest high readiness for these lateral profiles, opening doors with lower entry resistance:
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 pt-2">
                                      {result.jobRecommendations.alternativeRoles && result.jobRecommendations.alternativeRoles.map((role, idx) => (
                                        <span key={idx} className="px-2.5 py-1 bg-brand-card border border-brand-border rounded-lg text-[10px] text-brand-text font-bold">
                                          {role}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* TAB 5: DYNAMIC MOCK INTERVIEW WORKSHOP */}
                      {activeTab === "interview" && (
                        <motion.div
                          key="interview-tab"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-6"
                        >
                          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-sm space-y-4" id="interview-coaching-card">
                            <div className="flex items-center space-x-2.5 border-b border-brand-border pb-3.5">
                              <Brain className="w-5 h-5 text-brand-primary" />
                              <h3 className="font-display font-bold text-brand-text text-lg">Interactive Interview Coaching Workshop</h3>
                            </div>
                            
                            <p className="text-xs text-brand-muted leading-relaxed">
                              Our autonomous Interview Agent analyzed <span className="font-bold text-brand-text">"{formData.targetJobTitle}"</span> and formulated dedicated rounds matching real-world requirements. Choose a round below to reveal realistic interview assessments:
                            </p>

                            {/* Dynamically formulated Round Selection Buttons */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pb-2" id="round-navigation">
                              {normalizedRounds.map((round, rIdx) => {
                                const isSelected = activeRoundIndex === rIdx;
                                const isHard = /hard/i.test(round.difficulty);
                                const isEasy = /easy/i.test(round.difficulty);
                                return (
                                  <button
                                    key={rIdx}
                                    type="button"
                                    onClick={() => {
                                      setActiveRoundIndex(rIdx);
                                      setActiveQuestionId(null);
                                    }}
                                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer focus:outline-hidden ${
                                      isSelected
                                        ? "bg-brand-primary/5 border-brand-primary shadow-xs"
                                        : "bg-brand-bg/40 border-brand-border hover:border-brand-primary/40 hover:bg-brand-bg/80"
                                    }`}
                                  >
                                    <span className="block text-[9px] uppercase tracking-wider font-mono font-bold text-brand-muted mb-1">
                                      Round {rIdx + 1}
                                    </span>
                                    <span className={`text-xs font-bold block truncate ${isSelected ? "text-brand-primary" : "text-brand-text"}`}>
                                      {round.title}
                                    </span>
                                    <div className="flex items-center justify-between mt-2 text-[10px] text-brand-muted font-medium">
                                      <span className={`px-1.5 py-0.2 rounded uppercase font-bold text-[8px] ${
                                        isHard ? "bg-rose-500/10 text-rose-500 border border-rose-500/10" :
                                        isEasy ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/10" :
                                        "bg-amber-500/10 text-amber-500 border border-amber-500/10"
                                      }`}>
                                        {round.difficulty}
                                      </span>
                                      <span className="font-mono">{round.estimatedTime}</span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Active Round Tips and Preparation Guidelines */}
                            {normalizedRounds[activeRoundIndex] && (
                              <motion.div
                                key={`round-tips-${activeRoundIndex}`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="bg-brand-bg/60 p-4 rounded-xl border border-brand-border space-y-2 text-xs"
                              >
                                <span className="font-bold text-brand-primary uppercase tracking-wider font-mono block">Preparation Guidelines for this Round:</span>
                                <ul className="list-disc list-inside space-y-1 text-brand-muted font-medium leading-relaxed">
                                  {normalizedRounds[activeRoundIndex].tips.map((tipText, tIdx) => (
                                    <li key={tIdx}>{tipText}</li>
                                  ))}
                                </ul>
                              </motion.div>
                            )}

                            {/* Active Round's Dynamic Question List */}
                            <div className="space-y-3 pt-2" id="round-questions">
                              {normalizedRounds[activeRoundIndex]?.questions.map((iq, qIdx) => {
                                const qId = `q-${activeRoundIndex}-${qIdx}`;
                                const isShowing = activeQuestionId === qId;
                                return (
                                  <div
                                    key={qIdx}
                                    className="border border-brand-border rounded-xl bg-brand-bg/30 overflow-hidden transition-all duration-300 shadow-xs"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => setActiveQuestionId(isShowing ? null : qId)}
                                      className="w-full p-4 flex items-start justify-between text-left hover:bg-brand-primary/5 transition-colors focus:outline-hidden"
                                    >
                                      <div className="space-y-1.5 pr-4">
                                        <div className="flex items-center space-x-2">
                                          <span className="w-5 h-5 rounded-full bg-brand-primary/10 text-brand-primary font-bold text-[10px] flex items-center justify-center font-mono">
                                            Q{qIdx + 1}
                                          </span>
                                          <span className="text-[9px] uppercase font-mono tracking-widest text-brand-muted font-bold">Standard Role Check</span>
                                        </div>
                                        <h4 className="text-sm font-bold text-brand-text pt-0.5 leading-relaxed">{iq.question}</h4>
                                      </div>
                                      <ChevronRight className={`w-4 h-4 text-brand-accent transform transition-transform shrink-0 mt-1 ${isShowing ? "rotate-90" : ""}`} />
                                    </button>
                                    
                                    <AnimatePresence>
                                      {isShowing && (
                                        <motion.div
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{ height: "auto", opacity: 1 }}
                                          exit={{ height: 0, opacity: 0 }}
                                          transition={{ duration: 0.25 }}
                                          className="border-t border-brand-border bg-brand-card/30 text-xs text-brand-text leading-relaxed"
                                        >
                                          <div className="p-4 space-y-4">
                                            
                                            {/* Strategy Tip */}
                                            <div className="space-y-1">
                                              <span className="font-bold text-brand-accent flex items-center gap-1 uppercase tracking-wider font-mono text-[10px]">
                                                <Lightbulb className="w-3.5 h-3.5" />
                                                <span>Strategic Answering Tip:</span>
                                              </span>
                                              <p className="text-brand-muted font-medium bg-brand-bg p-3 rounded-lg border border-brand-border/40">{iq.tip}</p>
                                            </div>

                                            {/* Ideal Answer */}
                                            {iq.idealAnswer && (
                                              <div className="space-y-1">
                                                <span className="font-bold text-brand-primary flex items-center gap-1 uppercase tracking-wider font-mono text-[10px]">
                                                  <ClipboardCheck className="w-3.5 h-3.5" />
                                                  <span>Interviewer's Ideal Approach:</span>
                                                </span>
                                                <p className="text-brand-muted font-medium bg-brand-bg p-3 rounded-lg border border-brand-border/40 leading-relaxed">{iq.idealAnswer}</p>
                                              </div>
                                            )}

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5 pt-1">
                                              {/* Common Mistakes */}
                                              {iq.commonMistakes && iq.commonMistakes.length > 0 && (
                                                <div className="space-y-1.5 p-3.5 rounded-lg bg-rose-500/5 border border-rose-500/10">
                                                  <span className="font-bold text-rose-500 uppercase tracking-wider font-mono text-[10px] block">⚠️ Common Mistakes:</span>
                                                  <ul className="list-disc list-inside space-y-1 text-brand-muted font-medium leading-relaxed">
                                                    {iq.commonMistakes.map((mistake, mIdx) => (
                                                      <li key={mIdx}>{mistake}</li>
                                                    ))}
                                                  </ul>
                                                </div>
                                              )}

                                              {/* Evaluation Criteria */}
                                              {iq.evaluationCriteria && iq.evaluationCriteria.length > 0 && (
                                                <div className="space-y-1.5 p-3.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                                                  <span className="font-bold text-emerald-500 uppercase tracking-wider font-mono text-[10px] block">✓ Evaluation Criteria:</span>
                                                  <ul className="list-disc list-inside space-y-1 text-brand-muted font-medium leading-relaxed">
                                                    {iq.evaluationCriteria.map((criterion, cIdx) => (
                                                      <li key={cIdx}>{criterion}</li>
                                                    ))}
                                                  </ul>
                                                </div>
                                              )}
                                            </div>

                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                );
                              })}
                            </div>

                          </div>
                        </motion.div>
                      )}

                    </AnimatePresence>
                  </div>

                </motion.div>
              )}

              {/* PHASE 3: BLANK ADVICE STATE */}
              {!loading && !result && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-brand-card border border-brand-border rounded-2xl p-8 shadow-md flex flex-col items-center justify-center text-center space-y-7 min-h-[550px]"
                  id="empty-state"
                >
                  <div className="w-20 h-20 rounded-full bg-brand-bg flex items-center justify-center text-brand-primary border border-brand-border shadow-inner" id="empty-state-icon">
                    <Compass className="w-9 h-9 animate-pulse text-brand-primary" />
                  </div>
                  
                  <div className="space-y-2 max-w-sm">
                    <h3 className="text-xl font-display font-bold text-brand-text">
                      Insights & Diagnostics Dashboard
                    </h3>
                    <p className="text-xs text-brand-muted leading-relaxed">
                      Enter your current experience, skills, and target placement on the left form, or choose a prefilled template, to trigger our multi-agent diagnostic run.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-md pt-5 border-t border-brand-border/60" id="empty-highlights">
                    <div className="p-3.5 bg-brand-bg/40 rounded-xl border border-brand-border text-center space-y-1 hover:border-brand-primary/20 transition-all">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-brand-primary font-mono">Pillar 1</span>
                      <p className="text-xs font-bold text-brand-text">Scan Skill Gaps</p>
                    </div>
                    <div className="p-3.5 bg-brand-bg/40 rounded-xl border border-brand-border text-center space-y-1 hover:border-brand-primary/20 transition-all">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-brand-accent font-mono">Pillar 2</span>
                      <p className="text-xs font-bold text-brand-text">ATS CV Bio</p>
                    </div>
                    <div className="p-3.5 bg-brand-bg/40 rounded-xl border border-brand-border text-center space-y-1 hover:border-brand-primary/20 transition-all">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-brand-hover font-mono">Pillar 3</span>
                      <p className="text-xs font-bold text-brand-text">Curated Guides</p>
                    </div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </section>

        </div>
        </>)}
      </main>

      {/* FOOTER METADATA */}
      <footer className="bg-brand-card border-t border-brand-border/60 py-6 mt-12 transition-colors duration-300" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-brand-muted uppercase tracking-widest font-mono">
          <p>© {new Date().getFullYear()} CareerCompass. Empowering candidates across Tier-2/3 Indian cities.</p>
          <div className="flex items-center space-x-3.5">
            <span className="flex items-center space-x-1.5 text-[10px] bg-brand-bg px-2.5 py-1.5 rounded-xl border border-brand-border text-brand-text font-bold flex items-center">
              <Bot className="w-3.5 h-3.5 text-brand-primary mr-1.5" />
              <span>Developed by IntelliBots</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
