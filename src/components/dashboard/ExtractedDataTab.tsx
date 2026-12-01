import { useState, useEffect, useMemo, useCallback } from "react";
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
  ChevronDown,
  ChevronUp,
  RefreshCw,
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
} from "@/types/extractedData";
import { toast } from "sonner";
import { 
  matchComplianceRequirements, 
  ComplianceMatchResult, 
  ComplianceItem, 
  ComplianceStatus 
} from "@/utils/complianceMatcher";
import { ProcessingStatus, useSubmissions } from "@/context/SubmissionContext";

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
  const [isHovered, setIsHovered] = useState(false);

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
        "px-2.5 py-2 rounded-md border transition-all group",
        needsAttention 
          ? "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800" 
          : "bg-muted/20 border-transparent hover:bg-muted/40"
      )}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <span className="text-[11px] text-muted-foreground uppercase tracking-wide shrink-0">{label}</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className={cn("shrink-0", confidence.color)}>
                {confidence.icon}
              </span>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              {confidence.label} confidence
            </TooltipContent>
          </Tooltip>
          {field.verified && (
            <BadgeCheck className="h-3 w-3 text-emerald-600 shrink-0" />
          )}
          {needsAttention && (
            <Zap className="h-3 w-3 text-red-500 animate-pulse shrink-0" />
          )}
        </div>
        
        {/* Hover-only action buttons */}
        <div className={cn(
          "flex items-center gap-0.5 transition-opacity",
          isHovered || isEditing ? "opacity-100" : "opacity-0"
        )}>
          {!field.verified && !isEditing && (
            <Button aria-label="Verify item"
              variant="ghost"
              size="sm"
              className="h-5 px-1.5 text-[10px]"
              onClick={handleVerify}
            >
              <CheckCircle className="h-2.5 w-2.5" />
            </Button>
          )}
          {!isEditing && (
            <Button aria-label="Edit"
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0"
              onClick={() => setIsEditing(true)}
            >
              <Edit2 className="h-2.5 w-2.5" />
            </Button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isEditing ? (
          <motion.div
            key="editing"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-1.5 mt-1.5"
          >
            <Input
              type={type}
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-7 text-xs"
              autoFocus
            />
            <Button aria-label="Save changes" size="sm" className="h-7 px-2" onClick={handleSave}>
              <Save className="h-3 w-3" />
            </Button>
            <Button aria-label="Cancel editing" size="sm" variant="ghost" className="h-7 px-2" onClick={handleCancel}>
              <X className="h-3 w-3" />
            </Button>
          </motion.div>
        ) : (
          <div className="mt-0.5">
            <p className={cn(
              "text-sm font-medium text-foreground truncate",
              type === "date" && "font-mono text-xs"
            )}>
              {type === "date" && field.value ? format(new Date(String(field.value)), "MMM d, yyyy") : String(field.value)}
            </p>
          </div>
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
    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20">
      {/* Compact score display */}
      <div className="flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-primary shrink-0" />
        <motion.span 
          className={cn("text-lg font-bold", getScoreColor(stats.averageScore))}
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
        >
          {Math.round(stats.averageScore)}%
        </motion.span>
      </div>
      
      {/* Mini progress bar */}
      <div className="flex-1 max-w-24">
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <motion.div 
            className={cn("h-full rounded-full", getProgressColor(stats.averageScore))}
            initial={{ width: 0 }}
            animate={{ width: `${stats.averageScore}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      {/* Compact stat chips */}
      <div className="flex items-center gap-1.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 cursor-help">
              <CheckCircle className="h-2.5 w-2.5" />
              {stats.high}
            </span>
          </TooltipTrigger>
          <TooltipContent>High confidence</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 cursor-help">
              <Eye className="h-2.5 w-2.5" />
              {stats.medium}
            </span>
          </TooltipTrigger>
          <TooltipContent>Medium confidence</TooltipContent>
        </Tooltip>
        {stats.low > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 cursor-help">
                <AlertTriangle className="h-2.5 w-2.5" />
                {stats.low}
              </span>
            </TooltipTrigger>
            <TooltipContent>Low confidence - needs review</TooltipContent>
          </Tooltip>
        )}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary cursor-help">
              <BadgeCheck className="h-2.5 w-2.5" />
              {stats.verified}
            </span>
          </TooltipTrigger>
          <TooltipContent>Verified by staff</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}

function FlaggedIssueCard({ issue }: { issue: FlaggedIssue }) {
  const severityConfig = {
    error: { icon: <AlertCircle className="h-3.5 w-3.5" />, color: "text-red-600", bgColor: "bg-red-50 dark:bg-red-900/20", borderColor: "border-red-200 dark:border-red-800" },
    warning: { icon: <AlertTriangle className="h-3.5 w-3.5" />, color: "text-amber-600", bgColor: "bg-amber-50 dark:bg-amber-900/20", borderColor: "border-amber-200 dark:border-amber-800" },
    info: { icon: <Info className="h-3.5 w-3.5" />, color: "text-blue-600", bgColor: "bg-blue-50 dark:bg-blue-900/20", borderColor: "border-blue-200 dark:border-blue-800" },
  };

  const config = severityConfig[issue.severity];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("px-3 py-2 rounded-md border", config.bgColor, config.borderColor)}
    >
      <div className="flex items-center gap-2">
        <div className={cn("shrink-0", config.color)}>{config.icon}</div>
        <p className={cn("text-sm font-medium flex-1", config.color)}>{issue.message}</p>
        {issue.actionRequired && (
          <span className="text-xs text-muted-foreground shrink-0">→ {issue.actionRequired}</span>
        )}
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
  const [showAllItems, setShowAllItems] = useState(false);
  
  const categoryIcons: Record<string, React.ReactNode> = {
    documentation: <FileText className="h-3.5 w-3.5" />,
    vaccination: <Syringe className="h-3.5 w-3.5" />,
    testing: <TestTube className="h-3.5 w-3.5" />,
    treatment: <Syringe className="h-3.5 w-3.5" />,
    timing: <Calendar className="h-3.5 w-3.5" />,
  };

  const overallConfig = complianceStatusConfig[result.overallStatus];
  
  // Filter items to show - only critical/warnings by default
  const criticalItems = result.items.filter(i => i.status === "non_compliant" || i.status === "needs_review");
  const compliantItems = result.items.filter(i => i.status === "compliant" || i.status === "pending" || i.status === "not_applicable");
  const itemsToShow = showAllItems ? result.items : criticalItems;

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-2 pt-3 px-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-semibold">{result.country}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge 
              variant="outline" 
              className={cn(
                "text-xs px-2 py-0.5 gap-1",
                overallConfig.color,
                overallConfig.bgColor
              )}
            >
              {overallConfig.icon}
              {overallConfig.label}
            </Badge>
            <span className="text-xs font-medium">{result.completionPercentage}%</span>
          </div>
        </div>
        {/* Compact progress bar */}
        <div className="h-1 bg-muted rounded-full overflow-hidden mt-2">
          <motion.div 
            className={cn(
              "h-full rounded-full",
              result.completionPercentage >= 80 ? "bg-emerald-500" :
              result.completionPercentage >= 50 ? "bg-amber-500" : "bg-red-500"
            )}
            initial={{ width: 0 }}
            animate={{ width: `${result.completionPercentage}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-3 pt-0 space-y-2">
        {/* Critical Blockers - Compact */}
        {result.criticalBlockers.length > 0 && (
          <div className="p-2 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-1.5 text-red-600 text-xs font-medium">
              <AlertCircle className="h-3 w-3" />
              {result.criticalBlockers.length} Blocker{result.criticalBlockers.length > 1 ? 's' : ''}
            </div>
            <div className="mt-1 space-y-0.5">
              {result.criticalBlockers.slice(0, 2).map((blocker) => (
                <div key={blocker.id} className="text-xs text-red-600 dark:text-red-400 truncate">
                  • {blocker.requirement}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Compact Compliance Items - only show critical by default */}
        {itemsToShow.length > 0 && (
          <div className="space-y-1">
            {itemsToShow.map((item) => {
              const statusConfig = complianceStatusConfig[item.status];
              const categoryIcon = categoryIcons[item.category] || <FileText className="h-3.5 w-3.5" />;
              
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-2 px-2 py-1.5 rounded-md text-xs",
                    item.status === "compliant" && "bg-emerald-50/50 dark:bg-emerald-900/10",
                    item.status === "non_compliant" && "bg-red-50/50 dark:bg-red-900/10",
                    item.status === "needs_review" && "bg-amber-50/50 dark:bg-amber-900/10",
                    (item.status === "pending" || item.status === "not_applicable") && "bg-muted/30 opacity-60"
                  )}
                >
                  <span className={cn("shrink-0", statusConfig.color)}>
                    {categoryIcon}
                  </span>
                  <span className="flex-1 truncate font-medium">{item.requirement}</span>
                  <span className={cn("shrink-0", statusConfig.color)}>
                    {statusConfig.icon}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Toggle to show all items */}
        {compliantItems.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full h-7 text-xs text-muted-foreground"
            onClick={() => setShowAllItems(!showAllItems)}
          >
            {showAllItems ? (
              <>
                <ChevronUp className="h-3 w-3 mr-1" />
                Hide {compliantItems.length} compliant items
              </>
            ) : (
              <>
                <ChevronDown className="h-3 w-3 mr-1" />
                Show {compliantItems.length} more items
              </>
            )}
          </Button>
        )}

        <div className="text-[10px] text-muted-foreground flex items-center gap-1 pt-1 border-t">
          <Clock className="h-2.5 w-2.5" />
          {format(result.lastChecked, "MMM d 'at' h:mm a")}
        </div>
      </CardContent>
    </Card>
  );
}

export function ExtractedDataTab({ submissionId, destinationCountry, travelDate, microchipNumber, microchipDate, extractedData, processingStatus }: ExtractedDataTabProps) {
  const { reExtractData } = useSubmissions();
  const [isReExtracting, setIsReExtracting] = useState(false);
  // Use provided extracted data only — no mock fallback
  const initialData = extractedData || null;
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

  // Must be declared before any early return — hooks cannot run conditionally.
  const handleReExtract = useCallback(async () => {
    setIsReExtracting(true);
    try {
      await reExtractData(submissionId);
    } finally {
      setIsReExtracting(false);
    }
  }, [reExtractData, submissionId]);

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

  const handleFieldUpdate = (_fieldPath: string) => (_value: string) => {
    // Field update handler — will persist to backend in a future iteration
  };

  const handleFieldVerify = (_fieldPath: string) => () => {
    // Field verify handler — will persist to backend in a future iteration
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
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReExtract}
            disabled={isReExtracting}
            className="h-7 text-xs gap-1.5"
          >
            <RefreshCw className={cn("h-3 w-3", isReExtracting && "animate-spin")} />
            Re-extract
          </Button>
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {format(data.lastProcessed, "MMM d, yyyy 'at' h:mm a")}
          </span>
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

      {/* Desexing Certificate (for Australia) */}
      {data.desexing && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-primary" />
              Desexing Certificate
              <Badge variant="secondary" className="text-xs">Australia Required</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              <EditableField
                label="Desexing Date"
                field={data.desexing.date}
                onSave={handleFieldUpdate("desexing.date")}
                onVerify={handleFieldVerify("desexing.date")}
                type="date"
              />
              <EditableField
                label="Performed By"
                field={data.desexing.performedBy}
                onSave={handleFieldUpdate("desexing.performedBy")}
                onVerify={handleFieldVerify("desexing.performedBy")}
              />
              <div className="sm:col-span-2">
                <EditableField
                  label="Clinic/Hospital"
                  field={data.desexing.clinic}
                  onSave={handleFieldUpdate("desexing.clinic")}
                  onVerify={handleFieldVerify("desexing.clinic")}
                />
              </div>
              {data.desexing.ageAtDesexing && (
                <EditableField
                  label="Age at Desexing"
                  field={data.desexing.ageAtDesexing}
                  onSave={handleFieldUpdate("desexing.ageAtDesexing")}
                  onVerify={handleFieldVerify("desexing.ageAtDesexing")}
                />
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ID Declarations (for Australia) */}
      {data.idDeclarations && data.idDeclarations.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              ID Declarations
              <Badge variant="secondary" className="text-xs">
                {data.idDeclarations.length} of 3 Complete
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.idDeclarations.map((decl, index) => (
                <div key={index} className="p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">
                        Declaration #{decl.declarationNumber}
                      </span>
                      {decl.usdaEndorsedDate && (
                        <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          USDA Endorsed
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {format(new Date(decl.dateCompleted.value), "MMM d, yyyy")}
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">
                        Veterinarian
                      </span>
                      <p className="font-medium text-foreground text-sm">
                        {decl.veterinarian.value}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">
                        Clinic
                      </span>
                      <p className="font-medium text-foreground text-sm">
                        {decl.clinic.value}
                      </p>
                    </div>
                    {decl.usdaOfficer && (
                      <div className="sm:col-span-2">
                        <span className="text-xs text-muted-foreground uppercase tracking-wide">
                          USDA Officer
                        </span>
                        <p className="font-medium text-foreground text-sm">
                          {decl.usdaOfficer.value}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="mt-2 pt-2 border-t flex items-center gap-1 text-xs text-muted-foreground">
                    <FileText className="h-3 w-3" />
                    {decl.veterinarian.source.filename}
                  </div>
                </div>
              ))}
              
              {/* Show missing declarations */}
              {data.idDeclarations.length < 3 && (
                <div className="p-4 border-2 border-dashed border-amber-200 dark:border-amber-800 rounded-lg bg-amber-50 dark:bg-amber-900/10 text-center">
                  <AlertTriangle className="h-5 w-5 text-amber-500 mx-auto mb-2" />
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    {3 - data.idDeclarations.length} more ID declaration{3 - data.idDeclarations.length > 1 ? "s" : ""} required for Australia
                  </p>
                </div>
              )}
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
