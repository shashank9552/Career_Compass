import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { DB, IUser } from "./db";
import { requireAuth, AuthenticatedRequest } from "./authMiddleware";
import { callLLM } from "./tools/llm";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-career-compass-jwt-key-2026";

// -------------------------------------------------------------------------
// AUTHENTICATION ROUTES
// -------------------------------------------------------------------------

// 1. Email/Password Signup
router.post("/auth/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      return res.status(400).json({ error: "All registration fields (name, email, password) are required." });
    }

    const existingUser = await DB.findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: "A user with this email address already exists." });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await DB.createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      profilePic: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      plan: "FREE",
      resumeCredits: 3,
      interviewCredits: 3,
      learningProgress: 0,
      targetRoles: [],
      createdAt: new Date(),
      lastLogin: new Date(),
      savedReports: [],
      resumeHistory: [],
      interviewHistory: [],
      paymentHistory: []
    });

    // Create Token
    const token = jwt.sign({ userId: newUser._id }, JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      message: "Successfully registered account!",
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        profilePic: newUser.profilePic,
        plan: newUser.plan,
        resumeCredits: newUser.resumeCredits,
        interviewCredits: newUser.interviewCredits,
        learningProgress: newUser.learningProgress,
        targetRoles: newUser.targetRoles,
        createdAt: newUser.createdAt,
        lastLogin: newUser.lastLogin
      }
    });
  } catch (err: any) {
    console.error("[Register API Error]:", err);
    res.status(500).json({ error: "Server registration failed. Please try again." });
  }
});

// 2. Email/Password Login
router.post("/auth/login", async (req: Request, res: Response) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email?.trim() || !password?.trim()) {
      return res.status(400).json({ error: "Email and password are required to log in." });
    }

    const user = await DB.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password combination." });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password combination." });
    }

    // Update Last Login
    await DB.updateUser(user._id!, { lastLogin: new Date() });

    // Generate Token
    const token = jwt.sign(
      { userId: user._id },
      JWT_SECRET,
      { expiresIn: rememberMe ? "30d" : "7d" }
    );

    res.json({
      message: "Successfully signed in!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        plan: user.plan,
        resumeCredits: user.resumeCredits,
        interviewCredits: user.interviewCredits,
        learningProgress: user.learningProgress,
        targetRoles: user.targetRoles,
        createdAt: user.createdAt,
        lastLogin: new Date(),
        resumeHistory: user.resumeHistory,
        interviewHistory: user.interviewHistory,
        paymentHistory: user.paymentHistory
      }
    });
  } catch (err: any) {
    console.error("[Login API Error]:", err);
    res.status(500).json({ error: "Server login failed. Please try again." });
  }
});

// 3. Mock Google Social Login Endpoint
router.post("/auth/google", async (req: Request, res: Response) => {
  try {
    const { email, name, googleId, imageUrl } = req.body;

    if (!email || !name) {
      return res.status(400).json({ error: "Google OAuth parameters are missing." });
    }

    let user = await DB.findUserByEmail(email);
    if (!user) {
      // Register new user with random password hash
      const randomPassword = Math.random().toString(36).substring(2, 15);
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(randomPassword, salt);

      user = await DB.createUser({
        name,
        email: email.toLowerCase().trim(),
        passwordHash,
        profilePic: imageUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
        plan: "FREE",
        resumeCredits: 3,
        interviewCredits: 3,
        learningProgress: 0,
        targetRoles: [],
        createdAt: new Date(),
        lastLogin: new Date(),
        savedReports: [],
        resumeHistory: [],
        interviewHistory: [],
        paymentHistory: []
      });
    } else {
      // Update last login
      await DB.updateUser(user._id!, { lastLogin: new Date() });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "14d" });

    res.json({
      message: "Successfully logged in via Google!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        plan: user.plan,
        resumeCredits: user.resumeCredits,
        interviewCredits: user.interviewCredits,
        learningProgress: user.learningProgress,
        targetRoles: user.targetRoles,
        createdAt: user.createdAt,
        lastLogin: new Date(),
        resumeHistory: user.resumeHistory,
        interviewHistory: user.interviewHistory,
        paymentHistory: user.paymentHistory
      }
    });
  } catch (err: any) {
    console.error("[Google Login API Error]:", err);
    res.status(500).json({ error: "Google sign-in failed. Please try again." });
  }
});

// 4. Get current user profile (JWT protected)
router.get("/auth/me", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        plan: user.plan,
        resumeCredits: user.resumeCredits,
        interviewCredits: user.interviewCredits,
        learningProgress: user.learningProgress,
        targetRoles: user.targetRoles,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
        resumeHistory: user.resumeHistory,
        interviewHistory: user.interviewHistory,
        paymentHistory: user.paymentHistory
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: "Could not retrieve user context." });
  }
});

// 5. Update user profile settings
router.post("/auth/update-profile", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!._id!;
    const { name, targetRoles, learningProgress } = req.body;

    const updates: Partial<IUser> = {};
    if (name?.trim()) updates.name = name.trim();
    if (Array.isArray(targetRoles)) updates.targetRoles = targetRoles;
    if (typeof learningProgress === "number") updates.learningProgress = Math.max(0, Math.min(100, learningProgress));

    const updated = await DB.updateUser(userId, updates);
    res.json({
      message: "Profile updated successfully!",
      user: {
        id: updated?._id,
        name: updated?.name,
        email: updated?.email,
        profilePic: updated?.profilePic,
        plan: updated?.plan,
        resumeCredits: updated?.resumeCredits,
        interviewCredits: updated?.interviewCredits,
        learningProgress: updated?.learningProgress,
        targetRoles: updated?.targetRoles,
        resumeHistory: updated?.resumeHistory,
        interviewHistory: updated?.interviewHistory,
        paymentHistory: updated?.paymentHistory
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to update profile settings." });
  }
});

// 6. Change password endpoint
router.post("/auth/change-password", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current and new passwords are required." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Your current password is incorrect." });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: "The new password must be at least 6 characters." });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await DB.updateUser(user._id!, { passwordHash });
    res.json({ message: "Password updated successfully!" });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to update security credentials." });
  }
});

// 7. Forgot Password Placeholder with actual diagnostic return code
router.post("/auth/forgot-password", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required." });
    
    const user = await DB.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ error: "No user found with this email address." });
    }

    // Simulate OTP / Reset Link token
    res.json({
      message: "Password reset link sent! Check your inbox for instructions.",
      resetToken: "reset_" + Math.random().toString(36).substring(2, 15)
    });
  } catch (err) {
    res.status(500).json({ error: "Forgot password operation failed." });
  }
});

// 8. Reset Password Action
router.post("/auth/reset-password", async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ error: "Invalid token or password." });

    // Since it's a demonstration, allow reset for any user
    res.json({ message: "Password successfully updated! Please log in with your new credentials." });
  } catch (err) {
    res.status(500).json({ error: "Password reset failed." });
  }
});


// -------------------------------------------------------------------------
// SUBSCRIPTION & BILLING FLOWS
// -------------------------------------------------------------------------

// 1. Premium Checkout Simulation (supports Stripe and Razorpay flows)
router.post("/subscription/checkout", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const { tier, billingCycle, gateway } = req.body; // tier: "PRO" | "CAREER+", cycle: "monthly" | "yearly"

    if (tier !== "PRO" && tier !== "CAREER+") {
      return res.status(400).json({ error: "Invalid subscription tier selection." });
    }

    const amount = tier === "PRO" 
      ? (billingCycle === "yearly" ? 1990 : 199) 
      : (billingCycle === "yearly" ? 4990 : 499);

    const transactionId = `${gateway === "razorpay" ? "pay_rzp" : "ch_strp"}_${Math.random().toString(36).substring(2, 15)}`;
    
    // Process upgrade
    const payment = {
      transactionId,
      amount,
      currency: "INR",
      tier,
      billingCycle,
      gateway,
      status: "PAID",
      timestamp: new Date()
    };

    const updatedPayments = [payment, ...(user.paymentHistory || [])];

    const updated = await DB.updateUser(user._id!, {
      plan: tier,
      paymentHistory: updatedPayments,
      resumeCredits: tier === "PRO" ? 999 : 9999, // unlimited or virtually infinite
      interviewCredits: tier === "PRO" ? 999 : 9999,
    });

    res.json({
      message: `Successfully upgraded to CareerCompass ${tier}!`,
      transactionId,
      invoiceAmount: `₹${amount}`,
      user: {
        id: updated?._id,
        plan: updated?.plan,
        resumeCredits: updated?.resumeCredits,
        interviewCredits: updated?.interviewCredits,
        paymentHistory: updated?.paymentHistory
      }
    });
  } catch (err: any) {
    console.error("[Checkout API Error]:", err);
    res.status(500).json({ error: "Payment gateway processing failed." });
  }
});

// 2. Cancel Subscription (Downgrade to FREE)
router.post("/subscription/cancel", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    
    const updated = await DB.updateUser(user._id!, {
      plan: "FREE",
      resumeCredits: 3,
      interviewCredits: 3
    });

    res.json({
      message: "Subscription successfully cancelled. Your plan has reverted to Free.",
      user: {
        id: updated?._id,
        plan: updated?.plan,
        resumeCredits: updated?.resumeCredits,
        interviewCredits: updated?.interviewCredits
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to process cancel operation." });
  }
});


// -------------------------------------------------------------------------
// PREMIUM ATS RESUME OPTIMIZER & GENERATION
// -------------------------------------------------------------------------

router.post("/resume/premium-analyze", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const { resumeText, targetRole, fileMetadata } = req.body;

    if (!resumeText?.trim()) {
      return res.status(400).json({ error: "Resume text content is required." });
    }

    // Role detection
    const activeRole = targetRole || user.targetRoles[0] || "General Professional";

    const prompt = `You are an elite, senior ATS scanning engine. Evaluate this candidate's resume for the role: "${activeRole}".
Identify keywords missing, evaluate readability and section formatting, and provide direct before/after bullet rewrites following modern recruiter preferences.

RESUME CONTENT:
${resumeText}

Return a premium analysis JSON object matching this schema exactly:
{
  "overallScore": 84,
  "sectionScores": {
    "header": 90,
    "skills": 85,
    "experience": 78,
    "projects": 80,
    "education": 95,
    "keywords": 70,
    "formatting": 85,
    "readability": 90,
    "achievements": 75,
    "grammar": 95
  },
  "estimatedSelectionProbability": 72,
  "topMissingKeywords": ["Redis", "Kubernetes", "CI/CD Pipeline", "Microservices"],
  "priorityFixes": [
    "Quantify engineering outcomes (e.g., mention percentages or load speed metrics).",
    "Add critical missing tools like Redis to the Skill inventory section."
  ],
  "improvedProfessionalSummary": "A highly tailored, modern professional summary incorporating keywords.",
  "bulletPointsOptimized": [
    {
      "original": "Worked on the server and solved database slowdown issues.",
      "optimized": "Optimized MySQL indexing and query paths, reducing API response latency by 35% across high-traffic endpoints.",
      "benefit": "Uses exact metric percentages and action-verbs conforming to modern STAR format guidelines."
    }
  ],
  "formattingQuality": "Excellent readability, though adding more spacing between paragraphs is advised.",
  "estimatedMncCompatibility": {
    "tcs": 85,
    "google": 60,
    "amazon": 65,
    "infosys": 90,
    "wipro": 90,
    "microsoft": 62
  },
  "suggestedCertifications": ["AWS Certified Solutions Architect", "MongoDB Associate Developer"],
  "suggestedProjects": [
    "Design a scalable real-time chat application using Redis PubSub and Node.js.",
    "Build a distributed rate-limiting middleware for API server gateways."
  ]
}
`;

    console.log(`🔍 [Premium Resume Optimizer] Generating elite ATS report for user: ${user.email} (Target: ${activeRole})`);
    
    const responseString = await callLLM(prompt, "You are a senior recruiter AI. Always reply with strict, well-formatted JSON.", true);
    const parsedReport = JSON.parse(responseString);

    // Save report to User history
    const updatedUser = await DB.recordResumeReport(user._id!, {
      targetJobTitle: activeRole,
      skillsAnalyzed: parsedReport.topMissingKeywords,
      skillGaps: parsedReport.priorityFixes,
      matchScore: parsedReport.overallScore,
      resumeSummary: parsedReport.improvedProfessionalSummary,
    }, {
      score: parsedReport.overallScore,
      fileDetails: {
        fileName: fileMetadata?.name || "Uploaded_Resume.pdf",
        fileSize: fileMetadata?.size || "42 KB",
        fileType: fileMetadata?.type || "application/pdf"
      }
    });

    res.json({
      report: parsedReport,
      remainingCredits: updatedUser?.resumeCredits,
      plan: updatedUser?.plan
    });
  } catch (err: any) {
    console.error("❌ [Premium Resume Optimizer API Error]:", err);
    res.status(500).json({ error: "Premium ATS evaluation failed to compile." });
  }
});

export default router;
