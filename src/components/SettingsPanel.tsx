import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  User, Lock, Sparkles, CheckCircle2, AlertTriangle, LogOut, Trash2, ShieldCheck, CreditCard
} from "lucide-react";
import { User as UserType } from "../types";

interface SettingsPanelProps {
  user: UserType;
  token: string;
  onUpdateSuccess: (user: any) => void;
  onLogout: () => void;
}

export default function SettingsPanel({ user, token, onUpdateSuccess, onLogout }: SettingsPanelProps) {
  // Profile settings state
  const [name, setName] = useState(user.name);
  const [roleInput, setRoleInput] = useState("");
  const [targetRoles, setTargetRoles] = useState<string[]>(user.targetRoles || []);
  const [learningProgress, setLearningProgress] = useState(user.learningProgress || 0);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Cancellation state
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelSuccess, setCancelSuccess] = useState<string | null>(null);

  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (roleInput.trim() && !targetRoles.includes(roleInput.trim())) {
      setTargetRoles([...targetRoles, roleInput.trim()]);
      setRoleInput("");
    }
  };

  const handleRemoveRole = (role: string) => {
    setTargetRoles(targetRoles.filter((r) => r !== role));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileSuccess(null);
    setProfileError(null);

    try {
      const response = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          targetRoles,
          learningProgress
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to update profile.");

      onUpdateSuccess(data.user);
      setProfileSuccess(data.message);
    } catch (err: any) {
      setProfileError(err.message || "Something went wrong.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordSuccess(null);
    setPasswordError(null);

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to change password.");

      setPasswordSuccess(data.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      setPasswordError(err.message || "Failed to alter password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!window.confirm("Are you sure you want to cancel your Premium benefits and revert to the Free tier?")) {
      return;
    }

    setCancelLoading(true);
    setCancelSuccess(null);

    try {
      const response = await fetch("/api/subscription/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Cancellation failed.");

      onUpdateSuccess(data.user);
      setCancelSuccess("Your plan has reverted to Free successfully.");
    } catch (err: any) {
      alert(err.message || "Could not complete cancel request.");
    } finally {
      setCancelLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="settings-desk">
      
      {/* PROFILE DETAILS CONFIG */}
      <div className="glass-card rounded-[24px] p-6 shadow-xl space-y-6">
        <div className="flex items-center space-x-2.5 border-b border-brand-border/60 pb-3.5">
          <User className="w-5 h-5 text-brand-primary" />
          <h3 className="font-display font-bold text-brand-text text-base">Candidate Profile Settings</h3>
        </div>

        {profileSuccess && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-500 flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{profileSuccess}</span>
          </div>
        )}

        {profileError && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-500 flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{profileError}</span>
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
          {/* Email address (ReadOnly) */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Registered Email</label>
            <input
              type="text"
              readOnly
              value={user.email}
              className="w-full bg-brand-bg/60 dark:bg-brand-bg/30 border border-brand-border/60 rounded-xl px-4 py-3 text-brand-muted select-none cursor-not-allowed font-medium"
            />
          </div>

          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Profile Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full glass-input"
            />
          </div>

          {/* Target Roles Tags */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Target Career Roles / Preferences</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                placeholder="e.g. SRE, iOS Developer"
                className="w-full glass-input py-2.5"
              />
              <button
                type="button"
                onClick={handleAddRole}
                className="px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-white font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
            
            <div className="flex flex-wrap gap-1.5 pt-2">
              {targetRoles.map((role, idx) => (
                <span 
                  key={idx} 
                  className="px-2.5 py-1 bg-brand-bg border border-brand-border text-brand-text font-bold text-[10px] rounded-lg flex items-center space-x-1.5"
                >
                  <span>{role}</span>
                  <button 
                    type="button" 
                    onClick={() => handleRemoveRole(role)}
                    className="text-rose-500 font-black hover:text-rose-600 focus:outline-hidden cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
              {targetRoles.length === 0 && (
                <span className="text-[10px] text-brand-muted font-medium italic">No target preference tags added yet.</span>
              )}
            </div>
          </div>

          {/* Simulated roadmap Progress slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Roadmap Learning Progress</label>
              <span className="font-bold text-brand-primary">{learningProgress}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={learningProgress}
              onChange={(e) => setLearningProgress(Number(e.target.value))}
              className="w-full h-1.5 bg-brand-bg border border-brand-border rounded-full appearance-none cursor-pointer accent-brand-primary"
            />
          </div>

          <button
            type="submit"
            disabled={profileLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent text-white font-bold tracking-wider shadow-md cursor-pointer hover:opacity-95 transition-all"
          >
            {profileLoading ? "Updating config..." : "Update Settings"}
          </button>
        </form>
      </div>

      {/* SECURITY / SECURITY & BILLING PANEL */}
      <div className="space-y-6">
        
        {/* PASSWORD FORM */}
        <div className="glass-card rounded-[24px] p-6 shadow-xl space-y-6">
          <div className="flex items-center space-x-2.5 border-b border-brand-border/60 pb-3.5">
            <Lock className="w-5 h-5 text-brand-accent" />
            <h3 className="font-display font-bold text-brand-text text-base">Change Password Credentials</h3>
          </div>

          {passwordSuccess && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-500 flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-500 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full glass-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full glass-input"
              />
            </div>

            <button
              type="submit"
              disabled={passwordLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent text-white font-bold tracking-wider shadow-md cursor-pointer hover:opacity-95 transition-all"
            >
              {passwordLoading ? "Altering Credentials..." : "Alter Security Credentials"}
            </button>
          </form>
        </div>

        {/* SUBSCRIPTION CANCEL WORKFLOW (ONLY FOR PREMIUM USERS) */}
        {user.plan !== "FREE" && (
          <div className="glass-card rounded-[24px] p-6 shadow-xl space-y-4">
            <div className="flex items-center space-x-2.5 border-b border-brand-border/60 pb-3.5">
              <CreditCard className="w-5 h-5 text-brand-primary" />
              <h3 className="font-display font-bold text-brand-text text-base">Billing Administration</h3>
            </div>

            {cancelSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-500">
                <span>{cancelSuccess}</span>
              </div>
            )}

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center text-brand-text font-bold">
                <span>Current Plan Plan:</span>
                <span className="text-brand-primary font-mono">{user.plan}</span>
              </div>
              <p className="text-brand-muted font-medium leading-relaxed">
                Your premium plan gives you unlimited roadmaps and premium ATS resume scanning. If you cancel, you will immediately lose these benefits and revert to the Free plan.
              </p>

              <button
                onClick={handleCancelSubscription}
                disabled={cancelLoading}
                className="w-full py-2.5 rounded-xl border border-rose-500/20 hover:border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 text-xs font-bold transition-all cursor-pointer"
              >
                {cancelLoading ? "Cancelling..." : "Cancel Subscription"}
              </button>
            </div>
          </div>
        )}

        {/* LOGOUT & DESTRUCTIVE ACTIONS */}
        <div className="glass-card rounded-[24px] p-6 shadow-xl flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-brand-text">Session Maintenance</h4>
            <p className="text-[10px] text-brand-muted">Logout of your active CareerCompass session securely.</p>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2.5 rounded-xl border border-brand-border hover:bg-brand-primary/10 text-brand-text hover:text-brand-primary font-bold text-xs transition-all cursor-pointer flex items-center space-x-1.5 shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

      </div>

    </div>
  );
}
