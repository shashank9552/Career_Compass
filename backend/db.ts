import mongoose, { Schema, Document } from "mongoose";
import fs from "fs";
import path from "path";

// Document interface definitions for MongoDB / Mongoose
export interface IUser {
  _id?: string;
  name: string;
  email: string;
  passwordHash: string;
  profilePic?: string;
  plan: "FREE" | "PRO" | "CAREER+";
  resumeCredits: number;
  interviewCredits: number;
  learningProgress: number; // percentage
  targetRoles: string[];
  createdAt: Date;
  lastLogin: Date;
  savedReports: any[];
  resumeHistory: any[];
  interviewHistory: any[];
  paymentHistory: any[];
}

// In-memory / File fallback DB for extreme reliability in preview environments if MONGODB_URI is missing
const FALLBACK_FILE = path.join(process.cwd(), "backend", "memory", "db_fallback.json");

// Ensure fallback folder exists
try {
  const dir = path.dirname(FALLBACK_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
} catch (e) {
  console.warn("Could not create memory directory:", e);
}

let fallbackUsers: IUser[] = [];

// Try to load existing fallback users
if (fs.existsSync(FALLBACK_FILE)) {
  try {
    const raw = fs.readFileSync(FALLBACK_FILE, "utf-8");
    fallbackUsers = JSON.parse(raw);
    console.log(`📦 Loaded ${fallbackUsers.length} users from fallback local file storage.`);
  } catch (err) {
    console.warn("Could not parse fallback database, starting fresh:", err);
  }
}

function saveFallbackDB() {
  try {
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(fallbackUsers, null, 2), "utf-8");
  } catch (err) {
    console.error("Could not write to local fallback DB:", err);
  }
}

// Mongoose User Schema
const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  profilePic: { type: String, default: "" },
  plan: { type: String, enum: ["FREE", "PRO", "CAREER+"], default: "FREE" },
  resumeCredits: { type: Number, default: 3 },
  interviewCredits: { type: Number, default: 3 },
  learningProgress: { type: Number, default: 0 },
  targetRoles: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: Date.now },
  savedReports: { type: Array, default: [] },
  resumeHistory: { type: Array, default: [] },
  interviewHistory: { type: Array, default: [] },
  paymentHistory: { type: Array, default: [] },
});

export const UserModel = (mongoose.models.User || mongoose.model("User", UserSchema)) as any;

let isMongoConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("⚠️  [DB] MONGODB_URI is not set. Operating in high-performance local file-based DB mode.");
    return false;
  }
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isMongoConnected = true;
    console.log("🔌 [DB] Successfully connected to MongoDB Atlas!");
    return true;
  } catch (err) {
    console.error("❌ [DB] MongoDB Atlas connection failed. Falling back to local file-based DB mode.", err);
    isMongoConnected = false;
    return false;
  }
}

// --- UNIVERSAL DATABASE OPERATIONS ---
// This handles BOTH MongoDB and JSON fallback seamlessly so the server never crashes.
export const DB = {
  isMongoDB: () => isMongoConnected,

  async findUserByEmail(email: string): Promise<IUser | null> {
    const cleanedEmail = email.toLowerCase().trim();
    if (isMongoConnected) {
      try {
        const doc = await UserModel.findOne({ email: cleanedEmail }).lean();
        if (doc) return { ...doc, _id: doc._id.toString() } as IUser;
      } catch (err) {
        console.error("Mongoose error in findUserByEmail:", err);
      }
    }
    const found = fallbackUsers.find((u) => u.email.toLowerCase().trim() === cleanedEmail);
    return found ? { ...found } : null;
  },

  async findUserById(id: string): Promise<IUser | null> {
    if (isMongoConnected) {
      try {
        const doc = await UserModel.findById(id).lean();
        if (doc) return { ...doc, _id: doc._id.toString() } as IUser;
      } catch (err) {
        console.error("Mongoose error in findUserById:", err);
      }
    }
    const found = fallbackUsers.find((u) => u._id === id);
    return found ? { ...found } : null;
  },

  async createUser(user: Omit<IUser, "_id">): Promise<IUser> {
    user.email = user.email.toLowerCase().trim();
    if (isMongoConnected) {
      try {
        const doc = await UserModel.create(user);
        return { ...doc.toObject(), _id: doc._id.toString() } as IUser;
      } catch (err) {
        console.error("Mongoose error in createUser:", err);
      }
    }
    const newId = "user_" + Math.random().toString(36).substring(2, 11);
    const created: IUser = { ...user, _id: newId };
    fallbackUsers.push(created);
    saveFallbackDB();
    return created;
  },

  async updateUser(id: string, updates: Partial<IUser>): Promise<IUser | null> {
    if (updates.email) {
      updates.email = updates.email.toLowerCase().trim();
    }
    if (isMongoConnected) {
      try {
        const doc = await UserModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
        if (doc) return { ...doc, _id: doc._id.toString() } as IUser;
      } catch (err) {
        console.error("Mongoose error in updateUser:", err);
      }
    }
    const index = fallbackUsers.findIndex((u) => u._id === id);
    if (index !== -1) {
      fallbackUsers[index] = { ...fallbackUsers[index], ...updates };
      saveFallbackDB();
      return { ...fallbackUsers[index] };
    }
    return null;
  },

  async recordResumeReport(
    userId: string, 
    report: any, 
    parsedDetails?: { score: number; fileDetails?: any }
  ): Promise<IUser | null> {
    const user = await this.findUserById(userId);
    if (!user) return null;

    const resumeCredits = Math.max(0, user.resumeCredits - 1);
    const resumeHistoryItem = {
      timestamp: new Date(),
      targetJobTitle: report.targetJobTitle || "Standard Resume Alignment",
      matchScore: parsedDetails?.score ?? report.matchScore,
      skillsAnalyzed: report.skillsAnalyzed || [],
      gapsIdentified: report.skillGaps || [],
      fileDetails: parsedDetails?.fileDetails || null,
      fullReport: report
    };

    const updates: Partial<IUser> = {
      resumeCredits: user.plan === "FREE" ? resumeCredits : user.resumeCredits,
      resumeHistory: [resumeHistoryItem, ...user.resumeHistory].slice(0, 50)
    };

    return this.updateUser(userId, updates);
  },

  async recordInterviewReport(userId: string, interviewDetails: any): Promise<IUser | null> {
    const user = await this.findUserById(userId);
    if (!user) return null;

    const interviewCredits = Math.max(0, user.interviewCredits - 1);
    const interviewHistoryItem = {
      timestamp: new Date(),
      targetJobTitle: interviewDetails.targetJobTitle,
      roundsCount: interviewDetails.roundsCount,
      report: interviewDetails,
    };

    const updates: Partial<IUser> = {
      interviewCredits: user.plan === "FREE" ? interviewCredits : user.interviewCredits,
      interviewHistory: [interviewHistoryItem, ...user.interviewHistory].slice(0, 50)
    };

    return this.updateUser(userId, updates);
  }
};
