import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const deployments = pgTable("deployments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  githubUsername: text("github_username").notNull(),
  repositoryUrl: text("repository_url").notNull(),
  herokuAppName: text("heroku_app_name"),
  herokuAppUrl: text("heroku_app_url"),
  configData: jsonb("config_data").notNull(),
  status: text("status").notNull().default("pending"), // pending, deploying, completed, failed
  deploymentSteps: jsonb("deployment_steps"), // track step progress
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const forkVerifications = pgTable("fork_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  githubUsername: text("github_username").notNull(),
  repositoryOwner: text("repository_owner").notNull(),
  repositoryName: text("repository_name").notNull(),
  isForked: boolean("is_forked").notNull(),
  verifiedAt: timestamp("verified_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertDeploymentSchema = createInsertSchema(deployments).pick({
  githubUsername: true,
  repositoryUrl: true,
  configData: true,
});

export const insertForkVerificationSchema = createInsertSchema(forkVerifications).pick({
  githubUsername: true,
  repositoryOwner: true,
  repositoryName: true,
  isForked: true,
});

export const configSchema = z.object({
  SESSION_ID: z.string().min(1, "Session ID is required"),
  STICKER_NAME: z.string().optional().default("EDITH-MD"),
  OWNER_NAME: z.string().optional().default("Bandaheali"),
  OWNER_NUMBER: z.string().optional().default("923253617422"),
  MENU_IMAGE_URL: z.string().url().default("https://i.ibb.co/8L2PmKPC/edith-md.jpg"),
  PREFIX: z.string().optional().default("."),
  MODE: z.enum(["public", "private", "inbox", "group"]).default("public"),
  ALWAYS_ONLINE: z.boolean().default(false),
  AUTO_VOICE: z.boolean().default(false),
  AUTO_REPLY: z.boolean().default(false),
  AUTO_STICKER: z.boolean().default(false),
  AUTO_STATUS_SEEN: z.boolean().default(true),
  AUTO_STATUS_REACT: z.boolean().default(true),
  AUTO_STATUS_REPLY: z.boolean().default(false),
  AUTO_STATUS_MSG: z.string().default("*Sᴇᴇɴ Yᴏᴜʀ Sᴛᴀᴛᴜs Jᴜsᴛ Nᴏᴡ - EDITH-MD 🤖*"),
  BOT_NAME: z.string().optional().default("EDITH-MD"),
  DELETE_LINK: z.boolean().default(false),
  ANTI_LINK: z.boolean().default(false),
  ADMIN_EVENTS: z.boolean().default(false),
  WELCOME: z.boolean().default(false),
  ANTI_CALL: z.boolean().default(false),
  ANTI_BAD_WORD: z.boolean().default(false),
  AUTO_RECORDING: z.boolean().default(false),
  AUTO_TYPING: z.boolean().default(false),
  AUTO_REACT: z.boolean().default(false),
  CUSTOM_REACT: z.boolean().default(false),
  CUSTOM_REACT_EMOJIS: z.string().optional().default("💝,💖,💗,❤️‍🩹,❤️,🧡,💛,💚,💙,💜,🤎,🖤,🤍"),
  ANTI_DEL_PATH: z.enum(["same", "inbox"]).default("inbox"),
  ANTI_DELETE: z.boolean().default(false),
  READ_MESSAGE: z.boolean().default(false),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDeployment = z.infer<typeof insertDeploymentSchema>;
export type Deployment = typeof deployments.$inferSelect;
export type InsertForkVerification = z.infer<typeof insertForkVerificationSchema>;
export type ForkVerification = typeof forkVerifications.$inferSelect;
export type ConfigData = z.infer<typeof configSchema>;
