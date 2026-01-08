import { useState, useEffect, useMemo } from "react";
import { format, parseISO } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  X,
  Edit2,
  Save,
  AlertTriangle,
  AlertCircle,
  Info,
  FileText,
  Shield,
  Syringe,
  TestTube,
  CheckCircle,
  Clock,
  ExternalLink,
  BadgeCheck,
  Sparkles,
  TrendingUp,
  Eye,
  Zap,
  ClipboardCheck,
  Calendar,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ExtractedMedicalData,
  ExtractedField,
  ConfidenceLevel,
  SignatureStatus,
  VaccineStatus,
  TestResult,
  FlaggedIssue,
  mockExtractedData,
} from "@/data/mockExtractedData";
import { toast } from "sonner";
import { 
  matchComplianceRequirements, 
  ComplianceMatchResult, 
  ComplianceItem, 
  ComplianceStatus 
} from "@/utils/complianceMatcher";

import { ProcessingStatus } from "@/context/SubmissionContext";

interface ExtractedDataTabProps {
  submissionId: string;
  destinationCountry: string;
  travelDate: Date | string;
  microchipNumber?: string;
  microchipDate?: string;
  extractedData?: ExtractedMedicalData;
  processingStatus?: ProcessingStatus;
}

const confidenceConfig: Record<ConfidenceLevel, { 
  label: string; 
  color: string; 
  bgColor: string;
  borderColor: string;
  icon: React.ReactNode;
  score: number;
}> = {
  high: { 
    label: "High", 
    color: "text-emerald-600", 
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    borderColor: "border-emerald-300 dark:border-emerald-700",
    icon: <CheckCircle className="h-3 w-3" />,
    score: 100,
  },
  medium: { 
    label: "Medium", 
    color: "text-amber-600", 
    bgColor: "bg-amber-100 dark:bg-amber-900/30",
    borderColor: "border-amber-300 dark:border-amber-700",
    icon: <Eye className="h-3 w-3" />,
    score: 70,
  },
  low: { 
    label: "Low", 
    color: "text-red-600", 
    bgColor: "bg-red-100 dark:bg-red-900/30",
    borderColor: "border-red-300 dark:border-red-700",
    icon: <AlertTriangle className="h-3 w-3" />,
    score: 40,
  },
};

const signatureConfig: Record<SignatureStatus, { icon: React.ReactNode; label: string; color: string }> = {
  legible: { icon: <Check className="h-3.5 w-3.5" />, label: "Legible", color: "text-emerald-600" },
  faded: { icon: <AlertTriangle className="h-3.5 w-3.5" />, label: "Faded", color: "text-amber-600" },
  missing: { icon: <X className="h-3.5 w-3.5" />, label: "Missing", color: "text-red-600" },
};

const vaccineStatusConfig: Record<VaccineStatus, { label: string; color: string; bgColor: string }> = {
  up_to_date: { label: "Up to Date", color: "text-emerald-600", bgColor: "bg-emerald-100 dark:bg-emerald-900/30" },
  lapsed: { label: "Lapsed", color: "text-amber-600", bgColor: "bg-amber-100 dark:bg-amber-900/30" },
  missing: { label: "Missing", color: "text-red-600", bgColor: "bg-red-100 dark:bg-red-900/30" },
};

const testResultConfig: Record<TestResult, { label: string; color: string; bgColor: string }> = {
  pass: { label: "Pass (≥0.5 IU/mL)", color: "text-emerald-600", bgColor: "bg-emerald-100 dark:bg-emerald-900/30" },
  fail: { label: "Fail (<0.5 IU/mL)", color: "text-red-600", bgColor: "bg-red-100 dark:bg-red-900/30" },
  pending: { label: "Pending", color: "text-muted-foreground", bgColor: "bg-muted" },
};

interface EditableFieldProps {
  label: string;
  field: ExtractedField<string | number>;
  onSave: (value: string) => void;
  onVerify: () => void;
  type?: "text" | "date" | "number";
  highlightLowConfidence?: boolean;
}

function EditableField({ label, field, onSave, onVerify, type = "text", highlightLowConfidence = true }: EditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(String(field.value));

  const confidence = confidenceConfig[field.confidence];
  const needsAttention = highlightLowConfidence && field.confidence === "low" && !field.verified;

  const handleSave = () => {
    onSave(editValue);
    setIsEditing(false);
    toast.success(`${label} updated`);
  };

  const handleCancel = () => {
    setEditValue(String(field.value));
    setIsEditing(false);
  };

  const handleVerify = () => {
    onVerify();
    toast.success(`${label} verified`);
  };

  return (
    <motion.div 
      className={cn(
        "p-3 rounded-lg border transition-all",
        needsAttention 
          ? "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800 ring-1 ring-red-200 dark:ring-red-800" 
          : "bg-muted/30 border-transparent hover:border-border"
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground uppercase tracking-wide">{label}</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge 
                variant="outline" 
                className={cn(
                  "text-xs px-1.5 py-0 gap-1 cursor-help", 
                  confidence.color,
                  confidence.bgColor,
                  confidence.borderColor
                )}
              >
                {confidence.icon}
                {confidence.label}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-medium">Confidence: {confidence.label}</p>
              <p className="text-xs text-muted-foreground">
                {field.confidence === "high" && "Clearly readable, unambiguous data"}
                {field.confidence === "medium" && "Partially readable, may need verification"}
                {field.confidence === "low" && "Unclear or inferred, verification required"}
              </p>
            </TooltipContent>
          </Tooltip>
          {needsAttention && (
            <Badge variant="destructive" className="text-xs px-1.5 py-0 animate-pulse">
              <Zap className="h-3 w-3 mr-1" />
              Needs Review
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          {field.verified ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline" className="text-xs px-1.5 py-0 text-emerald-600 border-emerald-300 bg-emerald-50 dark:bg-emerald-900/20">
                  <BadgeCheck className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>Verified by {field.verifiedBy}</p>
                <p className="text-xs text-muted-foreground">
                  {field.verifiedAt && format(field.verifiedAt, "MMM d, yyyy 'at' h:mm a")}
                </p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={handleVerify}
            >
              <CheckCircle className="h-3 w-3 mr-1" />
              Verify
            </Button>
          )}
          {!isEditing && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => setIsEditing(true)}
            >
              <Edit2 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isEditing ? (
          <motion.div
            key="editing"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="flex items-center gap-2 mt-2"
          >
            <Input
              type={type}
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-8 text-sm"
              autoFocus
            />
            <Button size="sm" className="h-8 px-2" onClick={handleSave}>
              <Save className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" variant="ghost" className="h-8 px-2" onClick={handleCancel}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="display"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
          >
            <p className={cn(
              "font-medium text-foreground",
              type === "date" && "font-mono"
            )}>
              {type === "date" && field.value ? format(new Date(String(field.value)), "MMM d, yyyy") : String(field.value)}
            </p>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <FileText className="h-3 w-3" />
              {field.source.filename}
              {field.source.page && ` - Page ${field.source.page}`}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Confidence statistics component
interface ConfidenceStats {
  total: number;
  high: number;
  medium: number;
  low: number;
  verified: number;
  averageScore: number;
}

function ConfidenceSummaryCard({ stats }: { stats: ConfidenceStats }) {
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-600";
    if (score >= 70) return "text-amber-600";
    return "text-red-600";
  };

  const getProgressColor = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Extraction Confidence
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Overall Score */}
          <div className="flex items-center gap-4">
            <div className="text-center">
              <motion.div 
                className={cn("text-3xl font-bold", getScoreColor(stats.averageScore))}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                {Math.round(stats.averageScore)}%
              </motion.div>
              <div className="text-xs text-muted-foreground">Overall</div>
            </div>
            <div className="flex-1">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <motion.div 
                  className={cn("h-full rounded-full", getProgressColor(stats.averageScore))}
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.averageScore}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>

          {/* Breakdown */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 cursor-help">
                  <div className="text-lg font-bold text-emerald-600">{stats.high}</div>
                  <div className="text-xs text-emerald-600/80">High</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>High confidence fields</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30 cursor-help">
                  <div className="text-lg font-bold text-amber-600">{stats.medium}</div>
                  <div className="text-xs text-amber-600/80">Medium</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>Medium confidence - verify recommended</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 cursor-help">
                  <div className="text-lg font-bold text-red-600">{stats.low}</div>
                  <div className="text-xs text-red-600/80">Low</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>Low confidence - verification required</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="p-2 rounded-lg bg-primary/10 cursor-help">
                  <div className="text-lg font-bold text-primary">{stats.verified}</div>
                  <div className="text-xs text-primary/80">Verified</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>Fields verified by staff</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function FlaggedIssueCard({ issue }: { issue: FlaggedIssue }) {
  const severityConfig = {
    error: { icon: <AlertCircle className="h-4 w-4" />, color: "text-red-600", bgColor: "bg-red-50 dark:bg-red-900/20", borderColor: "border-red-200 dark:border-red-800" },
    warning: { icon: <AlertTriangle className="h-4 w-4" />, color: "text-amber-600", bgColor: "bg-amber-50 dark:bg-amber-900/20", borderColor: "border-amber-200 dark:border-amber-800" },
    info: { icon: <Info className="h-4 w-4" />, color: "text-blue-600", bgColor: "bg-blue-50 dark:bg-blue-900/20", borderColor: "border-blue-200 dark:border-blue-800" },
  };

  const config = severityConfig[issue.severity];

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn("p-4 rounded-lg border", config.bgColor, config.borderColor)}
    >
      <div className="flex items-start gap-3">
        <div className={cn("mt-0.5", config.color)}>{config.icon}</div>
        <div className="flex-1">
          <p className={cn("font-medium", config.color)}>{issue.message}</p>
          {issue.actionRequired && (
            <p className="text-sm text-muted-foreground mt-1">
              <span className="font-medium">Action:</span> {issue.actionRequired}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Compliance Status Badge Component
const complianceStatusConfig: Record<ComplianceStatus, { 
  label: string; 
  color: string; 
  bgColor: string;
  icon: React.ReactNode;
}> = {
  compliant: { 
    label: "Compliant", 
    color: "text-emerald-600", 
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    icon: <CheckCircle className="h-4 w-4" />
  },
  non_compliant: { 
    label: "Non-Compliant", 
    color: "text-red-600", 
    bgColor: "bg-red-100 dark:bg-red-900/30",
    icon: <X className="h-4 w-4" />
  },
  needs_review: { 
    label: "Needs Review", 
    color: "text-amber-600", 
    bgColor: "bg-amber-100 dark:bg-amber-900/30",
    icon: <AlertTriangle className="h-4 w-4" />
  },
  pending: { 
    label: "Pending", 
    color: "text-muted-foreground", 
    bgColor: "bg-muted",
    icon: <Clock className="h-4 w-4" />
  },
  not_applicable: { 
    label: "N/A", 
    color: "text-muted-foreground", 
    bgColor: "bg-muted",
    icon: <Info className="h-4 w-4" />
  },
};

function ComplianceDashboard({ result }: { result: ComplianceMatchResult }) {
  const categoryIcons: Record<string, React.ReactNode> = {
    documentation: <FileText className="h-4 w-4" />,
    vaccination: <Syringe className="h-4 w-4" />,
    testing: <TestTube className="h-4 w-4" />,
    treatment: <Syringe className="h-4 w-4" />,
    timing: <Calendar className="h-4 w-4" />,
  };

  const overallConfig = complianceStatusConfig[result.overallStatus];

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-primary" />
            Compliance Status — {result.country}
          </CardTitle>
          <Badge 
            variant="outline" 
            className={cn(
              "text-sm px-3 py-1 gap-1.5",
              overallConfig.color,
              overallConfig.bgColor
            )}
          >
            {overallConfig.icon}
            {overallConfig.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Completion</span>
            <span className="font-medium">{result.completionPercentage}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div 
              className={cn(
                "h-full rounded-full",
                result.completionPercentage >= 80 ? "bg-emerald-500" :
                result.completionPercentage >= 50 ? "bg-amber-500" : "bg-red-500"
              )}
              initial={{ width: 0 }}
              animate={{ width: `${result.completionPercentage}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Critical Blockers */}
        {result.criticalBlockers.length > 0 && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-2 text-red-600 font-medium mb-2">
              <AlertCircle className="h-4 w-4" />
              {result.criticalBlockers.length} Critical Blocker{result.criticalBlockers.length > 1 ? 's' : ''}
            </div>
            <div className="space-y-1">
              {result.criticalBlockers.map((blocker) => (
                <div key={blocker.id} className="text-sm text-red-600 dark:text-red-400">
                  • {blocker.requirement}: {blocker.details}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Deadlines */}
        {result.upcomingDeadlines.length > 0 && (
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
            <div className="flex items-center gap-2 text-amber-600 font-medium mb-2">
              <Calendar className="h-4 w-4" />
              Upcoming Deadlines
            </div>
            <div className="space-y-1">
              {result.upcomingDeadlines.slice(0, 3).map((item) => (
                <div key={item.id} className="text-sm text-amber-700 dark:text-amber-400 flex items-center gap-2">
                  <span className="font-medium">{item.requirement}:</span>
                  {item.dueDate && format(item.dueDate, "MMM d, yyyy")}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Compliance Items Grid */}
        <div className="grid gap-2">
          {result.items.map((item) => {
            const statusConfig = complianceStatusConfig[item.status];
            const categoryIcon = categoryIcons[item.category] || <FileText className="h-4 w-4" />;
            
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "p-3 rounded-lg border transition-all",
                  item.status === "compliant" && "bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800",
                  item.status === "non_compliant" && "bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-800",
                  item.status === "needs_review" && "bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800",
                  item.status === "pending" && "bg-muted/30 border-border",
                  item.status === "not_applicable" && "bg-muted/30 border-border opacity-60"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={cn("mt-0.5", statusConfig.color)}>
                      {categoryIcon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm text-foreground">
                          {item.requirement}
                        </span>
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "text-xs px-1.5 py-0 gap-1",
                            statusConfig.color,
                            statusConfig.bgColor
                          )}
                        >
                          {statusConfig.icon}
                          {statusConfig.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {item.details}
                      </p>
                      {item.extractedValue && (
                        <p className="text-xs text-muted-foreground mt-1">
                          <span className="font-medium">Extracted:</span> {item.extractedValue}
                        </p>
                      )}
                      {item.actionRequired && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          {item.actionRequired}
                        </p>
                      )}
                    </div>
                  </div>
                  {item.dueDate && (
                    <div className="text-right shrink-0">
                      <div className="text-xs text-muted-foreground">Due</div>
                      <div className="text-xs font-medium">
                        {format(item.dueDate, "MMM d")}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="text-xs text-muted-foreground flex items-center gap-1 pt-2 border-t">
          <Clock className="h-3 w-3" />
          Last checked: {format(result.lastChecked, "MMM d, yyyy 'at' h:mm a")}
        </div>
      </CardContent>
    </Card>
  );
}

export function ExtractedDataTab({ submissionId, destinationCountry, travelDate, microchipNumber, microchipDate, extractedData, processingStatus }: ExtractedDataTabProps) {
  // Use provided extracted data, fall back to mock data for demo
  const initialData = extractedData || mockExtractedData[submissionId] || null;
  const [data, setData] = useState<ExtractedMedicalData | null>(initialData);

  // Update when extractedData prop changes
  useEffect(() => {
    if (extractedData) {
      setData(extractedData);
    }
  }, [extractedData]);

  // Calculate compliance match result
  const complianceResult = useMemo<ComplianceMatchResult | null>(() => {
    const parsedTravelDate = typeof travelDate === "string" ? parseISO(travelDate) : travelDate;
    const parsedMicrochipDate = microchipDate 
      ? (typeof microchipDate === "string" ? parseISO(microchipDate) : microchipDate) 
      : undefined;
    
    return matchComplianceRequirements(
      data,
      destinationCountry,
      parsedTravelDate,
      microchipNumber,
      parsedMicrochipDate
    );
  }, [data, destinationCountry, travelDate, microchipNumber, microchipDate]);

  // Calculate confidence statistics
  const confidenceStats = useMemo<ConfidenceStats | null>(() => {
    if (!data) return null;

    const fields: ExtractedField<any>[] = [];
    
    // Collect all fields
    if (data.microchip) {
      fields.push(data.microchip.number, data.microchip.implantDate);
    }
    if (data.rabiesVaccination) {
      fields.push(
        data.rabiesVaccination.date,
        data.rabiesVaccination.lotNumber,
        data.rabiesVaccination.manufacturer,
        data.rabiesVaccination.expirationDate
      );
    }
    data.coreVaccines?.forEach(v => fields.push(v.date));
    data.otherVaccines?.forEach(v => fields.push(v.date));
    if (data.rnatt) {
      fields.push(data.rnatt.date, data.rnatt.result, data.rnatt.lab);
    }

    const validFields = fields.filter(f => f && f.value);
    const high = validFields.filter(f => f.confidence === "high").length;
    const medium = validFields.filter(f => f.confidence === "medium").length;
    const low = validFields.filter(f => f.confidence === "low").length;
    const verified = validFields.filter(f => f.verified).length;
    
    const totalScore = validFields.reduce((sum, f) => sum + confidenceConfig[f.confidence].score, 0);
    const averageScore = validFields.length > 0 ? totalScore / validFields.length : 0;

    return {
      total: validFields.length,
      high,
      medium,
      low,
      verified,
      averageScore,
    };
  }, [data]);

  // Get fields that need attention
  const lowConfidenceFields = useMemo(() => {
    if (!data) return [];
    
    const fields: { label: string; field: ExtractedField<any> }[] = [];
    
    if (data.microchip?.number?.confidence === "low" && !data.microchip.number.verified) {
      fields.push({ label: "Microchip Number", field: data.microchip.number });
    }
    if (data.microchip?.implantDate?.confidence === "low" && !data.microchip.implantDate.verified) {
      fields.push({ label: "Microchip Implant Date", field: data.microchip.implantDate });
    }
    if (data.rabiesVaccination?.date?.confidence === "low" && !data.rabiesVaccination.date.verified) {
      fields.push({ label: "Rabies Vaccination Date", field: data.rabiesVaccination.date });
    }
    
    return fields;
  }, [data]);

  // Show processing state
  if (processingStatus === "processing") {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="inline-block"
            >
              <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
            </motion.div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              AI Processing Medical Records...
            </h3>
            <p className="text-muted-foreground mb-4">
              Extracting vaccination dates, microchip data, and more
            </p>
            <div className="max-w-xs mx-auto">
              <motion.div 
                className="h-2 bg-muted rounded-full overflow-hidden"
              >
                <motion.div
                  className="h-full bg-primary rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 3, ease: "easeInOut" }}
                />
              </motion.div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show error state
  if (processingStatus === "error") {
    return (
      <Card className="border-red-200 dark:border-red-800">
        <CardContent className="py-12">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Extraction Failed
            </h3>
            <p className="text-muted-foreground mb-4">
              There was an error processing the medical records. Please try re-uploading.
            </p>
            <Button variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              Re-upload Documents
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No Extracted Data Available
            </h3>
            <p className="text-muted-foreground mb-4">
              Upload medical records to begin AI-powered extraction
            </p>
            <Button variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              View Uploaded Files
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleFieldUpdate = (fieldPath: string) => (value: string) => {
    // In real app, this would update the backend
    console.log(`Updating ${fieldPath} to ${value}`);
  };

  const handleFieldVerify = (fieldPath: string) => () => {
    // In real app, this would mark field as verified
    console.log(`Verifying ${fieldPath}`);
  };

  const requiresRNATT = ["Australia", "Japan", "New Zealand", "Singapore"].includes(destinationCountry);

  const handleVerifyAllHigh = () => {
    // In real app, this would batch verify all high-confidence unverified fields
    toast.success("All high-confidence fields marked for verification");
  };

  return (
    <div className="space-y-6">
      {/* Header with last processed info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="font-medium text-foreground">AI Extraction Results</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          Last processed: {format(data.lastProcessed, "MMM d, yyyy 'at' h:mm a")}
        </div>
      </div>

      {/* Confidence Summary */}
      {confidenceStats && <ConfidenceSummaryCard stats={confidenceStats} />}

      {/* Compliance Dashboard */}
      {complianceResult && <ComplianceDashboard result={complianceResult} />}

      {/* Low Confidence Alert */}
      {lowConfidenceFields.length > 0 && (
        <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-red-700 dark:text-red-400">
              <AlertTriangle className="h-4 w-4" />
              {lowConfidenceFields.length} Field{lowConfidenceFields.length > 1 ? "s" : ""} Need Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-600 dark:text-red-400 mb-3">
              These fields have low confidence scores and require manual review:
            </p>
            <div className="flex flex-wrap gap-2">
              {lowConfidenceFields.map(({ label }) => (
                <Badge key={label} variant="outline" className="text-red-600 border-red-300">
                  {label}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Flagged Issues Section */}
      {data.flaggedIssues.length > 0 && (
        <Card className="border-amber-200 dark:border-amber-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Flagged Issues ({data.flaggedIssues.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.flaggedIssues.map((issue) => (
              <FlaggedIssueCard key={issue.id} issue={issue} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Microchip Information */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Microchip Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            <EditableField
              label="Microchip Number"
              field={data.microchip.number}
              onSave={handleFieldUpdate("microchip.number")}
              onVerify={handleFieldVerify("microchip.number")}
            />
            <EditableField
              label="Implant Date"
              field={data.microchip.implantDate}
              onSave={handleFieldUpdate("microchip.implantDate")}
              onVerify={handleFieldVerify("microchip.implantDate")}
              type="date"
            />
          </div>
        </CardContent>
      </Card>

      {/* Rabies Vaccination */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Syringe className="h-5 w-5 text-primary" />
            Rabies Vaccination
            <Badge variant={data.rabiesVaccination.type === "booster" ? "secondary" : "outline"}>
              {data.rabiesVaccination.type === "booster" ? "Booster" : "Primary"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <EditableField
              label="Vaccination Date"
              field={data.rabiesVaccination.date}
              onSave={handleFieldUpdate("rabiesVaccination.date")}
              onVerify={handleFieldVerify("rabiesVaccination.date")}
              type="date"
            />
            <EditableField
              label="Expiration Date"
              field={data.rabiesVaccination.expirationDate}
              onSave={handleFieldUpdate("rabiesVaccination.expirationDate")}
              onVerify={handleFieldVerify("rabiesVaccination.expirationDate")}
              type="date"
            />
            <EditableField
              label="Lot Number"
              field={data.rabiesVaccination.lotNumber}
              onSave={handleFieldUpdate("rabiesVaccination.lotNumber")}
              onVerify={handleFieldVerify("rabiesVaccination.lotNumber")}
            />
            <EditableField
              label="Manufacturer"
              field={data.rabiesVaccination.manufacturer}
              onSave={handleFieldUpdate("rabiesVaccination.manufacturer")}
              onVerify={handleFieldVerify("rabiesVaccination.manufacturer")}
            />
          </div>

          {/* Signature Status */}
          <div className="p-3 rounded-lg bg-muted/30 border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wide">
                  Veterinarian Signature
                </span>
              </div>
              <div className={cn(
                "flex items-center gap-1.5 px-2 py-1 rounded-full text-sm font-medium",
                signatureConfig[data.rabiesVaccination.signatureStatus].color,
                data.rabiesVaccination.signatureStatus === "legible" && "bg-emerald-100 dark:bg-emerald-900/30",
                data.rabiesVaccination.signatureStatus === "faded" && "bg-amber-100 dark:bg-amber-900/30",
                data.rabiesVaccination.signatureStatus === "missing" && "bg-red-100 dark:bg-red-900/30"
              )}>
                {signatureConfig[data.rabiesVaccination.signatureStatus].icon}
                {signatureConfig[data.rabiesVaccination.signatureStatus].label}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Core Vaccines */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Syringe className="h-5 w-5 text-primary" />
            Core Vaccines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.coreVaccines.map((vaccine, index) => (
              <div key={index} className="p-3 rounded-lg bg-muted/30 border">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-foreground">{vaccine.name}</span>
                  <Badge className={cn(
                    "text-xs",
                    vaccineStatusConfig[vaccine.status].bgColor,
                    vaccineStatusConfig[vaccine.status].color
                  )} variant="outline">
                    {vaccineStatusConfig[vaccine.status].label}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {format(new Date(vaccine.date.value), "MMM d, yyyy")}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <FileText className="h-3 w-3" />
                    {vaccine.date.source.filename}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* RNATT Test (if required or present) */}
      {(requiresRNATT || data.rnatt) && (
        <Card className={cn(!data.rnatt && "border-red-200 dark:border-red-800")}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <TestTube className="h-5 w-5 text-primary" />
              RNATT Test (Rabies Titer)
              {requiresRNATT && (
                <Badge variant="destructive" className="text-xs">Required</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.rnatt ? (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <EditableField
                    label="Test Date"
                    field={data.rnatt.date}
                    onSave={handleFieldUpdate("rnatt.date")}
                    onVerify={handleFieldVerify("rnatt.date")}
                    type="date"
                  />
                  <div className="p-3 rounded-lg bg-muted/30 border">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">
                        Result
                      </span>
                      <Badge className={cn(
                        "text-xs",
                        testResultConfig[data.rnatt.status].bgColor,
                        testResultConfig[data.rnatt.status].color
                      )} variant="outline">
                        {testResultConfig[data.rnatt.status].label}
                      </Badge>
                    </div>
                    <p className="font-medium text-foreground font-mono">
                      {data.rnatt.result.value} IU/mL
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {data.rnatt.result.source.filename}
                    </p>
                  </div>
                </div>
                <EditableField
                  label="Laboratory"
                  field={data.rnatt.lab}
                  onSave={handleFieldUpdate("rnatt.lab")}
                  onVerify={handleFieldVerify("rnatt.lab")}
                />
              </div>
            ) : (
              <div className="p-6 text-center border-2 border-dashed border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-900/10">
                <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-3" />
                <p className="font-medium text-red-700 dark:text-red-400 mb-1">
                  No RNATT Test Found
                </p>
                <p className="text-sm text-red-600 dark:text-red-400">
                  {destinationCountry} requires RNATT testing at least 180 days before travel
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Other Vaccines */}
      {data.otherVaccines.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Syringe className="h-5 w-5 text-primary" />
              Other Vaccines
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.otherVaccines.map((vaccine, index) => (
                <div key={index} className="p-3 rounded-lg bg-muted/30 border">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{vaccine.name}</span>
                      {vaccine.required && (
                        <Badge variant="outline" className="text-xs">Required</Badge>
                      )}
                    </div>
                    <Badge className={cn(
                      "text-xs",
                      vaccineStatusConfig[vaccine.status].bgColor,
                      vaccineStatusConfig[vaccine.status].color
                    )} variant="outline">
                      {vaccineStatusConfig[vaccine.status].label}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {format(new Date(vaccine.date.value), "MMM d, yyyy")}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <FileText className="h-3 w-3" />
                      {vaccine.date.source.filename}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Data Quality Summary */}
      <Card className="bg-muted/30">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="text-center cursor-help">
                    <div className="text-2xl font-bold text-emerald-600">
                      {confidenceStats?.verified || 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Verified</div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Fields manually verified by staff</TooltipContent>
              </Tooltip>
              <Separator orientation="vertical" className="h-10" />
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="text-center cursor-help">
                    <div className="text-2xl font-bold text-foreground">
                      {confidenceStats?.total || 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Fields</div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Total extracted data fields</TooltipContent>
              </Tooltip>
              <Separator orientation="vertical" className="h-10" />
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="text-center cursor-help">
                    <div className="text-2xl font-bold text-amber-600">
                      {data.flaggedIssues.filter(i => i.severity !== "info").length}
                    </div>
                    <div className="text-xs text-muted-foreground">Issues</div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Warnings and errors requiring attention</TooltipContent>
              </Tooltip>
            </div>
            <div className="flex gap-2">
              {confidenceStats && confidenceStats.high > confidenceStats.verified && (
                <Button variant="outline" size="sm" onClick={handleVerifyAllHigh}>
                  <Zap className="h-4 w-4 mr-2" />
                  Quick Verify ({confidenceStats.high - confidenceStats.verified})
                </Button>
              )}
              <Button variant="outline" size="sm">
                <CheckCircle className="h-4 w-4 mr-2" />
                Verify All
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
