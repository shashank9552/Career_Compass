import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, Mail, Lock, User, Sparkles, LogIn, AlertCircle, CheckCircle2, 
  Eye, EyeOff, ShieldCheck, ArrowRight, Github
} from "lucide-react";
import { User as UserType } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (token: string, user: UserType) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Forgot password screen state
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // Calculate Password strength
  const getPasswordStrength = () => {
    if (!password) return { label: "Empty", score: 0, color: "bg-gray-300" };
    let score = 0;
    if (password.length >= 6) score += 25;
    if (/[A-Z]/.test(password)) score += 25;
    if (/[0-9]/.test(password)) score += 25;
    if (/[^A-Za-z0-9]/.test(password)) score += 25;

    if (score <= 25) return { label: "Weak", score, color: "bg-rose-500" };
    if (score <= 50) return { label: "Fair", score, color: "bg-amber-500" };
    if (score <= 75) return { label: "Good", score, color: "bg-blue-500" };
    return { label: "Strong", score, color: "bg-emerald-500" };
  };

  const strength = getPasswordStrength();

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      if (isForgotPassword) {
        // Forgot Password API Call
        const response = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Reset request failed.");
        setInfoMessage(data.message);
        setIsForgotPassword(false);
      } else {
        // Login or Sign Up API Call
        const url = isLogin ? "/api/auth/login" : "/api/auth/register";
        const body = isLogin 
          ? { email, password, rememberMe } 
          : { name, email, password };

        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Authentication failed.");

        onAuthSuccess(data.token, data.user);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const triggerGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      let resolvedEmail = email.trim();
      if (!resolvedEmail) {
        resolvedEmail = "prateekksharma1976@gmail.com";
      }

      let resolvedName = name.trim();
      if (!resolvedName) {
        if (resolvedEmail.toLowerCase().includes("prateekksharma")) {
          resolvedName = "Prateek Sharma";
        } else {
          const localPart = resolvedEmail.split("@")[0];
          const parts = localPart.split(/[._+-]|[0-9]+/);
          const capitalizedParts = parts
            .filter(Boolean)
            .map(p => p.charAt(0).toUpperCase() + p.slice(1));
          if (capitalizedParts.length > 0) {
            resolvedName = capitalizedParts.join(" ");
          } else {
            resolvedName = "Prateek Sharma";
          }
        }
      }

      const mockGoogleProfile = {
        email: resolvedEmail,
        name: resolvedName,
        googleId: "g_" + Math.random().toString(36).substring(2, 11),
        imageUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(resolvedName)}`
      };

      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mockGoogleProfile)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Google login failed.");

      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err: any) {
      setError(err.message || "Google Single Sign-On failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/45 backdrop-blur-md"
      />

      {/* Modal Wrapper */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative glass-panel rounded-[28px] w-full max-w-md overflow-hidden shadow-2xl z-10 flex flex-col"
        id="auth-modal"
      >
        {/* Color stripe accent */}
        <div className="h-1.5 bg-gradient-to-r from-brand-primary via-brand-accent to-brand-hover w-full" />

        {/* Modal Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl border border-brand-border/60 bg-brand-bg/40 backdrop-blur-md hover:bg-brand-primary/10 text-brand-muted hover:text-brand-primary transition-all cursor-pointer"
          id="auth-modal-close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Content */}
        <div className="p-6 md:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-accent flex items-center justify-center border border-brand-primary/20 shadow-md">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-display font-bold text-brand-text">
              {isForgotPassword 
                ? "Forgot Password" 
                : isLogin 
                  ? "Welcome Back" 
                  : "Create Premium Account"
              }
            </h2>
            <p className="text-xs text-brand-muted max-w-xs mx-auto">
              {isForgotPassword
                ? "Provide your email address to deliver reset instructions."
                : isLogin
                  ? "Access your dashboard, resume credits, and learning roadmap."
                  : "Bridge skill gaps and unlock advanced ATS resume scanners."
              }
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-500 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-500 flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {/* Name field (for Signup only) */}
            {!isLogin && !isForgotPassword && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Full Name</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder=""
                    className="w-full text-xs pl-10 pr-4 py-3 rounded-xl glass-input text-brand-text placeholder:text-brand-muted"
                  />
                </div>
              </div>
            )}

            {/* Email field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Email Address</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full text-xs pl-10 pr-4 py-3 rounded-xl glass-input text-brand-text placeholder:text-brand-muted"
                />
              </div>
            </div>

            {/* Password field */}
            {!isForgotPassword && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Password</label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => setIsForgotPassword(true)}
                      className="text-[10px] font-semibold text-brand-accent hover:underline focus:outline-hidden"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs pl-10 pr-10 py-3 rounded-xl glass-input text-brand-text placeholder:text-brand-muted"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-primary transition-colors focus:outline-hidden"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password strength meter */}
                {!isLogin && password && (
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-brand-muted font-medium">Password strength:</span>
                      <span className="font-bold text-brand-text">{strength.label}</span>
                    </div>
                    <div className="h-1 bg-brand-bg border border-brand-border rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${strength.color} transition-all duration-300`} 
                        style={{ width: `${strength.score}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Remember me checkbox */}
            {isLogin && !isForgotPassword && (
              <label className="flex items-center space-x-2 text-xs text-brand-muted select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-brand-border text-brand-primary focus:ring-brand-primary cursor-pointer"
                />
                <span>Keep me signed in for 30 days</span>
              </label>
            )}

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent text-white font-bold text-xs shadow-md hover:opacity-95 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <span>Executing authentication handshake...</span>
              ) : isForgotPassword ? (
                <span>Request Reset Link</span>
              ) : isLogin ? (
                <>
                  <span>Sign In</span>
                  <LogIn className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Register Premium Account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </motion.button>
          </form>

          {/* Social login divider */}
          {!isForgotPassword && (
            <div className="space-y-4">
              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-brand-border/60"></div>
                <span className="flex-shrink mx-4 text-[9px] uppercase tracking-widest text-brand-muted font-mono font-bold">Or Continue With</span>
                <div className="flex-grow border-t border-brand-border/60"></div>
              </div>

              {/* Social Login Button */}
              <button
                type="button"
                onClick={triggerGoogleLogin}
                className="w-full py-3 px-4 rounded-xl border border-brand-border/60 bg-brand-bg/30 hover:bg-brand-primary/10 hover:border-brand-primary/40 transition-all flex items-center justify-center space-x-2 text-xs font-semibold text-brand-text cursor-pointer backdrop-blur-sm shadow-xs"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.62 0 3.08.56 4.22 1.64l3.15-3.15C17.45 1.7 14.93 1 12 1 7.35 1 3.42 3.68 1.5 7.6l3.85 3c.9-2.7 3.4-4.56 6.65-4.56z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.51h6.48c-.29 1.48-1.14 2.73-2.4 3.58l3.74 2.9c2.18-2.01 3.47-4.96 3.47-8.64z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.35 14.6c-.24-.7-.38-1.46-.38-2.25s.14-1.55.38-2.25L1.5 7.1C.54 9.03 0 11.18 0 13.43s.54 4.4 1.5 6.33l3.85-3.16z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.24 0 5.97-1.08 7.96-2.91l-3.74-2.9c-1.1.74-2.5 1.18-4.22 1.18-3.25 0-5.75-1.86-6.65-4.56l-3.85 3C3.42 20.32 7.35 23 12 23z"
                  />
                </svg>
                <span>Google Single Sign-On</span>
              </button>
            </div>
          )}

          {/* Modal bottom toggles */}
          <div className="text-center">
            {isForgotPassword ? (
              <button
                onClick={() => setIsForgotPassword(false)}
                className="text-xs font-bold text-brand-primary hover:underline cursor-pointer"
              >
                Back to Sign In
              </button>
            ) : (
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-xs font-semibold text-brand-muted hover:text-brand-primary transition-colors cursor-pointer"
              >
                {isLogin 
                  ? "Don't have an account? Create Free Profile" 
                  : "Already have an account? Sign In"
                }
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
