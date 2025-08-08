import { Button } from "@/components/ui/button";
import { ArrowLeft, Rocket, CheckCircle, User, GitBranch, Cloud, ExternalLink, Download } from "lucide-react";
import type { Deployment } from "@shared/schema";

interface DeploymentStepProps {
  verifiedUsername: string;
  deploymentStatus?: Deployment;
  onDeploy: () => void;
  onBack: () => void;
  isDeploying: boolean;
}

export default function DeploymentStep({
  verifiedUsername,
  deploymentStatus,
  onDeploy,
  onBack,
  isDeploying,
}: DeploymentStepProps) {
  const getStepStatus = (step: string) => {
    if (!deploymentStatus?.deploymentSteps) return "pending";
    const steps = deploymentStatus.deploymentSteps as any;
    return steps[step] || "pending";
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-success";
      case "in-progress":
        return "bg-cyan animate-pulse";
      case "failed":
        return "bg-red-500";
      default:
        return "bg-slate-600";
    }
  };

  const getStepText = (status: string) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in-progress":
        return "In Progress";
      case "failed":
        return "Failed";
      default:
        return "Pending";
    }
  };

  const deploymentSteps = [
    { key: "repository", label: "Repository Setup" },
    { key: "config", label: "Environment Configuration" },
    { key: "build", label: "Application Build" },
    { key: "deploy", label: "Final Deployment" },
  ];

  const isDeploymentInProgress = deploymentStatus?.status === "deploying";
  const isDeploymentCompleted = deploymentStatus?.status === "completed";
  const isDeploymentFailed = deploymentStatus?.status === "failed";

  return (
    <div className="animate-slide-in">
      <div className="glass-card rounded-2xl p-8 neon-border">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold gradient-text mb-4">
            Deploy to Heroku
          </h2>
          <p className="text-slate-400 text-lg">
            Your EDITH-MD bot is ready for deployment
          </p>
        </div>

        {/* Deployment Summary */}
        <div className="glass-card rounded-xl p-6 mb-6 border-success/30">
          <h3 className="text-xl font-semibold text-success mb-4 flex items-center">
            <CheckCircle className="mr-2 h-5 w-5" />
            Deployment Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-cyan" />
              <span className="text-slate-400">GitHub User:</span>
              <span className="text-white font-medium">{verifiedUsername}</span>
            </div>
            <div className="flex items-center space-x-2">
              <GitBranch className="h-4 w-4 text-cyan" />
              <span className="text-slate-400">Repository:</span>
              <span className="text-white font-medium">Edith-MD</span>
            </div>
            <div className="flex items-center space-x-2">
              <Cloud className="h-4 w-4 text-cyan" />
              <span className="text-slate-400">Platform:</span>
              <span className="text-white font-medium">Heroku</span>
            </div>
          </div>
        </div>

        {/* Deployment Status */}
        <div className="space-y-4 mb-6">
          {deploymentSteps.map((step) => {
            const status = getStepStatus(step.key);
            return (
              <div
                key={step.key}
                className={`flex items-center justify-between p-4 glass-card rounded-lg ${
                  status === "completed" ? "border-success/50" : "border-slate-600"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${getStepColor(status)}`} />
                  <span className="text-slate-300">{step.label}</span>
                </div>
                <span className="text-slate-500 text-sm">{getStepText(status)}</span>
              </div>
            );
          })}
        </div>

        {/* Deployment Controls */}
        <div className="space-y-4">
          {!isDeploymentInProgress && !isDeploymentCompleted && !isDeploymentFailed && (
            <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
              <Button
                onClick={onBack}
                variant="outline"
                className="px-6 py-3 rounded-lg border-slate-600 text-slate-400 hover:border-slate-400"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Configuration
              </Button>

              <Button
                onClick={onDeploy}
                disabled={isDeploying}
                className="cyber-button px-8 py-4 rounded-lg font-semibold text-black text-lg"
              >
                {isDeploying ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black mr-2" />
                    Starting Deployment...
                  </>
                ) : (
                  <>
                    <Rocket className="mr-2 h-5 w-5" />
                    Deploy to Heroku
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Deployment Progress */}
          {isDeploymentInProgress && (
            <div className="text-center">
              <div className="inline-flex items-center space-x-2 text-cyan">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan" />
                <span className="loading-dots">Deploying your EDITH-MD bot</span>
              </div>
            </div>
          )}

          {/* Deployment Success */}
          {isDeploymentCompleted && (
            <div className="glass-card rounded-xl p-6 border-success/50 bg-success/10">
              <div className="text-center">
                <CheckCircle className="text-success h-16 w-16 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-success mb-2">
                  Deployment Successful!
                </h3>
                <p className="text-slate-300 mb-4">
                  Your EDITH-MD bot is now live and running on Heroku
                </p>

                <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
                  {deploymentStatus?.herokuAppUrl && (
                    <a
                      href={deploymentStatus.herokuAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-6 py-3 bg-purple/20 border border-purple rounded-lg text-purple hover:bg-purple/30 transition-colors"
                    >
                      <ExternalLink className="mr-2 h-4 w-4" />
                      View on Heroku
                    </a>
                  )}

                  <Button
                    variant="outline"
                    className="inline-flex items-center px-6 py-3 bg-success/20 border-success text-success hover:bg-success/30"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Logs
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Deployment Failed */}
          {isDeploymentFailed && (
            <div className="glass-card rounded-xl p-6 border-red-500/50 bg-red-500/10">
              <div className="text-center">
                <div className="h-16 w-16 rounded-full bg-red-500 flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-2xl">!</span>
                </div>
                <h3 className="text-2xl font-bold text-red-400 mb-2">
                  Deployment Failed
                </h3>
                <p className="text-slate-300 mb-4">
                  {(deploymentStatus?.deploymentSteps as any)?.error || "An error occurred during deployment"}
                </p>

                <Button
                  onClick={onDeploy}
                  className="cyber-button px-6 py-3 rounded-lg font-semibold text-black"
                >
                  <Rocket className="mr-2 h-4 w-4" />
                  Retry Deployment
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
