import { motion } from "framer-motion";
import { format, differenceInDays } from "date-fns";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Calendar,
  ChevronRight,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TimelineResult, Milestone, getCountryInfo } from "@/utils/timelineCalculator";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface TimelineCalculatorProps {
  timeline: TimelineResult;
  compact?: boolean;
}

const getStatusIcon = (status: Milestone["status"]) => {
  switch (status) {
    case "complete":
      return <CheckCircle2 className="w-5 h-5 text-accent" />;
    case "pending":
      return <Clock className="w-5 h-5 text-primary" />;
    case "warning":
      return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    case "critical":
      return <XCircle className="w-5 h-5 text-destructive" />;
  }
};

const getStatusColor = (status: Milestone["status"]) => {
  switch (status) {
    case "complete":
      return "border-accent bg-accent/5";
    case "pending":
      return "border-primary/30 bg-primary/5";
    case "warning":
      return "border-yellow-500/50 bg-yellow-500/5";
    case "critical":
      return "border-destructive/50 bg-destructive/5";
  }
};

const getOverallStatusStyles = (status: "green" | "yellow" | "red") => {
  switch (status) {
    case "green":
      return {
        bg: "bg-accent/10",
        border: "border-accent/30",
        text: "text-accent",
        icon: CheckCircle2,
        label: "Timeline Feasible",
      };
    case "yellow":
      return {
        bg: "bg-yellow-500/10",
        border: "border-yellow-500/30",
        text: "text-yellow-600",
        icon: AlertTriangle,
        label: "Tight Timeline",
      };
    case "red":
      return {
        bg: "bg-destructive/10",
        border: "border-destructive/30",
        text: "text-destructive",
        icon: XCircle,
        label: "Insufficient Time",
      };
  }
};

const TimelineCalculator = ({ timeline, compact = false }: TimelineCalculatorProps) => {
  const today = new Date();
  const daysUntilTravel = differenceInDays(timeline.travelDate, today);
  const countryInfo = getCountryInfo(timeline.country);
  const statusStyles = getOverallStatusStyles(timeline.overallStatus);
  const StatusIcon = statusStyles.icon;

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "rounded-xl border p-4",
          statusStyles.bg,
          statusStyles.border
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <StatusIcon className={cn("w-5 h-5", statusStyles.text)} />
            <div>
              <p className={cn("font-semibold", statusStyles.text)}>
                {statusStyles.label}
              </p>
              <p className="text-sm text-muted-foreground">
                {timeline.milestones.length} milestones • {daysUntilTravel} days until travel
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {timeline.tier} requirements
            </p>
            <p className="text-sm font-medium text-foreground">
              {timeline.country}
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="text-center">
        <h3 className="text-xl font-bold text-foreground">
          Travel Timeline for {timeline.country}
        </h3>
        <p className="text-muted-foreground mt-1">
          {countryInfo.description}
        </p>
      </div>

      {/* Overall Status */}
      <div
        className={cn(
          "rounded-xl border p-4 flex items-center justify-between",
          statusStyles.bg,
          statusStyles.border
        )}
      >
        <div className="flex items-center gap-3">
          <StatusIcon className={cn("w-6 h-6", statusStyles.text)} />
          <div>
            <p className={cn("font-semibold", statusStyles.text)}>
              {statusStyles.label}
            </p>
            <p className="text-sm text-muted-foreground">
              Travel Date: {format(timeline.travelDate, "MMMM d, yyyy")} ({daysUntilTravel} days away)
            </p>
          </div>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">
            Minimum Required
          </p>
          <p className="text-sm font-medium text-foreground">
            {countryInfo.minDays} days
          </p>
        </div>
      </div>

      {/* Warning Message */}
      {timeline.warningMessage && (
        <Alert
          variant={timeline.overallStatus === "red" ? "destructive" : "default"}
          className={timeline.overallStatus === "yellow" ? "border-yellow-500/50 bg-yellow-500/10" : ""}
        >
          <Info className="h-4 w-4" />
          <AlertDescription>{timeline.warningMessage}</AlertDescription>
        </Alert>
      )}

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

        <div className="space-y-4">
          {timeline.milestones.map((milestone, index) => (
            <motion.div
              key={milestone.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative pl-14"
            >
              {/* Timeline dot */}
              <div
                className={cn(
                  "absolute left-4 w-5 h-5 rounded-full border-2 bg-background flex items-center justify-center",
                  milestone.status === "complete" && "border-accent bg-accent",
                  milestone.status === "pending" && "border-primary",
                  milestone.status === "warning" && "border-yellow-500",
                  milestone.status === "critical" && "border-destructive"
                )}
              >
                {milestone.status === "complete" && (
                  <CheckCircle2 className="w-3 h-3 text-accent-foreground" />
                )}
              </div>

              {/* Milestone card */}
              <div
                className={cn(
                  "rounded-xl border p-4 transition-all hover:shadow-sm",
                  getStatusColor(milestone.status)
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {getStatusIcon(milestone.status)}
                      <h4 className="font-semibold text-foreground">
                        {milestone.name}
                      </h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {milestone.description}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="flex items-center gap-1 text-sm font-medium text-foreground">
                      <Calendar className="w-4 h-4" />
                      {format(milestone.requiredDate, "MMM d")}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {milestone.daysBeforeTravel} days before
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Travel Day */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: timeline.milestones.length * 0.1 }}
            className="relative pl-14"
          >
            <div className="absolute left-4 w-5 h-5 rounded-full border-2 border-primary bg-primary flex items-center justify-center">
              <ChevronRight className="w-3 h-3 text-primary-foreground" />
            </div>
            <div className="rounded-xl border-2 border-primary bg-primary/5 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-primary">Travel Day! ✈️</h4>
                  <p className="text-sm text-muted-foreground">
                    Your pet is ready for {timeline.country}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-primary">
                    {format(timeline.travelDate, "MMM d, yyyy")}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 justify-center text-xs text-muted-foreground pt-4 border-t border-border">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-accent" />
          <span>Complete</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-primary" />
          <span>Pending</span>
        </div>
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-yellow-500" />
          <span>Urgent</span>
        </div>
        <div className="flex items-center gap-1.5">
          <XCircle className="w-4 h-4 text-destructive" />
          <span>Overdue</span>
        </div>
      </div>
    </motion.div>
  );
};

export default TimelineCalculator;
