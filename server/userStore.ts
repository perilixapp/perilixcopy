import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "@shared/api";

// In-memory user storage (replace with database in production)
interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  totalAnalysesUsed: number;
  currentMonthAnalyses: number;
  lastAnalysisMonth: string; // Format: "2024-01"
  isPremium: boolean;
  subscription?: {
    status: 'active' | 'past_due' | 'canceled';
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    currentPeriodStart?: Date;
    currentPeriodEnd?: Date;
    plan?: string;
    amount?: number;
    currency?: string;
  };
}

class UserStore {
  private users: Map<string, StoredUser> = new Map();
  private emailToId: Map<string, string> = new Map();
  private jwtSecret =
    process.env.JWT_SECRET || "your-secret-key-change-in-production";

  async createUser(
    name: string,
    email: string,
    password: string,
  ): Promise<User> {
    // Check if user already exists
    if (this.emailToId.has(email.toLowerCase())) {
      throw new Error("User with this email already exists");
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const currentMonth = new Date().toISOString().slice(0, 7); // "2024-01"
    const user: StoredUser = {
      id,
      name,
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date(),
      totalAnalysesUsed: 0,
      currentMonthAnalyses: 0,
      lastAnalysisMonth: currentMonth,
      isPremium: false,
    };

    // Store user
    this.users.set(id, user);
    this.emailToId.set(email.toLowerCase(), id);

    // Return public user data
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const userId = this.emailToId.get(email.toLowerCase());
    if (!userId) {
      return null;
    }

    const user = this.users.get(userId);
    if (!user) {
      return null;
    }

    // Check password
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return null;
    }

    // Return public user data
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };
  }

  generateToken(userId: string): string {
    return jwt.sign({ userId }, this.jwtSecret, { expiresIn: "7d" });
  }

  verifyToken(token: string): { userId: string } | null {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as { userId: string };
      return decoded;
    } catch (error) {
      return null;
    }
  }

  getUserById(id: string): User | null {
    const user = this.users.get(id);
    if (!user) {
      return null;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };
  }

  // Usage tracking methods
  canUserAnalyze(userId: string): { canAnalyze: boolean; reason?: string; remaining?: number } {
    const user = this.users.get(userId);
    if (!user) {
      return { canAnalyze: false, reason: "User not found" };
    }

    // Premium users have unlimited access
    if (user.isPremium) {
      return { canAnalyze: true };
    }

    const currentMonth = new Date().toISOString().slice(0, 7);

    // Reset monthly counter if it's a new month
    if (user.lastAnalysisMonth !== currentMonth) {
      user.currentMonthAnalyses = 0;
      user.lastAnalysisMonth = currentMonth;
    }

    // First 7 analyses are free
    if (user.totalAnalysesUsed < 7) {
      const remaining = 7 - user.totalAnalysesUsed;
      return { canAnalyze: true, remaining };
    }

    // After 7 total, limit to 1 per month
    if (user.currentMonthAnalyses >= 1) {
      return {
        canAnalyze: false,
        reason: "Monthly limit reached. Upgrade to Plus for unlimited analyses."
      };
    }

    return { canAnalyze: true, remaining: 1 };
  }

  recordAnalysis(userId: string): boolean {
    const user = this.users.get(userId);
    if (!user) {
      return false;
    }

    const currentMonth = new Date().toISOString().slice(0, 7);

    // Reset monthly counter if it's a new month
    if (user.lastAnalysisMonth !== currentMonth) {
      user.currentMonthAnalyses = 0;
      user.lastAnalysisMonth = currentMonth;
    }

    // Increment counters
    user.totalAnalysesUsed++;
    user.currentMonthAnalyses++;

    return true;
  }

  getUserUsage(userId: string): { totalUsed: number; monthlyUsed: number; isPremium: boolean } | null {
    const user = this.users.get(userId);
    if (!user) {
      return null;
    }

    const currentMonth = new Date().toISOString().slice(0, 7);

    // Reset monthly counter if it's a new month
    if (user.lastAnalysisMonth !== currentMonth) {
      user.currentMonthAnalyses = 0;
      user.lastAnalysisMonth = currentMonth;
    }

    return {
      totalUsed: user.totalAnalysesUsed,
      monthlyUsed: user.currentMonthAnalyses,
      isPremium: user.isPremium
    };
  }

  upgradeToPremium(userId: string): boolean {
    const user = this.users.get(userId);
    if (!user) {
      return false;
    }

    user.isPremium = true;
    return true;
  }

  async updateUserSubscription(userId: string, subscriptionData: Partial<StoredUser['subscription']>): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user) {
      return false;
    }

    // Initialize subscription object if it doesn't exist
    if (!user.subscription) {
      user.subscription = {
        status: 'canceled',
      };
    }

    // Update subscription data
    Object.assign(user.subscription, subscriptionData);

    // Update isPremium based on subscription status
    user.isPremium = user.subscription.status === 'active';

    return true;
  }

  getUserWithSubscription(userId: string): (User & { subscription?: StoredUser['subscription']; isPremium: boolean }) | null {
    const user = this.users.get(userId);
    if (!user) {
      return null;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      subscription: user.subscription,
      isPremium: user.isPremium,
    };
  }
}

export const userStore = new UserStore();
