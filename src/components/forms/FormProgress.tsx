import { motion } from "framer-motion";
import { Check, PawPrint, User, Plane, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormProgressProps {
  currentStep: number;
  totalSteps: number;
}

const steps = [
  { icon: PawPrint, label: "Pet Info" },
  { icon: User, label: "Owner Info" },
  { icon: Plane, label: "Travel Details" },
  { icon: FileText, label: "Documents" },
];

const FormProgress = ({ currentStep, totalSteps }: FormProgressProps) => {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="flex items-center justify-between">
        {steps.slice(0, totalSteps).map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          const StepIcon = step.icon;

          return (
            <div key={step.label} className="flex-1 flex items-center">
              <div className="flex flex-col items-center relative">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isCurrent ? 1.1 : 1,
                    backgroundColor: isCompleted
                      ? "hsl(var(--accent))"
                      : isCurrent
                      ? "hsl(var(--primary))"
                      : "hsl(var(--muted))",
                  }}
                  className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                    isCompleted || isCurrent ? "text-white" : "text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <StepIcon className="w-5 h-5" />
                  )}
                </motion.div>
                <span
                  className={cn(
                    "text-xs mt-2 font-medium text-center whitespace-nowrap",
                    isCurrent ? "text-primary" : isCompleted ? "text-accent" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
              </div>

              {index < totalSteps - 1 && (
                <div className="flex-1 h-1 mx-3 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: isCompleted ? "100%" : "0%" }}
                    transition={{ duration: 0.3 }}
                    className="h-full bg-accent"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FormProgress;
