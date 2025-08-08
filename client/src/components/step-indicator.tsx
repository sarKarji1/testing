import { User, Settings, Rocket } from "lucide-react";

interface StepIndicatorProps {
  currentStep: number;
}

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  const steps = [
    { number: 1, title: "Verification", icon: User },
    { number: 2, title: "Configuration", icon: Settings },
    { number: 3, title: "Deployment", icon: Rocket },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-center space-x-8 mb-8">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = step.number <= currentStep;
          const isCompleted = step.number < currentStep;
          
          return (
            <div key={step.number} className="step-indicator flex flex-col items-center">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${
                  isActive
                    ? "bg-cyan animate-glow"
                    : "bg-slate-600"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? "text-black" : "text-slate-400"
                  }`}
                />
              </div>
              <span
                className={`text-sm font-medium ${
                  isActive ? "text-cyan" : "text-slate-400"
                }`}
              >
                {step.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
