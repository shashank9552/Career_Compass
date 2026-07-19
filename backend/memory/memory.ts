import { MemorySaver } from "@langchain/langgraph";

export interface SessionMemory {
  userId: string;
  history: Array<{
    timestamp: string;
    targetJobTitle: string;
    skills: string;
    matchScore: number;
  }>;
}

/**
 * Thread-safe In-Memory database for Career Navigator sessions and profile checkpointing.
 */
class CareerMemoryStore {
  private sessions: Map<string, SessionMemory> = new Map();
  private langgraphCheckpointSaver: MemorySaver;

  constructor() {
    this.langgraphCheckpointSaver = new MemorySaver();
  }

  /**
   * Retrieves LangGraph memory saver checkpoint instance.
   */
  public getCheckpointSaver(): MemorySaver {
    return this.langgraphCheckpointSaver;
  }

  /**
   * Fetches or initializes profile memory for a user.
   */
  public getSession(userId: string): SessionMemory {
    if (!this.sessions.has(userId)) {
      this.sessions.set(userId, {
        userId,
        history: [],
      });
    }
    return this.sessions.get(userId)!;
  }

  /**
   * Saves or updates an analysis event into user's historical profile memory.
   */
  public recordAnalysis(
    userId: string,
    targetJobTitle: string,
    skills: string,
    matchScore: number
  ): void {
    const session = this.getSession(userId);
    session.history.push({
      timestamp: new Date().toISOString(),
      targetJobTitle,
      skills,
      matchScore,
    });
    this.sessions.set(userId, session);
  }

  /**
   * Lists the past assessments to give the agents historical awareness.
   */
  public getHistorySummary(userId: string): string {
    const session = this.getSession(userId);
    if (session.history.length === 0) {
      return "No previous assessments found for this candidate.";
    }
    return session.history
      .map(
        (h) =>
          `- On ${new Date(h.timestamp).toLocaleDateString()}, analyzed for "${
            h.targetJobTitle
          }" with a match score of ${h.matchScore}%.`
      )
      .join("\n");
  }

  /**
   * Clears historical data for a specific user session.
   */
  public clearSession(userId: string): void {
    this.sessions.delete(userId);
  }
}

export const memoryStore = new CareerMemoryStore();
