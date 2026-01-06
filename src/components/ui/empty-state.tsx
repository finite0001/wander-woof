import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { LucideIcon, FileText, Inbox, Search, PawPrint } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  variant?: "default" | "minimal" | "card";
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
  variant = "default",
}: EmptyStateProps) {
  const content = (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex flex-col items-center justify-center text-center",
        variant === "minimal" && "py-8",
        variant === "default" && "py-12",
        variant === "card" && "py-12 px-6 bg-card rounded-xl border shadow-sm",
        className
      )}
    >
      <div className={cn(
        "rounded-full p-4 mb-4",
        "bg-muted/50"
      )}>
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      
      <h3 className="text-lg font-semibold text-foreground mb-1">
        {title}
      </h3>
      
      {description && (
        <p className="text-muted-foreground text-sm max-w-sm mb-4">
          {description}
        </p>
      )}
      
      {action && (
        <Button onClick={action.onClick} variant="outline" size="sm">
          {action.label}
        </Button>
      )}
    </motion.div>
  );

  return content;
}

// Pre-built empty states for common scenarios
export function NoSubmissionsEmpty({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={PawPrint}
      title="No submissions yet"
      description="Customer submissions will appear here once they complete the intake form."
      action={onAction ? { label: "View Intake Form", onClick: onAction } : undefined}
    />
  );
}

export function NoResultsEmpty({ query }: { query?: string }) {
  return (
    <EmptyState
      icon={Search}
      title="No results found"
      description={query ? `No results matching "${query}"` : "Try adjusting your search or filters."}
      variant="minimal"
    />
  );
}

export function NoDocumentsEmpty({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={FileText}
      title="No documents uploaded"
      description="Upload medical records to begin the review process."
      action={onAction ? { label: "Upload Documents", onClick: onAction } : undefined}
    />
  );
}
