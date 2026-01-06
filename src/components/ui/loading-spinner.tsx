import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Loader2, PawPrint } from "lucide-react";

interface LoadingSpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "paw";
  text?: string;
}

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-8 w-8",
  lg: "h-12 w-12",
};

export function LoadingSpinner({ 
  className, 
  size = "md", 
  variant = "default",
  text 
}: LoadingSpinnerProps) {
  if (variant === "paw") {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{ 
            duration: 1.5, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <PawPrint className={cn(sizeClasses[size], "text-primary")} />
        </motion.div>
        {text && (
          <p className="text-sm text-muted-foreground animate-pulse">{text}</p>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
      <Loader2 className={cn(sizeClasses[size], "animate-spin text-primary", className)} />
      {text && (
        <p className="text-sm text-muted-foreground">{text}</p>
      )}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <LoadingSpinner variant="paw" size="lg" text="Loading..." />
    </div>
  );
}

export function SectionLoader({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex items-center justify-center py-12">
      <LoadingSpinner variant="paw" size="md" text={text} />
    </div>
  );
}
