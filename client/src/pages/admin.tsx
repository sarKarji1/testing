import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Trash2, Users, Bot, Shield, Eye, ExternalLink } from "lucide-react";
import type { Deployment, ForkVerification } from "@shared/schema";

interface AdminStats {
  totalDeployments: number;
  totalVerifications: number;
  activeDeployments: number;
  failedDeployments: number;
  totalHerokuApps: number;
}

interface HerokuApp {
  id: string;
  name: string;
  web_url: string;
  created_at: string;
  updated_at: string;
  stack: { name: string };
  region: { name: string };
}

interface AdminDeploymentsResponse {
  localDeployments: Deployment[];
  herokuApps: HerokuApp[];
  totalHerokuApps: number;
}

interface LoginCredentials {
  username: string;
  password: string;
}

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState<LoginCredentials>({ username: "", password: "" });
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await apiRequest("POST", "/api/admin/login", credentials);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setIsLoggedIn(true);
        toast({
          title: "Login Successful",
          description: "Welcome to Admin Panel",
        });
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid credentials",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Login Error",
        description: "Failed to authenticate",
        variant: "destructive",
      });
    },
  });

  const { data: adminStats } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    enabled: isLoggedIn,
  });

  const { data: deploymentsData } = useQuery<AdminDeploymentsResponse>({
    queryKey: ["/api/admin/deployments"],
    enabled: isLoggedIn,
  });

  const { data: verifications } = useQuery<ForkVerification[]>({
    queryKey: ["/api/admin/verifications"],
    enabled: isLoggedIn,
  });

  const deleteDeploymentMutation = useMutation({
    mutationFn: async (deploymentId: string) => {
      const response = await apiRequest("DELETE", `/api/admin/deployments/${deploymentId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Deployment Deleted",
        description: "App has been removed from Heroku",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/deployments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete deployment",
        variant: "destructive",
      });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleDeleteDeployment = (deploymentId: string) => {
    if (confirm("Are you sure you want to delete this deployment?")) {
      deleteDeploymentMutation.mutate(deploymentId);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-space to-navy flex items-center justify-center">
        <div className="glass-card rounded-2xl p-8 neon-border w-full max-w-md">
          <div className="text-center mb-8">
            <Shield className="h-16 w-16 text-cyan mx-auto mb-4" />
            <h1 className="text-3xl font-bold gradient-text mb-2">Admin Panel</h1>
            <p className="text-slate-400">EDITH-MD Deployment Manager</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-300">Username</Label>
              <Input
                type="text"
                value={loginData.username}
                onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                className="cyber-input w-full px-4 py-3 rounded-lg text-white"
                placeholder="Enter admin username"
                required
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-300">Password</Label>
              <Input
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                className="cyber-input w-full px-4 py-3 rounded-lg text-white"
                placeholder="Enter admin password"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loginMutation.isPending}
              className="cyber-button w-full py-3 px-6 rounded-lg font-semibold text-black"
            >
              {loginMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2" />
                  Authenticating...
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-4 w-4" />
                  Login to Admin Panel
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-space to-navy text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-black/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Shield className="h-8 w-8 text-cyan" />
              <div>
                <h1 className="text-2xl font-bold gradient-text">Admin Panel</h1>
                <p className="text-slate-400 text-sm">EDITH-MD Deployment Manager</p>
              </div>
            </div>
            <Button
              onClick={() => setIsLoggedIn(false)}
              variant="outline"
              className="border-slate-600 text-slate-400 hover:border-slate-400"
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glass-card border-cyan/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">Total Deployments</CardTitle>
              <Bot className="h-4 w-4 text-cyan" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{adminStats?.totalDeployments || 0}</div>
            </CardContent>
          </Card>

          <Card className="glass-card border-purple/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">Verified Users</CardTitle>
              <Users className="h-4 w-4 text-purple" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{adminStats?.totalVerifications || 0}</div>
            </CardContent>
          </Card>

          <Card className="glass-card border-success/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">Active Deployments</CardTitle>
              <Eye className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{adminStats?.activeDeployments || 0}</div>
            </CardContent>
          </Card>

          <Card className="glass-card border-red-500/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">Failed Deployments</CardTitle>
              <Trash2 className="h-4 w-4 text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{adminStats?.failedDeployments || 0}</div>
            </CardContent>
          </Card>

          <Card className="glass-card border-cyan/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">Total Heroku Apps</CardTitle>
              <Bot className="h-4 w-4 text-cyan" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{adminStats?.totalHerokuApps || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="deployments" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-slate-800">
            <TabsTrigger value="deployments" className="data-[state=active]:bg-cyan data-[state=active]:text-black">
              Local Deployments
            </TabsTrigger>
            <TabsTrigger value="heroku" className="data-[state=active]:bg-cyan data-[state=active]:text-black">
              Heroku Apps
            </TabsTrigger>
            <TabsTrigger value="verifications" className="data-[state=active]:bg-cyan data-[state=active]:text-black">
              Verifications
            </TabsTrigger>
          </TabsList>

          <TabsContent value="deployments" className="space-y-4">
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-xl font-semibold text-cyan mb-4">Local Deployments</h3>
              <div className="space-y-4">
                {deploymentsData?.localDeployments?.map((deployment) => (
                  <div key={deployment.id} className="flex items-center justify-between p-4 glass-card rounded-lg border border-slate-700">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium text-white">{deployment.githubUsername}</h4>
                        <Badge 
                          variant={deployment.status === "completed" ? "default" : deployment.status === "failed" ? "destructive" : "secondary"}
                          className={deployment.status === "completed" ? "bg-success" : ""}
                        >
                          {deployment.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-400 mt-1">
                        App: {deployment.herokuAppName || "Not deployed"}
                      </p>
                      <p className="text-xs text-slate-500">
                        Created: {new Date(deployment.createdAt || "").toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {deployment.herokuAppUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="border-purple text-purple hover:bg-purple/20"
                        >
                          <a href={deployment.herokuAppUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteDeployment(deployment.id)}
                        disabled={deleteDeploymentMutation.isPending}
                        className="border-red-500 text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {!deploymentsData?.localDeployments?.length && (
                  <p className="text-slate-400 text-center py-8">No local deployments found</p>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="heroku" className="space-y-4">
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-xl font-semibold text-purple mb-4">All Heroku Apps ({deploymentsData?.totalHerokuApps || 0})</h3>
              <div className="space-y-4">
                {deploymentsData?.herokuApps?.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-4 glass-card rounded-lg border border-slate-700">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium text-white">{app.name}</h4>
                        <Badge className="bg-success">
                          Active
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-400 mt-1">
                        Stack: {app.stack?.name} • Region: {app.region?.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Created: {new Date(app.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="border-purple text-purple hover:bg-purple/20"
                      >
                        <a href={app.web_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                ))}
                {!deploymentsData?.herokuApps?.length && (
                  <p className="text-slate-400 text-center py-8">No Heroku apps found</p>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="verifications" className="space-y-4">
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-xl font-semibold text-purple mb-4">Fork Verifications</h3>
              <div className="space-y-4">
                {verifications?.map((verification) => (
                  <div key={verification.id} className="flex items-center justify-between p-4 glass-card rounded-lg border border-slate-700">
                    <div>
                      <h4 className="font-medium text-white">{verification.githubUsername}</h4>
                      <p className="text-sm text-slate-400">
                        Repository: {verification.repositoryOwner}/{verification.repositoryName}
                      </p>
                      <p className="text-xs text-slate-500">
                        Verified: {new Date(verification.verifiedAt || "").toLocaleDateString()}
                      </p>
                    </div>
                    <Badge 
                      variant={verification.isForked ? "default" : "destructive"}
                      className={verification.isForked ? "bg-success" : ""}
                    >
                      {verification.isForked ? "Forked" : "Not Forked"}
                    </Badge>
                  </div>
                ))}
                {!verifications?.length && (
                  <p className="text-slate-400 text-center py-8">No verifications found</p>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}