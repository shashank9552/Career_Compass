import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import jwt from "jsonwebtoken";
import { createServer as createViteServer } from "vite";
import { executeCareerNavigator } from "./graph/graph";
import { connectDB, DB } from "./db";
import apiRouter from "./routes";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-career-compass-jwt-key-2026";

app.use(express.json());

// ---------------- Connect DB ----------------
connectDB();

// ---------------- API Routes ----------------
app.use("/api", apiRouter);

// Extend the existing analyze API to optionally track logged-in users and deduct credits
app.post("/api/analyze", async (req, res) => {
  try {
    const {
      name,
      skills,
      targetJobTitle,
      targetJobDescription,
    } = req.body;

    if (!skills?.trim()) {
      return res.status(400).json({
        error: "Skills are required.",
      });
    }

    if (!targetJobTitle?.trim()) {
      return res.status(400).json({
        error: "Target job title is required.",
      });
    }

    // Optional user verification
    let authUser: any = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
        const user = await DB.findUserById(decoded.userId);
        if (user) {
          if (user.plan === "FREE" && user.resumeCredits <= 0) {
            return res.status(403).json({
              error: "You have used all of your free Career Analysis credits for this month. Please upgrade to Pro or Career+ for unlimited scans."
            });
          }
          authUser = user;
        }
      } catch (err) {
        console.warn("Optional JWT decode failed for analyze request:", err);
      }
    }

    console.log(`📡 [Server] Initiating LangGraph assessment workflow for Candidate: ${name || authUser?.name || "Anonymous"}`);

    const finalReport = await executeCareerNavigator({
      name: name || authUser?.name || "",
      skills,
      targetJobTitle,
      targetJobDescription,
    });

    // Save report to database history if user is logged in
    if (authUser) {
      await DB.recordResumeReport(authUser._id!, finalReport);
    }

    res.json(finalReport);
  } catch (err: any) {
    console.error("❌ [Server API Error]:", err);

    res.status(500).json({
      error: err.message || "An unexpected error occurred during the career evaluation.",
    });
  }
});

// ---------------- Frontend ----------------


async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
      },
      appType: "spa",
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");

    app.use(express.static(distPath));

    app.get("*", (_, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
}

startServer();
