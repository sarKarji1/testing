import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDeploymentSchema, insertForkVerificationSchema, configSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Verify GitHub fork
  app.post("/api/verify-fork", async (req, res) => {
    try {
      const { githubUsername } = z.object({
        githubUsername: z.string().min(1)
      }).parse(req.body);

      // Check if user already has a deployment
      const existingDeployments = await storage.getDeploymentsByUsername(githubUsername);
      if (existingDeployments.length > 0) {
        return res.status(400).json({ 
          error: "Deployment limit reached", 
          message: "Each username can only deploy once. If you need help, please contact the owner at https://contact.bandaheali.site"
        });
      }

      // Check GitHub API for fork (free API without token)
      const response = await fetch(`https://api.github.com/repos/${githubUsername}/Edith-MD`, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'EDITH-MD-Deployer'
        }
      });

      let isForked = false;
      if (response.ok) {
        const repoData = await response.json();
        isForked = repoData.fork && repoData.parent?.full_name === "Bandah-E-Ali/Edith-MD";
      }

      // Store verification result
      const verification = await storage.createForkVerification({
        githubUsername,
        repositoryOwner: "Bandah-E-Ali",
        repositoryName: "Edith-MD",
        isForked
      });

      res.json({ 
        verified: isForked, 
        username: githubUsername,
        message: isForked ? "Fork verified successfully!" : "Repository not found or not forked from Bandah-E-Ali/Edith-MD"
      });
    } catch (error) {
      console.error("Fork verification error:", error);
      res.status(500).json({ error: "Failed to verify fork" });
    }
  });

  // Create deployment
  app.post("/api/deployments", async (req, res) => {
    try {
      const { githubUsername, configData } = z.object({
        githubUsername: z.string().min(1),
        configData: configSchema
      }).parse(req.body);

      // Verify fork exists before allowing deployment
      const verification = await storage.getForkVerification(githubUsername, "Bandah-E-Ali", "Edith-MD");
      if (!verification || !verification.isForked) {
        return res.status(400).json({ error: "Repository fork not verified" });
      }

      const deployment = await storage.createDeployment({
        githubUsername,
        repositoryUrl: `https://github.com/${githubUsername}/Edith-MD`,
        configData: configData as any
      });

      res.json(deployment);
    } catch (error) {
      console.error("Deployment creation error:", error);
      res.status(500).json({ error: "Failed to create deployment" });
    }
  });

  // Deploy to Heroku
  app.post("/api/deployments/:id/deploy", async (req, res) => {
    try {
      const { id } = req.params;
      const deployment = await storage.getDeployment(id);
      
      if (!deployment) {
        return res.status(404).json({ error: "Deployment not found" });
      }

      // Update status to deploying
      await storage.updateDeployment(id, { 
        status: "deploying",
        deploymentSteps: {
          repository: "in-progress",
          config: "pending",
          build: "pending",
          deploy: "pending"
        }
      });

      // Simulate deployment process
      setTimeout(async () => {
        try {
          // Note: For production use, you would need a valid Heroku token
          // This is a demo implementation
          const herokuToken = process.env.HEROKU_TOKEN || process.env.HEROKU_API_TOKEN;
          if (!herokuToken) {
            await storage.updateDeployment(id, { 
              status: "failed",
              deploymentSteps: { error: "Heroku deployment requires API token. Please contact the owner at https://contact.bandaheali.site for deployment assistance." }
            });
            return;
          }

          // Create Heroku app
          const appName = `edith-free-${Math.random().toString(36).substring(2, 8)}`.toLowerCase();
          
          const createAppResponse = await fetch("https://api.heroku.com/apps", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${herokuToken}`,
              "Accept": "application/vnd.heroku+json; version=3",
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              name: appName,
              stack: "heroku-24"
            })
          });

          if (!createAppResponse.ok) {
            const error = await createAppResponse.text();
            await storage.updateDeployment(id, { 
              status: "failed",
              deploymentSteps: { error: `Failed to create Heroku app: ${error}` }
            });
            return;
          }

          const appData = await createAppResponse.json();
          const webUrl = appData.web_url || `https://${appName}.herokuapp.com`;
          
          // Update repository step
          await storage.updateDeployment(id, {
            deploymentSteps: {
              repository: "completed",
              config: "in-progress",
              build: "pending",
              deploy: "pending"
            }
          });

          // Set config vars
          const configVars: Record<string, string> = {};
          Object.entries(deployment.configData as any).forEach(([key, value]) => {
            if (typeof value === 'boolean') {
              configVars[key] = value.toString();
            } else if (value !== null && value !== undefined) {
              configVars[key] = value.toString();
            }
          });

          const configResponse = await fetch(`https://api.heroku.com/apps/${appName}/config-vars`, {
            method: "PATCH",
            headers: {
              "Authorization": `Bearer ${herokuToken}`,
              "Accept": "application/vnd.heroku+json; version=3",
              "Content-Type": "application/json"
            },
            body: JSON.stringify(configVars)
          });

          if (!configResponse.ok) {
            const error = await configResponse.text();
            await storage.updateDeployment(id, { 
              status: "failed",
              deploymentSteps: { error: `Failed to set config vars: ${error}` }
            });
            return;
          }

          // Update config step
          await storage.updateDeployment(id, {
            deploymentSteps: {
              repository: "completed",
              config: "completed",
              build: "in-progress",
              deploy: "pending"
            }
          });

          // Connect GitHub repo and deploy
          const buildResponse = await fetch(`https://api.heroku.com/apps/${appName}/builds`, {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${herokuToken}`,
              "Accept": "application/vnd.heroku+json; version=3",
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              source_blob: {
                url: `https://github.com/${deployment.githubUsername}/Edith-MD/archive/refs/heads/main.tar.gz`
              }
            })
          });

          if (!buildResponse.ok) {
            const error = await buildResponse.text();
            await storage.updateDeployment(id, { 
              status: "failed",
              deploymentSteps: { error: `Failed to start build: ${error}` }
            });
            return;
          }

          // Update build step
          await storage.updateDeployment(id, {
            deploymentSteps: {
              repository: "completed",
              config: "completed",
              build: "completed",
              deploy: "in-progress"
            }
          });

          // Final deployment completion
          await storage.updateDeployment(id, {
            status: "completed",
            herokuAppName: appName,
            herokuAppUrl: webUrl,
            deploymentSteps: {
              repository: "completed",
              config: "completed",
              build: "completed",
              deploy: "completed"
            }
          });

        } catch (error) {
          console.error("Deployment error:", error);
          await storage.updateDeployment(id, { 
            status: "failed",
            deploymentSteps: { error: error instanceof Error ? error.message : "Deployment failed" }
          });
        }
      }, 1000);

      res.json({ message: "Deployment started", deploymentId: id });
    } catch (error) {
      console.error("Deploy initiation error:", error);
      res.status(500).json({ error: "Failed to start deployment" });
    }
  });

  // Get deployment status
  app.get("/api/deployments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deployment = await storage.getDeployment(id);
      
      if (!deployment) {
        return res.status(404).json({ error: "Deployment not found" });
      }

      res.json(deployment);
    } catch (error) {
      console.error("Get deployment error:", error);
      res.status(500).json({ error: "Failed to get deployment" });
    }
  });

  // Admin login
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = z.object({
        username: z.string(),
        password: z.string()
      }).parse(req.body);

      // Check admin credentials
      if (username === "bandaheali" && password === "rashidali") {
        res.json({ success: true, message: "Login successful" });
      } else {
        res.status(401).json({ success: false, message: "Invalid credentials" });
      }
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ success: false, message: "Login failed" });
    }
  });

  // Admin stats (with Heroku integration)
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const deployments = await storage.getAllDeployments();
      const verifications = await storage.getAllForkVerifications();
      
      // Get Heroku apps count
      let totalHerokuApps = 0;
      const herokuToken = process.env.HEROKU_TOKEN || process.env.HEROKU_API_TOKEN;
      if (herokuToken) {
        try {
          const herokuResponse = await fetch("https://api.heroku.com/apps", {
            headers: {
              "Authorization": `Bearer ${herokuToken}`,
              "Accept": "application/vnd.heroku+json; version=3"
            }
          });
          
          if (herokuResponse.ok) {
            const herokuApps = await herokuResponse.json();
            totalHerokuApps = herokuApps.filter((app: any) => 
              app.name.includes('edith') || app.name.includes('EDITH')
            ).length;
          }
        } catch (herokuError) {
          console.warn("Heroku API error:", herokuError);
        }
      }
      
      const stats = {
        totalDeployments: deployments.length,
        totalVerifications: verifications.length,
        activeDeployments: deployments.filter(d => d.status === "completed").length,
        failedDeployments: deployments.filter(d => d.status === "failed").length,
        totalHerokuApps: totalHerokuApps
      };
      
      res.json(stats);
    } catch (error) {
      console.error("Admin stats error:", error);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  // Admin get all deployments (local + Heroku)
  app.get("/api/admin/deployments", async (req, res) => {
    try {
      const localDeployments = await storage.getAllDeployments();
      
      // Get all apps from Heroku API
      let herokuApps = [];
      const herokuToken = process.env.HEROKU_TOKEN || process.env.HEROKU_API_TOKEN;
      if (herokuToken) {
        try {
          const herokuResponse = await fetch("https://api.heroku.com/apps", {
            headers: {
              "Authorization": `Bearer ${herokuToken}`,
              "Accept": "application/vnd.heroku+json; version=3"
            }
          });
          
          if (herokuResponse.ok) {
            herokuApps = await herokuResponse.json();
            // Filter EDITH-MD apps
            herokuApps = herokuApps.filter((app: any) => 
              app.name.includes('edith') || app.name.includes('EDITH')
            );
          }
        } catch (herokuError) {
          console.warn("Heroku API error:", herokuError);
        }
      }
      
      // Combine local and Heroku data
      const combinedDeployments = localDeployments.map(deployment => {
        const herokuApp = herokuApps.find((app: any) => app.name === deployment.herokuAppName);
        return {
          ...deployment,
          herokuData: herokuApp || null
        };
      });
      
      res.json({
        localDeployments: combinedDeployments.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()),
        herokuApps: herokuApps,
        totalHerokuApps: herokuApps.length
      });
    } catch (error) {
      console.error("Admin deployments error:", error);
      res.status(500).json({ error: "Failed to get deployments" });
    }
  });

  // Admin get all verifications
  app.get("/api/admin/verifications", async (req, res) => {
    try {
      const verifications = await storage.getAllForkVerifications();
      res.json(verifications.sort((a, b) => new Date(b.verifiedAt || 0).getTime() - new Date(a.verifiedAt || 0).getTime()));
    } catch (error) {
      console.error("Admin verifications error:", error);
      res.status(500).json({ error: "Failed to get verifications" });
    }
  });

  // Admin delete deployment
  app.delete("/api/admin/deployments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deployment = await storage.getDeployment(id);
      
      if (!deployment) {
        return res.status(404).json({ error: "Deployment not found" });
      }

      // Delete from Heroku if it exists
      if (deployment.herokuAppName) {
        const herokuToken = process.env.HEROKU_TOKEN || process.env.HEROKU_API_TOKEN;
        if (herokuToken) {
          try {
            const deleteResponse = await fetch(`https://api.heroku.com/apps/${deployment.herokuAppName}`, {
              method: "DELETE",
              headers: {
                "Authorization": `Bearer ${herokuToken}`,
                "Accept": "application/vnd.heroku+json; version=3"
              }
            });
            
            if (!deleteResponse.ok) {
              console.warn(`Failed to delete Heroku app: ${deployment.herokuAppName}`);
            }
          } catch (herokuError) {
            console.warn("Heroku deletion error:", herokuError);
          }
        }
      }

      // Delete from storage
      const deleted = await storage.deleteDeployment(id);
      
      if (deleted) {
        res.json({ success: true, message: "Deployment deleted successfully" });
      } else {
        res.status(500).json({ error: "Failed to delete deployment" });
      }
    } catch (error) {
      console.error("Admin delete deployment error:", error);
      res.status(500).json({ error: "Failed to delete deployment" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
