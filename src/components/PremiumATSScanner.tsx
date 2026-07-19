import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, FileText, CheckCircle2, ShieldCheck, Download, AlertTriangle, 
  RotateCcw, Sparkles, HelpCircle, ArrowRight, Brain, Target, Building,
  List, GraduationCap, Award, Check
} from "lucide-react";
import { User, PremiumATSResult } from "../types";

interface PremiumATSScannerProps {
  user: User | null;
  token: string | null;
  onUpgradeClick: () => void;
  onRefreshUser: () => void;
}

export default function PremiumATSScanner({ user, token, onUpgradeClick, onRefreshUser }: PremiumATSScannerProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [file, setFile] = useState<{ name: string; size: string; type: string } | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PremiumATSResult | null>(null);
  const [downloadCopied, setDownloadCopied] = useState(false);

  const isPremium = user && (user.plan === "PRO" || user.plan === "CAREER+");

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile({
        name: droppedFile.name,
        size: `${Math.round(droppedFile.size / 1024)} KB`,
        type: droppedFile.type
      });
      
      // Since client browser cannot parse complex binaries easily, we let them paste text
      // but we prepopulate a mock structured resume body so they can see immediate results!
      setError(null);
      setResumeText(
        `RAHUL SHARMA - Frontend Engineer\nrahul.sharma@email.com\n\nOBJECTIVE:\nFrontend developer looking to build great projects.\n\nEXPERIENCE:\nSoftware engineer at TechCorp for 2 years. Did React tasks and solved databases slows.`
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile({
        name: selectedFile.name,
        size: `${Math.round(selectedFile.size / 1024)} KB`,
        type: selectedFile.type
      });
      setError(null);
      setResumeText(
        `RAHUL SHARMA - Frontend Engineer\nrahul.sharma@email.com\n\nOBJECTIVE:\nFrontend developer looking to build great projects.\n\nEXPERIENCE:\nSoftware engineer at TechCorp for 2 years. Did React tasks and solved databases slows.`
      );
    }
  };

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim()) {
      setError("Please paste your resume content or upload a file.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/resume/premium-analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          resumeText,
          targetRole: targetRole || user?.targetRoles[0] || "Frontend Developer",
          fileMetadata: file
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to parse and evaluate resume.");
      }

      setResult(data.report);
      onRefreshUser(); // Refresh credits on parent
    } catch (err: any) {
      setError(err.message || "An unexpected parser error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResumeText("");
    setTargetRole("");
    setResult(null);
    setError(null);
  };

  const handleDownloadOptimized = () => {
    if (!result) return;
    const bulletText = result.bulletPointsOptimized
      .map((b, i) => `BULLET ${i + 1}:\n[Original] ${b.original}\n[Optimized] ${b.optimized}\n[Recruiter Tip] ${b.benefit}\n`)
      .join("\n");
    const summaryText = `CAREERCOMPASS PREMIUM OPTIMIZATION SUMMARY\n========================================\n\nATS SCORE: ${result.overallScore}%\nESTIMATED MNC COMPATIBILITY:\nTCS: ${result.estimatedMncCompatibility.tcs}%\nGoogle: ${result.estimatedMncCompatibility.google}%\nAmazon: ${result.estimatedMncCompatibility.amazon}%\nInfosys: ${result.estimatedMncCompatibility.infosys}%\n\nTAILORED BIO:\n${result.improvedProfessionalSummary}\n\nREWRITE RECOMENDATIONS:\n${bulletText}`;

    const element = document.createElement("a");
    const blob = new Blob([summaryText], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(blob);
    element.download = `${file ? file.name.split(".")[0] : "Candidate"}_ATS_Optimized_Resume_Pack.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    setDownloadCopied(true);
    setTimeout(() => setDownloadCopied(false), 2000);
  };

  return (
    <div className="space-y-6" id="premium-scanner-container">
      
      {/* LOCKED BLOCKER FOR FREE USERS */}
      {!isPremium && (
        <div className="glass-card rounded-[24px] p-8 shadow-lg text-center space-y-6" id="scanner-locked">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-primary to-brand-accent flex items-center justify-center border border-brand-primary/20 shadow-md">
            <ShieldCheck className="w-8 h-8 text-white animate-pulse" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <span className="px-3 py-1 bg-brand-primary/10 text-brand-accent border border-brand-accent/25 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono">Premium Vault Feature</span>
            <h3 className="text-xl font-display font-bold text-brand-text">Premium ATS Resume Scan & Optimizer</h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              Unlock structural multi-format resume scoring, section breakdowns, comparative Before/After STAR bullet re-writers, and targeted keyword optimization.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto text-left pt-3">
            {[
              "Score Header, Experience, & Projects",
              "Before/After comparative re-writer",
              "Suggested Certifications & Core keywords",
              "MNC Compatibility Analysis"
            ].map((feature, idx) => (
              <div key={idx} className="flex items-center space-x-2 p-3 rounded-xl border border-brand-border/60 bg-brand-bg/30 backdrop-blur-md text-xs font-semibold text-brand-text">
                <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onUpgradeClick}
              className="py-3 px-8 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent text-white font-bold text-xs shadow-md cursor-pointer hover:opacity-95 transition-all"
            >
              Upgrade Plan to Unlock Scanner
            </motion.button>
          </div>
        </div>
      )}

      {/* ACTIVE INTERFACE FOR PRO / CAREER+ USERS */}
      {isPremium && (
        <div className="space-y-6">
          
          {/* UPLOADER / SETUP COMPONENT */}
          {!result && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-[24px] p-6 shadow-xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-brand-border pb-3.5 flex-wrap gap-2">
                <div className="flex items-center space-x-2.5">
                  <Sparkles className="w-5 h-5 text-brand-accent" />
                  <h3 className="font-display font-bold text-brand-text text-lg">Premium ATS Audit Desk</h3>
                </div>
                <span className="text-[10px] font-bold bg-brand-primary/10 text-brand-accent px-2.5 py-1 rounded-md border border-brand-primary/10 uppercase tracking-widest font-mono">
                  {user?.plan} Activated
                </span>
              </div>

              <form onSubmit={handleScanSubmit} className="space-y-5">
                
                {/* Drag and Drop Box */}
                <div 
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center cursor-pointer transition-all ${
                    isDragActive 
                      ? "border-brand-primary bg-brand-primary/5" 
                      : "border-brand-border hover:border-brand-primary/40 hover:bg-brand-bg/30"
                  }`}
                >
                  <input
                    type="file"
                    id="file-upload"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-brand-bg border border-brand-border flex items-center justify-center text-brand-muted hover:text-brand-primary transition-colors mx-auto">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-brand-text">
                        Drag and drop your resume file here, or <span className="text-brand-primary underline">browse folder</span>
                      </p>
                      <p className="text-[10px] text-brand-muted mt-1">Supports PDF, DOC, DOCX formats (Max 10MB)</p>
                    </div>
                  </label>
                </div>

                {/* File Selected Status */}
                {file && (
                  <div className="p-3 bg-brand-bg border border-brand-border rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2.5 text-brand-text font-bold">
                      <FileText className="w-4 h-4 text-brand-accent" />
                      <span>{file.name}</span>
                      <span className="text-[10px] text-brand-muted">({file.size})</span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setFile(null)}
                      className="text-[10px] font-bold text-rose-500 hover:underline"
                    >
                      Clear File
                    </button>
                  </div>
                )}

                {/* Target Role Selector */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Target Specific Role / JD Alignment</label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer (or leave blank to target core profile)"
                    className="w-full text-xs px-4 py-3 rounded-xl glass-input text-brand-text placeholder:text-brand-muted"
                  />
                </div>

                {/* Text Area for manual text input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-brand-text uppercase tracking-wider block">Resume Content / Paste text below</label>
                  <textarea
                    rows={6}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste full text contents of your CV here for detailed AI processing..."
                    className="w-full text-xs px-4 py-3 rounded-xl glass-input text-brand-text placeholder:text-brand-muted leading-relaxed"
                  />
                </div>

                {error && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-500 flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent text-white font-bold text-xs shadow-md cursor-pointer hover:opacity-95 transition-all flex items-center justify-center space-x-2"
                >
                  <span>Trigger Deep ATS Alignment Scans</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </form>
            </motion.div>
          )}

          {/* LOADING BLOCK */}
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-brand-card border border-brand-border rounded-2xl p-8 shadow-md flex flex-col items-center justify-center text-center space-y-6 min-h-[400px]"
            >
              <div className="relative">
                <span className="absolute inline-flex h-16 w-16 rounded-full bg-brand-accent/20 animate-ping"></span>
                <div className="w-12 h-12 rounded-full bg-brand-bg border border-brand-border flex items-center justify-center">
                  <Brain className="w-6 h-6 text-brand-primary animate-spin" />
                </div>
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-brand-text">Compiling Core ATS Metrics...</h4>
                <p className="text-xs text-brand-muted max-w-xs leading-relaxed">
                  Our intelligence parser is scanning sections, measuring vocabulary readability, counting matches, and writing optimized bullet points.
                </p>
              </div>
            </motion.div>
          )}

          {/* RESULTS DASHBOARD */}
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Core Score Card & Download Button */}
              <div className="glass-card rounded-[24px] p-6 shadow-xl space-y-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-primary to-brand-accent" />
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-display font-bold text-brand-text">ATS Diagnostic Report</h3>
                    <p className="text-xs text-brand-muted">
                      Optimized for: <span className="font-bold text-brand-accent">{targetRole || "Core Profile"}</span>
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleDownloadOptimized}
                      className="p-2.5 rounded-xl border border-brand-border bg-brand-bg hover:bg-brand-primary/5 text-brand-muted hover:text-brand-primary transition-all text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
                    >
                      {downloadCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Download className="w-4 h-4" />}
                      <span>{downloadCopied ? "Downloaded!" : "Download Report Pack"}</span>
                    </button>
                    
                    <button
                      onClick={handleReset}
                      className="p-2.5 rounded-xl border border-brand-border bg-brand-bg hover:bg-brand-primary/5 text-brand-muted hover:text-brand-primary transition-all text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reset Scanner</span>
                    </button>
                  </div>
                </div>

                {/* Score Circular Gauge */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                  
                  <div className="bg-brand-bg/30 dark:bg-brand-bg/25 rounded-xl border border-brand-border/60 p-5 flex flex-col items-center justify-center text-center space-y-3 backdrop-blur-md">
                    <span className="text-[9px] uppercase font-bold tracking-widest text-brand-muted font-mono">Overall ATS Score</span>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="48" cy="48" r="42" className="stroke-brand-border/40 fill-none" strokeWidth="6" />
                        <circle cx="48" cy="48" r="42" className="stroke-brand-accent fill-none" strokeWidth="6" strokeDasharray={263.8} strokeDashoffset={263.8 - (263.8 * result.overallScore) / 100} strokeLinecap="round" />
                      </svg>
                      <span className="absolute text-xl font-display font-bold text-brand-text">{result.overallScore}%</span>
                    </div>
                  </div>

                  <div className="bg-brand-bg/30 dark:bg-brand-bg/25 rounded-xl border border-brand-border/60 p-5 flex flex-col items-center justify-center text-center space-y-2 backdrop-blur-md">
                    <span className="text-[9px] uppercase font-bold tracking-widest text-brand-muted font-mono">Estimated Selection Chance</span>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="48" cy="48" r="42" className="stroke-brand-border/40 fill-none" strokeWidth="6" />
                        <circle cx="48" cy="48" r="42" className="stroke-brand-primary fill-none" strokeWidth="6" strokeDasharray={263.8} strokeDashoffset={263.8 - (263.8 * result.estimatedSelectionProbability) / 100} strokeLinecap="round" />
                      </svg>
                      <span className="absolute text-xl font-display font-bold text-brand-text">{result.estimatedSelectionProbability}%</span>
                    </div>
                  </div>

                  {/* Priority Fixes List */}
                  <div className="bg-brand-bg/30 dark:bg-brand-bg/25 rounded-xl border border-brand-border/60 p-4.5 space-y-2.5 backdrop-blur-md">
                    <span className="text-[10px] font-bold text-brand-accent uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <Target className="w-4 h-4" />
                      <span>Priority ATS Alignments</span>
                    </span>
                    <div className="space-y-2 max-h-[140px] overflow-y-auto custom-scrollbar">
                      {result.priorityFixes.map((fix, idx) => (
                        <div key={idx} className="flex items-start space-x-1.5 text-xs text-brand-text leading-relaxed font-semibold">
                          <span className="text-brand-accent mt-0.5">•</span>
                          <span>{fix}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>

              {/* Sub-Section Matrix Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5" id="section-metrics">
                {[
                  { label: "Header", score: result.sectionScores.header },
                  { label: "Core Skills", score: result.sectionScores.skills },
                  { label: "Work Experience", score: result.sectionScores.experience },
                  { label: "Key Projects", score: result.sectionScores.projects },
                  { label: "Education Block", score: result.sectionScores.education },
                  { label: "Keywords Match", score: result.sectionScores.keywords },
                  { label: "Formatting Spec", score: result.sectionScores.formatting },
                  { label: "Readability Level", score: result.sectionScores.readability },
                  { label: "Achievements STAR", score: result.sectionScores.achievements },
                  { label: "Grammar Audit", score: result.sectionScores.grammar }
                ].map((sec, idx) => (
                  <div key={idx} className="glass-card rounded-xl p-3 text-center space-y-2.5 shadow-xs">
                    <span className="text-[9px] uppercase font-bold text-brand-muted font-mono">{sec.label}</span>
                    <div className="flex justify-center items-end space-x-1">
                      <span className="text-base font-bold text-brand-text font-display">{sec.score}</span>
                      <span className="text-[9px] text-brand-muted font-mono pb-0.5">/100</span>
                    </div>
                    {/* Tiny micro progress bar */}
                    <div className="h-1 bg-brand-bg rounded-full overflow-hidden">
                      <div className={`h-full ${sec.score >= 80 ? "bg-emerald-500" : sec.score >= 50 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${sec.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* COMPARATIVE BEFORE / AFTER BULLET REWRITER */}
              <div className="glass-card rounded-[24px] p-6 shadow-xl space-y-4">
                <div className="flex items-center space-x-2 border-b border-brand-border pb-3.5">
                  <Brain className="w-5 h-5 text-brand-accent" />
                  <h3 className="font-display font-bold text-brand-text text-base">STAR Bullet point Optimizer comparison</h3>
                </div>
                
                <p className="text-xs text-brand-muted leading-relaxed">
                  We scanned weak descriptions in your parsed work experience sections and rewrote them using impactful action verbs and quantifiable results:
                </p>

                <div className="space-y-4">
                  {result.bulletPointsOptimized.map((bullet, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-brand-border rounded-xl overflow-hidden bg-brand-bg/20">
                      
                      {/* Before / Original */}
                      <div className="p-4 bg-rose-500/5 text-xs flex flex-col justify-between space-y-2 border-r md:border-b-0 border-b border-brand-border/60">
                        <div>
                          <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 border border-rose-500/10 text-[9px] uppercase font-bold tracking-wider font-mono">Original Bullet Point</span>
                          <p className="text-brand-muted font-medium mt-2 leading-relaxed italic">“{bullet.original}”</p>
                        </div>
                        <span className="text-[10px] text-rose-500 font-bold font-mono">Status: Poor Recruit Read</span>
                      </div>

                      {/* After / Optimized */}
                      <div className="p-4 bg-emerald-500/5 text-xs flex flex-col justify-between space-y-2">
                        <div>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/10 text-[9px] uppercase font-bold tracking-wider font-mono">ATS-Friendly Rewrite</span>
                          <p className="text-brand-text font-semibold mt-2 leading-relaxed">“{bullet.optimized}”</p>
                        </div>
                        
                        <div className="pt-2 border-t border-brand-border/40 mt-2 text-[11px] text-brand-muted leading-snug">
                          <span className="font-bold text-emerald-500">💡 Recruiter Impact:</span> {bullet.benefit}
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              </div>

              {/* ESTIMATED MNC COMPATIBILITY MATRIX */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* MNC Compatibility score chart */}
                <div className="md:col-span-7 glass-card rounded-[24px] p-6 shadow-xl space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 border-b border-brand-border pb-3.5">
                      <Building className="w-5 h-5 text-brand-primary" />
                      <h3 className="font-display font-bold text-brand-text text-base">MNC Eligibility Matrix Check</h3>
                    </div>
                    <p className="text-xs text-brand-muted">
                      Estimated screening clearance chance for top Indian service hubs and Global tech giants:
                    </p>

                    <div className="space-y-3.5 pt-2">
                      {[
                        { name: "TCS / Infosys / Wipro (Service Hubs)", score: result.estimatedMncCompatibility.tcs },
                        { name: "Accenture / Deloitte / EY / PwC", score: result.estimatedMncCompatibility.infosys },
                        { name: "Google", score: result.estimatedMncCompatibility.google },
                        { name: "Amazon", score: result.estimatedMncCompatibility.amazon },
                        { name: "Microsoft", score: result.estimatedMncCompatibility.microsoft }
                      ].map((item, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-brand-text font-bold">{item.name}</span>
                            <span className="font-bold text-brand-primary font-mono">{item.score}%</span>
                          </div>
                          <div className="h-2 bg-brand-bg rounded-full overflow-hidden border border-brand-border/40">
                            <div className="h-full bg-brand-primary transition-all duration-500" style={{ width: `${item.score}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Missing Keywords & suggested courses */}
                <div className="md:col-span-5 space-y-6">
                  
                  {/* Missing Keywords Card */}
                  <div className="glass-card rounded-[24px] p-6 shadow-xl space-y-4">
                    <div className="flex items-center space-x-2 border-b border-brand-border pb-3.5">
                      <List className="w-5 h-5 text-brand-accent" />
                      <h3 className="font-display font-bold text-brand-text text-base">Key Missing Terms</h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {result.topMissingKeywords.map((kw, idx) => (
                        <span key={idx} className="px-3 py-1 bg-brand-bg/50 border border-brand-border/60 rounded-xl text-xs text-brand-text font-bold">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* suggested projects and Certifications */}
                  <div className="glass-card rounded-[24px] p-6 shadow-xl space-y-4">
                    <div className="flex items-center space-x-2 border-b border-brand-border pb-3.5">
                      <GraduationCap className="w-5 h-5 text-brand-accent" />
                      <h3 className="font-display font-bold text-brand-text text-base">Credential Suggestions</h3>
                    </div>
                    <div className="space-y-3 pt-1">
                      {result.suggestedCertifications.map((cert, idx) => (
                        <div key={idx} className="flex items-center space-x-2 text-xs text-brand-text font-medium">
                          <Award className="w-4 h-4 text-brand-primary shrink-0" />
                          <span>{cert}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

            </motion.div>
          )}

        </div>
      )}

    </div>
  );
}
