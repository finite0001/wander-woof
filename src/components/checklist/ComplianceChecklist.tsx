import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  X,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  Shield,
  Syringe,
  FileText,
  TestTube,
  Pill,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { countryRequirements, type CountryRequirement } from "@/data/countryRequirements";

export type RequirementStatus = "complete" | "partial" | "missing" | "pending";

interface ChecklistItem {
  id: string;
  category: string;
  name: string;
  status: RequirementStatus;
  timing: string;
  description: string;
  whatsMissing?: string;
  notes?: string;
}

interface ComplianceChecklistProps {
  destinationCountry: string;
  petData?: {
    species?: string;
    petName?: string;
    microchipNumber?: string;
    microchipDate?: Date;
  };
  // Mock medical records - we'll replace this with real parsing later
  medicalRecords?: {
    hasRabiesVaccine?: boolean;
    rabiesDate?: Date;
    hasMicrochip?: boolean;
    hasRNATT?: boolean;
    rnattDate?: Date;
    hasTapewormTreatment?: boolean;
  };
  compact?: boolean;
}

const categoryIcons: Record<string, React.ReactNode> = {
  Identification: <Shield className="h-5 w-5" />,
  Vaccinations: <Syringe className="h-5 w-5" />,
  Testing: <TestTube className="h-5 w-5" />,
  Documentation: <FileText className="h-5 w-5" />,
  Treatments: <Pill className="h-5 w-5" />,
};

const statusConfig: Record<RequirementStatus, { icon: React.ReactNode; color: string; bgColor: string; label: string }> = {
  complete: {
    icon: <Check className="h-4 w-4" />,
    color: "text-emerald-600",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    label: "Complete",
  },
  partial: {
    icon: <AlertTriangle className="h-4 w-4" />,
    color: "text-amber-600",
    bgColor: "bg-amber-100 dark:bg-amber-900/30",
    label: "Needs Verification",
  },
  missing: {
    icon: <X className="h-4 w-4" />,
    color: "text-red-600",
    bgColor: "bg-red-100 dark:bg-red-900/30",
    label: "Missing",
  },
  pending: {
    icon: <Clock className="h-4 w-4" />,
    color: "text-muted-foreground",
    bgColor: "bg-muted",
    label: "Pending Review",
  },
};

function buildChecklistItems(
  countryData: CountryRequirement,
  petData?: ComplianceChecklistProps["petData"],
  medicalRecords?: ComplianceChecklistProps["medicalRecords"]
): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  const reqs = countryData.requirements;

  // For now, everything is pending since we haven't implemented medical record parsing
  const defaultStatus: RequirementStatus = "pending";

  // 1. Identification - Microchip
  if (reqs.microchip.required) {
    items.push({
      id: "microchip",
      category: "Identification",
      name: "ISO Microchip",
      status: defaultStatus,
      timing: reqs.microchip.timing,
      description: `${reqs.microchip.standard} microchip required`,
      whatsMissing: "Microchip verification needed",
      notes: reqs.microchip.notes,
    });
  }

  // 2. Vaccinations - Rabies
  if (reqs.rabies.required) {
    items.push({
      id: "rabies",
      category: "Vaccinations",
      name: "Rabies Vaccination",
      status: defaultStatus,
      timing: reqs.rabies.timing,
      description: `Must be administered at least ${reqs.rabies.waitPeriod} days before travel. Pet must be at least ${reqs.rabies.minimumAge} weeks old.`,
      whatsMissing: "Rabies vaccination record needed",
      notes: reqs.rabies.notes,
    });
  }

  // Additional vaccinations
  if (reqs.additionalVaccinations && reqs.additionalVaccinations.length > 0) {
    reqs.additionalVaccinations.forEach((vaccine, index) => {
      items.push({
        id: `vaccine-${index}`,
        category: "Vaccinations",
        name: vaccine,
        status: defaultStatus,
        timing: "Check specific requirements",
        description: `${vaccine} vaccination required for entry`,
        whatsMissing: `${vaccine} vaccination record needed`,
      });
    });
  }

  // 3. Testing - RNATT (if required)
  if (reqs.rnatt?.required) {
    items.push({
      id: "rnatt",
      category: "Testing",
      name: "RNATT (Rabies Titer Test)",
      status: defaultStatus,
      timing: reqs.rnatt.timing,
      description: `Blood test to verify rabies antibody levels. Minimum titer: ${reqs.rnatt.minimumTiter}. Wait period: ${reqs.rnatt.waitPeriod} days after satisfactory result.`,
      whatsMissing: "RNATT test results needed",
      notes: reqs.rnatt.notes,
    });
  }

  // Additional tests
  if (reqs.additionalTests && reqs.additionalTests.length > 0) {
    reqs.additionalTests.forEach((test, index) => {
      items.push({
        id: `test-${index}`,
        category: "Testing",
        name: test,
        status: defaultStatus,
        timing: "Check specific requirements",
        description: `${test} required for entry`,
        whatsMissing: `${test} results needed`,
      });
    });
  }

  // 4. Documentation
  if (reqs.healthCertificate.required) {
    items.push({
      id: "health-cert",
      category: "Documentation",
      name: "Health Certificate",
      status: defaultStatus,
      timing: reqs.healthCertificate.timing,
      description: reqs.healthCertificate.form
        ? `${reqs.healthCertificate.form} - Valid for ${reqs.healthCertificate.validityDays} days`
        : `Valid for ${reqs.healthCertificate.validityDays} days from issue`,
      whatsMissing: "Health certificate needs to be issued",
      notes: reqs.healthCertificate.notes,
    });
  }

  if (reqs.usdaEndorsement.required) {
    items.push({
      id: "usda",
      category: "Documentation",
      name: "USDA Endorsement",
      status: defaultStatus,
      timing: reqs.usdaEndorsement.timing,
      description: `Processing time: ${reqs.usdaEndorsement.processingDays}`,
      whatsMissing: "USDA endorsement pending",
      notes: reqs.usdaEndorsement.notes,
    });
  }

  // 5. Treatments - Tapeworm (if required)
  if (reqs.tapeworm?.required) {
    items.push({
      id: "tapeworm",
      category: "Treatments",
      name: "Tapeworm Treatment",
      status: defaultStatus,
      timing: reqs.tapeworm.timing,
      description: `Treatment with ${reqs.tapeworm.medication} required`,
      whatsMissing: "Tapeworm treatment record needed",
      notes: reqs.tapeworm.notes,
    });
  }

  // Quarantine info (if required)
  if (reqs.quarantine?.required) {
    items.push({
      id: "quarantine",
      category: "Documentation",
      name: "Quarantine Arrangement",
      status: defaultStatus,
      timing: "Book in advance",
      description: `${reqs.quarantine.duration} day quarantine required. ${reqs.quarantine.conditions || ""}`,
      whatsMissing: "Quarantine facility booking needed",
    });
  }

  return items;
}

function RequirementCard({
  item,
  isExpanded,
  onToggle,
}: {
  item: ChecklistItem;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const status = statusConfig[item.status];

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-lg border ${status.bgColor} transition-colors`}
      >
        <CollapsibleTrigger asChild>
          <button className="w-full p-4 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${status.bgColor} ${status.color}`}>
                {status.icon}
              </div>
              <div>
                <h4 className="font-medium text-foreground">{item.name}</h4>
                <p className="text-sm text-muted-foreground">{item.timing}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={`${status.color} border-current`}
              >
                {status.label}
              </Badge>
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-3">
            <div className="pl-11 space-y-2">
              <div>
                <p className="text-sm font-medium text-foreground">What's Required</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>

              {item.status !== "complete" && item.whatsMissing && (
                <div>
                  <p className="text-sm font-medium text-foreground">What's Missing</p>
                  <p className="text-sm text-red-600 dark:text-red-400">{item.whatsMissing}</p>
                </div>
              )}

              {item.notes && (
                <div className="p-2 bg-muted/50 rounded-md">
                  <p className="text-xs text-muted-foreground">{item.notes}</p>
                </div>
              )}
            </div>
          </div>
        </CollapsibleContent>
      </motion.div>
    </Collapsible>
  );
}

function CategorySection({
  category,
  items,
  expandedItems,
  toggleItem,
}: {
  category: string;
  items: ChecklistItem[];
  expandedItems: Set<string>;
  toggleItem: (id: string) => void;
}) {
  const completedCount = items.filter((i) => i.status === "complete").length;
  const icon = categoryIcons[category] || <FileText className="h-5 w-5" />;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="p-1.5 rounded-md bg-primary/10 text-primary">
          {icon}
        </div>
        <h3 className="font-semibold text-foreground">{category}</h3>
        <span className="text-sm text-muted-foreground">
          ({completedCount}/{items.length})
        </span>
      </div>

      <div className="space-y-2 pl-1">
        {items.map((item) => (
          <RequirementCard
            key={item.id}
            item={item}
            isExpanded={expandedItems.has(item.id)}
            onToggle={() => toggleItem(item.id)}
          />
        ))}
      </div>
    </div>
  );
}

export function ComplianceChecklist({
  destinationCountry,
  petData,
  medicalRecords,
  compact = false,
}: ComplianceChecklistProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const countryData = countryRequirements[destinationCountry];

  const checklistItems = useMemo(() => {
    if (!countryData) return [];
    return buildChecklistItems(countryData, petData, medicalRecords);
  }, [countryData, petData, medicalRecords]);

  const toggleItem = (id: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Group items by category
  const groupedItems = useMemo(() => {
    const groups: Record<string, ChecklistItem[]> = {};
    checklistItems.forEach((item) => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    });
    return groups;
  }, [checklistItems]);

  // Calculate summary
  const summary = useMemo(() => {
    const total = checklistItems.length;
    const complete = checklistItems.filter((i) => i.status === "complete").length;
    const partial = checklistItems.filter((i) => i.status === "partial").length;
    const missing = checklistItems.filter((i) => i.status === "missing").length;
    const pending = checklistItems.filter((i) => i.status === "pending").length;

    const percentage = total > 0 ? Math.round((complete / total) * 100) : 0;

    // Find blockers (complex/time-sensitive requirements that are not complete)
    const blockers: string[] = [];
    const rnattItem = checklistItems.find((i) => i.id === "rnatt");
    if (rnattItem && rnattItem.status !== "complete") {
      blockers.push("RNATT test required 180 days before travel");
    }
    const quarantineItem = checklistItems.find((i) => i.id === "quarantine");
    if (quarantineItem && quarantineItem.status !== "complete") {
      blockers.push("Quarantine facility booking required");
    }

    return { total, complete, partial, missing, pending, percentage, blockers };
  }, [checklistItems]);

  if (!countryData) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
          <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-muted-foreground">
            Select a destination country to view requirements
          </p>
        </CardContent>
      </Card>
    );
  }

  const categoryOrder = ["Identification", "Vaccinations", "Testing", "Documentation", "Treatments"];

  return (
    <div className="space-y-6">
      {/* Summary Section */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Compliance Summary</CardTitle>
            <Badge
              variant={countryData.complexity === "simple" ? "default" : countryData.complexity === "moderate" ? "secondary" : "destructive"}
            >
              {countryData.complexity} process
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Overall Completion</span>
              <span className="font-medium text-foreground">{summary.percentage}%</span>
            </div>
            <Progress value={summary.percentage} className="h-2" />
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-2">
            <div className="text-center p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
              <div className="text-lg font-bold text-emerald-600">{summary.complete}</div>
              <div className="text-xs text-emerald-600/70">Complete</div>
            </div>
            <div className="text-center p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <div className="text-lg font-bold text-amber-600">{summary.partial}</div>
              <div className="text-xs text-amber-600/70">Partial</div>
            </div>
            <div className="text-center p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
              <div className="text-lg font-bold text-red-600">{summary.missing}</div>
              <div className="text-xs text-red-600/70">Missing</div>
            </div>
            <div className="text-center p-2 rounded-lg bg-muted">
              <div className="text-lg font-bold text-muted-foreground">{summary.pending}</div>
              <div className="text-xs text-muted-foreground">Pending</div>
            </div>
          </div>

          {/* Blockers */}
          {summary.blockers.length > 0 && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium text-red-700 dark:text-red-400">
                  Critical Blockers
                </span>
              </div>
              <ul className="space-y-1">
                {summary.blockers.map((blocker, index) => (
                  <li key={index} className="text-sm text-red-600 dark:text-red-400 flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-red-500 flex-shrink-0" />
                    {blocker}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Timeline estimate */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Estimated Timeline</span>
            </div>
            <span className="text-sm font-medium text-foreground">
              {countryData.estimatedTimelineDays} days minimum
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Requirements by Category */}
      {!compact && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              <span>Requirements for {countryData.country}</span>
              <span className="text-sm font-normal text-muted-foreground">
                {summary.complete}/{summary.total} complete
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <AnimatePresence>
              {categoryOrder.map((category) => {
                const items = groupedItems[category];
                if (!items || items.length === 0) return null;

                return (
                  <CategorySection
                    key={category}
                    category={category}
                    items={items}
                    expandedItems={expandedItems}
                    toggleItem={toggleItem}
                  />
                );
              })}
            </AnimatePresence>
          </CardContent>
        </Card>
      )}

      {/* Useful Links */}
      {!compact && countryData.usefulLinks.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Official Resources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {countryData.usefulLinks.map((link, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  asChild
                >
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3 w-3" />
                    {link.label}
                  </a>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Special Notes */}
      {!compact && countryData.specialNotes && countryData.specialNotes.length > 0 && (
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg text-blue-700 dark:text-blue-400">
              Important Notes for {countryData.country}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {countryData.specialNotes.map((note, index) => (
                <li
                  key={index}
                  className="text-sm text-blue-700 dark:text-blue-300 flex items-start gap-2"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                  {note}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
