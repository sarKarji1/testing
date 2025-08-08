import { type User, type InsertUser, type Deployment, type InsertDeployment, type ForkVerification, type InsertForkVerification, users, deployments, forkVerifications } from "@shared/schema";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createDeployment(deployment: InsertDeployment): Promise<Deployment>;
  getDeployment(id: string): Promise<Deployment | undefined>;
  getDeploymentsByUsername(githubUsername: string): Promise<Deployment[]>;
  updateDeployment(id: string, updates: Partial<Deployment>): Promise<Deployment | undefined>;
  deleteDeployment(id: string): Promise<boolean>;
  getAllDeployments(): Promise<Deployment[]>;
  
  createForkVerification(verification: InsertForkVerification): Promise<ForkVerification>;
  getForkVerification(githubUsername: string, repositoryOwner: string, repositoryName: string): Promise<ForkVerification | undefined>;
  getAllForkVerifications(): Promise<ForkVerification[]>;
}

export class DatabaseStorage implements IStorage {
  private db: ReturnType<typeof drizzle> | null = null;
  private memStorage: MemStorage;

  constructor() {
    this.memStorage = new MemStorage();
    try {
      if (process.env.DATABASE_URL) {
        const sql = neon(process.env.DATABASE_URL);
        this.db = drizzle(sql);
      }
    } catch (error) {
      console.warn("Database connection failed, using memory storage:", error);
      this.db = null;
    }
  }

  private async executeWithFallback<T>(dbOperation: () => Promise<T>, memOperation: () => Promise<T>): Promise<T> {
    if (!this.db) {
      return memOperation();
    }
    
    try {
      return await dbOperation();
    } catch (error) {
      console.warn("Database operation failed, falling back to memory:", error);
      return memOperation();
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.executeWithFallback(
      async () => {
        const result = await this.db!.select().from(users).where(eq(users.id, id)).limit(1);
        return result[0];
      },
      () => this.memStorage.getUser(id)
    );
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.executeWithFallback(
      async () => {
        const result = await this.db!.select().from(users).where(eq(users.username, username)).limit(1);
        return result[0];
      },
      () => this.memStorage.getUserByUsername(username)
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    return this.executeWithFallback(
      async () => {
        const result = await this.db!.insert(users).values(insertUser).returning();
        return result[0];
      },
      () => this.memStorage.createUser(insertUser)
    );
  }

  async createDeployment(insertDeployment: InsertDeployment): Promise<Deployment> {
    return this.executeWithFallback(
      async () => {
        const result = await this.db!.insert(deployments).values(insertDeployment).returning();
        return result[0];
      },
      () => this.memStorage.createDeployment(insertDeployment)
    );
  }

  async getDeployment(id: string): Promise<Deployment | undefined> {
    return this.executeWithFallback(
      async () => {
        const result = await this.db!.select().from(deployments).where(eq(deployments.id, id)).limit(1);
        return result[0];
      },
      () => this.memStorage.getDeployment(id)
    );
  }

  async getDeploymentsByUsername(githubUsername: string): Promise<Deployment[]> {
    return this.executeWithFallback(
      async () => {
        return await this.db!.select().from(deployments).where(eq(deployments.githubUsername, githubUsername));
      },
      () => this.memStorage.getDeploymentsByUsername(githubUsername)
    );
  }

  async updateDeployment(id: string, updates: Partial<Deployment>): Promise<Deployment | undefined> {
    return this.executeWithFallback(
      async () => {
        const result = await this.db!.update(deployments)
          .set({ ...updates, updatedAt: new Date() })
          .where(eq(deployments.id, id))
          .returning();
        return result[0];
      },
      () => this.memStorage.updateDeployment(id, updates)
    );
  }

  async deleteDeployment(id: string): Promise<boolean> {
    return this.executeWithFallback(
      async () => {
        const result = await this.db!.delete(deployments).where(eq(deployments.id, id));
        return result.rowCount > 0;
      },
      () => this.memStorage.deleteDeployment(id)
    );
  }

  async getAllDeployments(): Promise<Deployment[]> {
    return this.executeWithFallback(
      async () => {
        return await this.db!.select().from(deployments);
      },
      () => this.memStorage.getAllDeployments()
    );
  }

  async createForkVerification(insertVerification: InsertForkVerification): Promise<ForkVerification> {
    return this.executeWithFallback(
      async () => {
        const result = await this.db!.insert(forkVerifications).values(insertVerification).returning();
        return result[0];
      },
      () => this.memStorage.createForkVerification(insertVerification)
    );
  }

  async getForkVerification(githubUsername: string, repositoryOwner: string, repositoryName: string): Promise<ForkVerification | undefined> {
    return this.executeWithFallback(
      async () => {
        const result = await this.db!.select().from(forkVerifications)
          .where(and(
            eq(forkVerifications.githubUsername, githubUsername),
            eq(forkVerifications.repositoryOwner, repositoryOwner),
            eq(forkVerifications.repositoryName, repositoryName)
          )).limit(1);
        return result[0];
      },
      () => this.memStorage.getForkVerification(githubUsername, repositoryOwner, repositoryName)
    );
  }

  async getAllForkVerifications(): Promise<ForkVerification[]> {
    return this.executeWithFallback(
      async () => {
        return await this.db!.select().from(forkVerifications);
      },
      () => this.memStorage.getAllForkVerifications()
    );
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private deployments: Map<string, Deployment>;
  private forkVerifications: Map<string, ForkVerification>;

  constructor() {
    this.users = new Map();
    this.deployments = new Map();
    this.forkVerifications = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createDeployment(insertDeployment: InsertDeployment): Promise<Deployment> {
    const id = randomUUID();
    const deployment: Deployment = {
      ...insertDeployment,
      id,
      herokuAppName: null,
      herokuAppUrl: null,
      status: "pending",
      deploymentSteps: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.deployments.set(id, deployment);
    return deployment;
  }

  async getDeployment(id: string): Promise<Deployment | undefined> {
    return this.deployments.get(id);
  }

  async getDeploymentsByUsername(githubUsername: string): Promise<Deployment[]> {
    return Array.from(this.deployments.values()).filter(
      (deployment) => deployment.githubUsername === githubUsername
    );
  }

  async updateDeployment(id: string, updates: Partial<Deployment>): Promise<Deployment | undefined> {
    const deployment = this.deployments.get(id);
    if (!deployment) return undefined;
    
    const updatedDeployment = { ...deployment, ...updates, updatedAt: new Date() };
    this.deployments.set(id, updatedDeployment);
    return updatedDeployment;
  }

  async deleteDeployment(id: string): Promise<boolean> {
    return this.deployments.delete(id);
  }

  async getAllDeployments(): Promise<Deployment[]> {
    return Array.from(this.deployments.values());
  }

  async createForkVerification(insertVerification: InsertForkVerification): Promise<ForkVerification> {
    const id = randomUUID();
    const verification: ForkVerification = {
      ...insertVerification,
      id,
      verifiedAt: new Date(),
    };
    const key = `${insertVerification.githubUsername}-${insertVerification.repositoryOwner}-${insertVerification.repositoryName}`;
    this.forkVerifications.set(key, verification);
    return verification;
  }

  async getForkVerification(githubUsername: string, repositoryOwner: string, repositoryName: string): Promise<ForkVerification | undefined> {
    const key = `${githubUsername}-${repositoryOwner}-${repositoryName}`;
    return this.forkVerifications.get(key);
  }

  async getAllForkVerifications(): Promise<ForkVerification[]> {
    return Array.from(this.forkVerifications.values());
  }
}

export const storage = new DatabaseStorage();
