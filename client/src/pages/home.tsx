import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import StepIndicator from "@/components/step-indicator";
import VerificationStep from "@/components/verification-step";
import ConfigurationStep from "@/components/configuration-step";
import DeploymentStep from "@/components/deployment-step";
import type { ConfigData, Deployment } from "@shared/schema";

interface VerificationResult {
  verified: boolean;
  username: string;
  message: string;
}

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1);
  const [verifiedUsername, setVerifiedUsername] = useState("");
  const [deploymentId, setDeploymentId] = useState<string | null>(null);
  const { toast } = useToast();

  const verifyForkMutation = useMutation({
    mutationFn: async (githubUsername: string): Promise<VerificationResult> => {
      const response = await apiRequest("POST", "/api/verify-fork", { githubUsername });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.verified) {
        setVerifiedUsername(data.username);
        toast({
          title: "Fork Verified!",
          description: `Successfully verified fork for ${data.username}`,
        });
      } else {
        toast({
          title: "Verification Failed",
          description: data.message,
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Verification Error",
        description: error instanceof Error ? error.message : "Failed to verify fork",
        variant: "destructive",
      });
    },
  });

  const createDeploymentMutation = useMutation({
    mutationFn: async ({ githubUsername, configData }: { githubUsername: string; configData: ConfigData }) => {
      const response = await apiRequest("POST", "/api/deployments", { githubUsername, configData });
      return response.json();
    },
    onSuccess: (data) => {
      setDeploymentId(data.id);
      setCurrentStep(3);
      toast({
        title: "Deployment Created",
        description: "Ready to deploy to Heroku",
      });
    },
    onError: (error) => {
      toast({
        title: "Deployment Error",
        description: error instanceof Error ? error.message : "Failed to create deployment",
        variant: "destructive",
      });
    },
  });

  const deployToHerokuMutation = useMutation({
    mutationFn: async (deploymentId: string) => {
      const response = await apiRequest("POST", `/api/deployments/${deploymentId}/deploy`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Deployment Started",
        description: "Your bot is being deployed to Heroku",
      });
      // Start polling for deployment status
      queryClient.invalidateQueries({ queryKey: ["/api/deployments", deploymentId] });
    },
    onError: (error) => {
      toast({
        title: "Deployment Error",
        description: error instanceof Error ? error.message : "Failed to start deployment",
        variant: "destructive",
      });
    },
  });

  const { data: deploymentStatus } = useQuery<Deployment>({
    queryKey: ["/api/deployments", deploymentId],
    enabled: !!deploymentId,
    refetchInterval: 2000,
    refetchIntervalInBackground: false,
  });

  const handleVerification = (username: string) => {
    verifyForkMutation.mutate(username);
  };

  const handleConfiguration = (configData: ConfigData) => {
    createDeploymentMutation.mutate({
      githubUsername: verifiedUsername,
      configData,
    });
  };

  const handleDeployment = () => {
    if (deploymentId) {
      deployToHerokuMutation.mutate(deploymentId);
    }
  };

  return (
    <div className="min-h-screen text-white">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-success/10 rounded-full blur-3xl animate-pulse-slow"></div>
      </div>

      {/* Main Container */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="py-6 px-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img 
                src="https://i.ibb.co/8L2PmKPC/edith-md.jpg" 
                alt="EDITH-MD Logo" 
                className="w-12 h-12 rounded-lg neon-border"
              />
              <div>
                <h1 className="text-2xl font-bold gradient-text">EDITH-MD</h1>
                <p className="text-slate-400 text-sm">Deployment Hub</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="glass-card px-4 py-2 rounded-lg">
                <span className="text-xs text-slate-400">Powered by</span>
                <span className="text-cyan font-semibold ml-1">Bandaheali</span>
              </div>
            </div>
          </div>
        </header>

        {/* Progress Steps */}
        <div className="px-4 mb-8">
          <StepIndicator currentStep={currentStep} />
        </div>

        {/* Main Content */}
        <main className="flex-1 px-4 pb-8">
          <div className="max-w-4xl mx-auto">
            {currentStep === 1 && (
              <VerificationStep
                onVerify={handleVerification}
                isLoading={verifyForkMutation.isPending}
                verificationResult={verifyForkMutation.data}
                onProceed={() => setCurrentStep(2)}
              />
            )}

            {currentStep === 2 && (
              <ConfigurationStep
                onSubmit={handleConfiguration}
                onBack={() => setCurrentStep(1)}
                isLoading={createDeploymentMutation.isPending}
              />
            )}

            {currentStep === 3 && (
              <DeploymentStep
                verifiedUsername={verifiedUsername}
                deploymentStatus={deploymentStatus}
                onDeploy={handleDeployment}
                onBack={() => setCurrentStep(2)}
                isDeploying={deployToHerokuMutation.isPending}
              />
            )}
          </div>
        </main>

        {/* Footer */}
        <footer className="py-6 px-4 text-center text-slate-500 text-sm">
          <div className="max-w-6xl mx-auto">
            <p>&copy; 2024 EDITH-MD Deployment Hub. Powered by <span className="text-cyan">Bandaheali</span></p>
            <p className="mt-1">Built with ❤️ for the WhatsApp Bot community</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
