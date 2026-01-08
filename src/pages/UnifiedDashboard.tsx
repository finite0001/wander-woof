import { useMemo, useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  ShieldCheck,
  Syringe,
  Calendar,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  PawPrint,
  Plane,
  XCircle,
} from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useSubmissions, Submission } from "@/context/SubmissionContext";
import { calculateTimeline, TimelineResult, Milestone } from "@/utils/timelineCalculator";
import { matchComplianceRequirements, ComplianceMatchResult, ComplianceItem, ComplianceStatus } from "@/utils/complianceMatcher";
import { detectVaccineLapses, VaccineCoverageResult, VaccineLapse } from "@/utils/vaccineLapseDetector";
import { generateDashboardPdf } from "@/utils/dashboardPdfGenerator";
import { mockSubmissions, MockSubmission } from "@/data/mockSubmissions";
import { mockExtractedData } from "@/data/mockExtractedData";
import { toast } from "sonner";

// Convert context submission to mock format
function toMockSubmission(sub: Submission): MockSubmission {
  return {
    id: sub.id,
    petName: sub.petName,
    petSpecies: sub.petSpecies as "Dog" | "Cat" | "Ferret",
    petBreed: sub.petBreed,
    ownerName: sub.ownerName,
    ownerEmail: sub.ownerEmail,
    ownerPhone: sub.ownerPhone || "",
    destinationCountry: sub.destinationCountry,
    travelDate: sub.travelDate,
    submissionDate: sub.createdAt,
    status: sub.status,
    processingStatus: sub.processingStatus,
    microchipNumber: sub.microchipNumber,
    uploadedFiles: sub.uploadedFiles,
    notes: sub.notes,
    extractedData: sub.extractedData || undefined,
  };
}

interface DashboardData {
  submission: MockSubmission;
  timeline: TimelineResult | null;
  compliance: ComplianceMatchResult | null;
  vaccineCoverage: VaccineCoverageResult | null;
}

export default function UnifiedDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { submissions: contextSubmissions } = useSubmissions();
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get("id"));
  const [expandedSections, setExpandedSections] = useState({
    timeline: true,
    compliance: true,
    vaccines: true,
  });

  // Combine context and mock submissions
  const allSubmissions = useMemo(() => {
    const contextMapped = contextSubmissions.map(toMockSubmission);
    const contextIds = new Set(contextMapped.map((s) => s.id));
    const filteredMocks = mockSubmissions.filter((m) => !contextIds.has(m.id));
    return [...contextMapped, ...filteredMocks];
  }, [contextSubmissions]);

  // Set initial selection
  useEffect(() => {
    if (!selectedId && allSubmissions.length > 0) {
      setSelectedId(allSubmissions[0].id);
    }
  }, [selectedId, allSubmissions]);

  // Update URL when selection changes
  useEffect(() => {
    if (selectedId) {
      setSearchParams({ id: selectedId });
    }
  }, [selectedId, setSearchParams]);

  // Calculate dashboard data for selected submission
  const dashboardData = useMemo<DashboardData | null>(() => {
    const submission = allSubmissions.find((s) => s.id === selectedId);
    if (!submission) return null;

    const travelDate = typeof submission.travelDate === "string" 
      ? parseISO(submission.travelDate) 
      : submission.travelDate;

    const extractedData = submission.extractedData || mockExtractedData[submission.id] || null;

    // Calculate timeline
    const timeline = calculateTimeline(
      submission.destinationCountry,
      travelDate,
      submission.petSpecies as "Dog" | "Cat" | "Ferret"
    );

    // Calculate compliance
    const compliance = matchComplianceRequirements(
      extractedData,
      submission.destinationCountry,
      travelDate
    );

    // Detect vaccine lapses
    const vaccineCoverage = detectVaccineLapses(extractedData, travelDate);

    return { submission, timeline, compliance, vaccineCoverage };
  }, [selectedId, allSubmissions]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Export PDF handler
  const handleExportPdf = () => {
    if (!dashboardData) return;
    
    try {
      generateDashboardPdf({
        submission: dashboardData.submission,
        timeline: dashboardData.timeline,
        compliance: dashboardData.compliance,
        vaccineCoverage: dashboardData.vaccineCoverage,
        overallStatus: overallStatus as "ready" | "attention" | "critical" | "unknown",
      });
      toast.success("PDF report downloaded successfully");
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      toast.error("Failed to generate PDF report");
    }
  };

  // Helper to determine status color
  const getComplianceStatusColor = (status: ComplianceStatus): "green" | "yellow" | "red" => {
    if (status === "compliant") return "green";
    if (status === "needs_review" || status === "pending") return "yellow";
    return "red";
  };

  // Overall status calculation
  const overallStatus = useMemo(() => {
    if (!dashboardData) return "unknown";
    
    const { timeline, compliance, vaccineCoverage } = dashboardData;
    
    const timelineOk = timeline?.overallStatus === "green";
    const complianceOk = compliance?.overallStatus === "compliant";
    const vaccinesOk = vaccineCoverage?.overallStatus === "valid";

    if (timelineOk && complianceOk && vaccinesOk) return "ready";
    if (timeline?.overallStatus === "red" || compliance?.overallStatus === "non_compliant" || vaccineCoverage?.overallStatus === "lapsed") {
      return "critical";
    }
    return "attention";
  }, [dashboardData]);

  return (
    <AdminLayout
      title="Unified Dashboard"
      description="Automated compliance, timeline, and vaccine status at a glance"
    >
      <div className="flex h-full">
        {/* Submission List */}
        <aside className="w-80 border-r bg-muted/30 flex-shrink-0">
          <div className="p-4 border-b">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Submissions
            </h2>
          </div>
          <ScrollArea className="h-[calc(100vh-16rem)]">
            <div className="p-2 space-y-1">
              {allSubmissions.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setSelectedId(sub.id)}
                  className={cn(
                    "w-full text-left p-3 rounded-lg transition-colors",
                    selectedId === sub.id
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-muted"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <PawPrint className="h-4 w-4 text-primary" />
                    <span className="font-medium truncate">{sub.petName}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    <Plane className="h-3 w-3" />
                    <span>{sub.destinationCountry}</span>
                    <span>•</span>
                    <span>{format(typeof sub.travelDate === "string" ? parseISO(sub.travelDate) : sub.travelDate, "MMM d")}</span>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* Main Dashboard */}
        <main className="flex-1 overflow-auto">
          {dashboardData ? (
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold flex items-center gap-3">
                    <PawPrint className="h-6 w-6 text-primary" />
                    {dashboardData.submission.petName}
                    <Badge variant="outline" className="text-sm font-normal">
                      {dashboardData.submission.petSpecies}
                    </Badge>
                  </h1>
                  <p className="text-muted-foreground mt-1">
                    {dashboardData.submission.ownerName} • Traveling to {dashboardData.submission.destinationCountry}
                  </p>
                </div>
                
                {/* Overall Status Badge */}
                <div className={cn(
                  "px-4 py-2 rounded-full flex items-center gap-2 font-medium",
                  overallStatus === "ready" && "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
                  overallStatus === "attention" && "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
                  overallStatus === "critical" && "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
                  overallStatus === "unknown" && "bg-muted text-muted-foreground"
                )}>
                  {overallStatus === "ready" && <CheckCircle2 className="h-5 w-5" />}
                  {overallStatus === "attention" && <AlertTriangle className="h-5 w-5" />}
                  {overallStatus === "critical" && <XCircle className="h-5 w-5" />}
                  {overallStatus === "unknown" && <Clock className="h-5 w-5" />}
                  <span className="capitalize">{overallStatus === "ready" ? "Travel Ready" : overallStatus}</span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-4 gap-4">
                <QuickStatCard
                  title="Timeline"
                  status={dashboardData.timeline?.overallStatus || "unknown"}
                  label={dashboardData.timeline?.isTimelineFeasible ? "Feasible" : "Not Feasible"}
                  icon={<Calendar className="h-5 w-5" />}
                />
                <QuickStatCard
                  title="Compliance"
                  status={dashboardData.compliance ? getComplianceStatusColor(dashboardData.compliance.overallStatus) : "unknown"}
                  label={`${dashboardData.compliance?.completionPercentage || 0}% Complete`}
                  icon={<ShieldCheck className="h-5 w-5" />}
                />
                <QuickStatCard
                  title="Vaccines"
                  status={
                    dashboardData.vaccineCoverage?.overallStatus === "valid" ? "green" :
                    dashboardData.vaccineCoverage?.overallStatus === "expiring_soon" ? "yellow" : "red"
                  }
                  label={dashboardData.vaccineCoverage?.rabiesValid ? "Rabies Valid" : "Issues Found"}
                  icon={<Syringe className="h-5 w-5" />}
                />
                <QuickStatCard
                  title="Documents"
                  status={dashboardData.submission.processingStatus === "complete" ? "green" : "yellow"}
                  label={`${dashboardData.submission.uploadedFiles.length} Files`}
                  icon={<FileText className="h-5 w-5" />}
                />
              </div>

              {/* Timeline Section */}
              <CollapsibleSection
                title="Travel Timeline"
                icon={<Calendar className="h-5 w-5" />}
                expanded={expandedSections.timeline}
                onToggle={() => toggleSection("timeline")}
                status={dashboardData.timeline?.overallStatus}
              >
                {dashboardData.timeline && (
                  <TimelineSection timeline={dashboardData.timeline} />
                )}
              </CollapsibleSection>

              {/* Compliance Section */}
              <CollapsibleSection
                title="Compliance Status"
                icon={<ShieldCheck className="h-5 w-5" />}
                expanded={expandedSections.compliance}
                onToggle={() => toggleSection("compliance")}
                status={dashboardData.compliance ? getComplianceStatusColor(dashboardData.compliance.overallStatus) : undefined}
              >
                {dashboardData.compliance && (
                  <ComplianceSection compliance={dashboardData.compliance} />
                )}
              </CollapsibleSection>

              {/* Vaccine Coverage Section */}
              <CollapsibleSection
                title="Vaccine Coverage"
                icon={<Syringe className="h-5 w-5" />}
                expanded={expandedSections.vaccines}
                onToggle={() => toggleSection("vaccines")}
                status={
                  dashboardData.vaccineCoverage?.overallStatus === "valid" ? "green" :
                  dashboardData.vaccineCoverage?.overallStatus === "expiring_soon" ? "yellow" : "red"
                }
              >
                {dashboardData.vaccineCoverage && (
                  <VaccineCoverageSection coverage={dashboardData.vaccineCoverage} />
                )}
              </CollapsibleSection>

              {/* Action buttons */}
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={handleExportPdf}>
                  <Download className="mr-2 h-4 w-4" />
                  Export PDF Report
                </Button>
                <Button asChild variant="outline">
                  <Link to={`/review?id=${dashboardData.submission.id}`}>
                    View Full Submission Details
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Select a submission to view the unified dashboard
            </div>
          )}
        </main>
      </div>
    </AdminLayout>
  );
}

// Quick stat card component
function QuickStatCard({
  title,
  status,
  label,
  icon,
}: {
  title: string;
  status: "green" | "yellow" | "red" | "unknown" | string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className={cn(
      "border-l-4",
      status === "green" && "border-l-green-500",
      status === "yellow" && "border-l-yellow-500",
      status === "red" && "border-l-red-500",
      !["green", "yellow", "red"].includes(status) && "border-l-muted"
    )}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="font-semibold mt-1">{label}</p>
          </div>
          <div className={cn(
            "p-2 rounded-full",
            status === "green" && "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
            status === "yellow" && "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400",
            status === "red" && "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
            !["green", "yellow", "red"].includes(status) && "bg-muted text-muted-foreground"
          )}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Collapsible section wrapper
function CollapsibleSection({
  title,
  icon,
  expanded,
  onToggle,
  status,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  expanded: boolean;
  onToggle: () => void;
  status?: "green" | "yellow" | "red" | string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2 rounded-lg",
            status === "green" && "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
            status === "yellow" && "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400",
            status === "red" && "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
            !status && "bg-muted text-muted-foreground"
          )}>
            {icon}
          </div>
          <h3 className="font-semibold">{title}</h3>
        </div>
        {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Separator />
            <CardContent className="p-4">{children}</CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

// Timeline section content
function TimelineSection({ timeline }: { timeline: TimelineResult }) {
  return (
    <div className="space-y-4">
      {timeline.warningMessage && (
        <div className={cn(
          "p-3 rounded-lg flex items-start gap-3",
          timeline.overallStatus === "red" && "bg-red-50 dark:bg-red-900/20",
          timeline.overallStatus === "yellow" && "bg-yellow-50 dark:bg-yellow-900/20"
        )}>
          <AlertTriangle className={cn(
            "h-5 w-5 mt-0.5",
            timeline.overallStatus === "red" && "text-red-600",
            timeline.overallStatus === "yellow" && "text-yellow-600"
          )} />
          <p className="text-sm">{timeline.warningMessage}</p>
        </div>
      )}

      <div className="grid gap-2">
        {timeline.milestones.map((milestone, idx) => (
          <div
            key={milestone.id}
            className={cn(
              "flex items-center gap-4 p-3 rounded-lg border",
              milestone.status === "complete" && "bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-800",
              milestone.status === "pending" && "bg-muted/50",
              milestone.status === "warning" && "bg-yellow-50 border-yellow-200 dark:bg-yellow-900/10 dark:border-yellow-800",
              milestone.status === "critical" && "bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-800"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
              milestone.status === "complete" && "bg-green-500 text-white",
              milestone.status === "pending" && "bg-muted text-muted-foreground",
              milestone.status === "warning" && "bg-yellow-500 text-white",
              milestone.status === "critical" && "bg-red-500 text-white"
            )}>
              {idx + 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium">{milestone.name}</p>
              <p className="text-sm text-muted-foreground truncate">{milestone.description}</p>
            </div>
            <div className="text-right text-sm">
              <p className="font-medium">{format(milestone.requiredDate, "MMM d, yyyy")}</p>
              <p className="text-muted-foreground">{milestone.daysBeforeTravel} days before</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Helper to get status icon for compliance
function getComplianceStatusIcon(status: ComplianceStatus) {
  switch (status) {
    case "compliant":
      return <CheckCircle2 className="h-5 w-5 text-green-600" />;
    case "non_compliant":
      return <XCircle className="h-5 w-5 text-red-600" />;
    case "needs_review":
      return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
    case "pending":
    case "not_applicable":
    default:
      return <Clock className="h-5 w-5 text-muted-foreground" />;
  }
}

// Helper to get badge variant for compliance
function getComplianceBadgeVariant(status: ComplianceStatus): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "compliant":
      return "default";
    case "non_compliant":
      return "destructive";
    case "needs_review":
    case "pending":
      return "secondary";
    default:
      return "outline";
  }
}

// Helper to get row bg for compliance
function getComplianceRowClass(status: ComplianceStatus): string {
  switch (status) {
    case "compliant":
      return "bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-800";
    case "non_compliant":
      return "bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-800";
    case "needs_review":
      return "bg-yellow-50 border-yellow-200 dark:bg-yellow-900/10 dark:border-yellow-800";
    default:
      return "bg-muted/50";
  }
}

// Compliance section content
function ComplianceSection({ compliance }: { compliance: ComplianceMatchResult }) {
  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Compliance Progress</span>
          <span className="font-medium">{compliance.completionPercentage}%</span>
        </div>
        <Progress value={compliance.completionPercentage} className="h-2" />
      </div>

      {/* Critical blockers */}
      {compliance.criticalBlockers.length > 0 && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg space-y-2">
          <h4 className="font-medium text-red-800 dark:text-red-300 flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            Critical Blockers ({compliance.criticalBlockers.length})
          </h4>
          {compliance.criticalBlockers.map((item) => (
            <div key={item.id} className="text-sm text-red-700 dark:text-red-400 pl-6">
              • {item.requirement}: {item.details}
            </div>
          ))}
        </div>
      )}

      {/* Compliance items */}
      <div className="grid gap-2">
        {compliance.items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border",
              getComplianceRowClass(item.status)
            )}
          >
            {getComplianceStatusIcon(item.status)}
            
            <div className="flex-1 min-w-0">
              <p className="font-medium">{item.requirement}</p>
              {item.details && <p className="text-sm text-muted-foreground">{item.details}</p>}
            </div>
            
            <Badge variant={getComplianceBadgeVariant(item.status)}>
              {item.status.replace("_", " ")}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

// Vaccine coverage section content
function VaccineCoverageSection({ coverage }: { coverage: VaccineCoverageResult }) {
  return (
    <div className="space-y-4">
      {/* Status summary */}
      <div className="flex items-center gap-4">
        <div className={cn(
          "p-3 rounded-lg flex items-center gap-2",
          coverage.rabiesValid 
            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
            : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
        )}>
          <Syringe className="h-5 w-5" />
          <span className="font-medium">
            Rabies: {coverage.rabiesValid ? "Valid" : "Invalid"}
          </span>
        </div>
        
        <div className={cn(
          "p-3 rounded-lg flex items-center gap-2",
          coverage.coreVaccinesValid 
            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
        )}>
          <ShieldCheck className="h-5 w-5" />
          <span className="font-medium">
            Core Vaccines: {coverage.coreVaccinesValid ? "Valid" : "Issues Found"}
          </span>
        </div>
      </div>

      {/* Lapses list */}
      {coverage.lapses.length > 0 ? (
        <div className="grid gap-2">
          {coverage.lapses.map((lapse) => (
            <div
              key={lapse.id}
              className={cn(
                "flex items-start gap-3 p-3 rounded-lg border",
                lapse.severity === "critical" && "bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-800",
                lapse.severity === "warning" && "bg-yellow-50 border-yellow-200 dark:bg-yellow-900/10 dark:border-yellow-800",
                lapse.severity === "info" && "bg-blue-50 border-blue-200 dark:bg-blue-900/10 dark:border-blue-800"
              )}
            >
              {lapse.severity === "critical" && <XCircle className="h-5 w-5 text-red-600 mt-0.5" />}
              {lapse.severity === "warning" && <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />}
              {lapse.severity === "info" && <Clock className="h-5 w-5 text-blue-600 mt-0.5" />}
              
              <div className="flex-1 min-w-0">
                <p className="font-medium">{lapse.vaccineName}</p>
                <p className="text-sm text-muted-foreground">{lapse.message}</p>
                <p className="text-sm font-medium mt-1">{lapse.actionRequired}</p>
              </div>
              
              <Badge variant={
                lapse.severity === "critical" ? "destructive" :
                lapse.severity === "warning" ? "secondary" : "outline"
              }>
                {lapse.severity}
              </Badge>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-6 text-center bg-green-50 dark:bg-green-900/10 rounded-lg">
          <CheckCircle2 className="h-10 w-10 text-green-600 mx-auto mb-2" />
          <p className="font-medium text-green-800 dark:text-green-400">All vaccines are up to date</p>
          <p className="text-sm text-green-600 dark:text-green-500">No vaccine lapses or issues detected</p>
        </div>
      )}
    </div>
  );
}
