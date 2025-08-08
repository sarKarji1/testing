import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Github, Search, CheckCircle, ArrowRight } from "lucide-react";

interface VerificationStepProps {
  onVerify: (username: string) => void;
  isLoading: boolean;
  verificationResult?: { verified: boolean; username: string; message: string };
  onProceed: () => void;
}

export default function VerificationStep({
  onVerify,
  isLoading,
  verificationResult,
  onProceed,
}: VerificationStepProps) {
  const [username, setUsername] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onVerify(username.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit(e);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="glass-card rounded-2xl p-8 neon-border">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold gradient-text mb-4">
            GitHub Fork Verification
          </h2>
          <p className="text-slate-400 text-lg">
            Enter your GitHub username to verify you've forked the EDITH-MD repository
          </p>
        </div>

        <div className="max-w-md mx-auto space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-300">
                GitHub Username
              </Label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Enter your GitHub username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="cyber-input w-full px-4 py-3 rounded-lg text-white placeholder-slate-500 pr-10"
                  disabled={isLoading}
                />
                <Github className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
              </div>
            </div>

            <Button
              type="submit"
              disabled={!username.trim() || isLoading}
              className="cyber-button w-full py-3 px-6 rounded-lg font-semibold text-black transition-all duration-300"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify Fork Status
                  <Search className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {verificationResult && (
            <div className="space-y-4">
              {verificationResult.verified ? (
                <div className="glass-card rounded-lg p-4 border-success/50 bg-success/10 animate-fade-in">
                  <div className="flex items-center space-x-3 mb-3">
                    <CheckCircle className="h-6 w-6 text-success" />
                    <span className="text-success font-semibold">
                      Fork Verified Successfully!
                    </span>
                  </div>
                  <p className="text-slate-300 text-sm mb-4">
                    User <strong className="text-white">{verificationResult.username}</strong> has successfully forked the EDITH-MD repository.
                  </p>
                  <Button
                    onClick={onProceed}
                    className="cyber-button w-full py-2 px-4 rounded-lg font-semibold text-black"
                  >
                    Proceed to Configuration
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="glass-card rounded-lg p-4 border-red-500/50 bg-red-500/10 animate-fade-in">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="h-6 w-6 rounded-full bg-red-500 flex items-center justify-center">
                      <span className="text-white text-xs">!</span>
                    </div>
                    <span className="text-red-400 font-semibold">
                      Verification Failed
                    </span>
                  </div>
                  <p className="text-slate-300 text-sm">
                    {verificationResult.message}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
