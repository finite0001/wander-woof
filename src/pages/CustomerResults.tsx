import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { format, addDays } from "date-fns";
import { motion } from "framer-motion";
import {
  Download,
  Printer,
  Mail,
  Check,
  AlertTriangle,
  X,
  Calendar,
  Clock,
  ExternalLink,
  Phone,
  FileText,
  ClipboardCheck,
  BookOpen,
  HelpCircle,
  Share2,
  PawPrint,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useSubmissions, Submission } from "@/context/SubmissionContext";
import { mockSubmissions, MockSubmission, getDaysUntilTravel, getUrgencyLevel } from "@/data/mockSubmissions";
import { mockExtractedData, ExtractedMedicalData } from "@/data/mockExtractedData";
import { countryRequirements } from "@/data/countryRequirements";
import { calculateTimeline, TimelineResult } from "@/utils/timelineCalculator";
import { toast } from "sonner";

// Convert context submission to MockSubmission format
function contextToMockSubmission(sub: Submission): MockSubmission {
  return {
    id: sub.id,
    petName: sub.petName,
    petSpecies: sub.petSpecies,
    petBreed: sub.petBreed,
    ownerName: sub.ownerName,
    ownerEmail: sub.ownerEmail,
    ownerPhone: sub.ownerPhone,
    destinationCountry: sub.destinationCountry,
    travelDate: sub.travelDate,
    submissionDate: sub.createdAt,
    status: sub.status,
    microchipNumber: sub.microchipNumber,
    notes: sub.notes,
    uploadedFiles: sub.uploadedFiles.map(f => ({
      id: f.id,
      name: f.name,
      type: f.type,
      uploadedAt: f.uploadedAt,
    })),
  };
}

// Get submission from context or mock data
function useGetSubmission(id: string): MockSubmission | undefined {
  const { getSubmission } = useSubmissions();
  
  return useMemo(() => {
    // First check context submissions
    const contextSub = getSubmission(id);
    if (contextSub) {
      return contextToMockSubmission(contextSub);
    }
    // Fall back to mock submissions
    return mockSubmissions.find(s => s.id === id);
  }, [id, getSubmission]);
}

interface ActionItem {
  id: string;
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  dueDate?: Date;
  completed: boolean;
}

interface ComplianceItem {
  name: string;
  status: "complete" | "pending" | "missing";
  details?: string;
}

function StatusIcon({ status }: { status: "complete" | "pending" | "missing" }) {
  if (status === "complete") {
    return <Check className="h-5 w-5 text-emerald-600" />;
  }
  if (status === "pending") {
    return <AlertTriangle className="h-5 w-5 text-amber-600" />;
  }
  return <X className="h-5 w-5 text-red-600" />;
}

function StatusBadge({ status }: { status: "complete" | "pending" | "missing" }) {
  const config = {
    complete: { label: "Complete", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
    pending: { label: "Pending", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
    missing: { label: "Missing", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  };
  return (
    <Badge variant="outline" className={config[status].className}>
      {config[status].label}
    </Badge>
  );
}

function TimelineMilestone({ 
  milestone, 
  index, 
  isLast 
}: { 
  milestone: { name: string; requiredDate: Date; status: string; description: string }; 
  index: number;
  isLast: boolean;
}) {
  const isPast = milestone.requiredDate < new Date();
  const isUpcoming = !isPast && getDaysUntilTravel(milestone.requiredDate) <= 14;

  return (
    <div className="flex gap-4">
      {/* Timeline connector */}
      <div className="flex flex-col items-center">
        <div className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold",
          milestone.status === "complete" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30",
          milestone.status === "pending" && "bg-amber-100 text-amber-700 dark:bg-amber-900/30",
          milestone.status === "warning" && "bg-amber-100 text-amber-700 dark:bg-amber-900/30",
          milestone.status === "critical" && "bg-red-100 text-red-700 dark:bg-red-900/30"
        )}>
          {index + 1}
        </div>
        {!isLast && (
          <div className={cn(
            "w-0.5 flex-1 min-h-[40px]",
            milestone.status === "complete" ? "bg-emerald-300" : "bg-border"
          )} />
        )}
      </div>

      {/* Content */}
      <div className={cn("flex-1 pb-6", isLast && "pb-0")}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h4 className="font-semibold text-foreground">{milestone.name}</h4>
            <p className="text-sm text-muted-foreground mt-1">{milestone.description}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className={cn(
              "font-medium",
              isUpcoming && "text-amber-600",
              isPast && milestone.status !== "complete" && "text-red-600"
            )}>
              {format(milestone.requiredDate, "MMM d, yyyy")}
            </p>
            {isUpcoming && (
              <p className="text-xs text-amber-600">
                {getDaysUntilTravel(milestone.requiredDate)} days away
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const CustomerResults = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const submissionId = searchParams.get("id") || "sub-001"; // Default for demo
  
  const submissionData = useGetSubmission(submissionId);
  const [extractedData, setExtractedData] = useState<ExtractedMedicalData | null>(null);
  const [timeline, setTimeline] = useState<TimelineResult | null>(null);

  useEffect(() => {
    if (submissionData) {
      setExtractedData(mockExtractedData[submissionId] || null);
      const tl = calculateTimeline(submissionData.destinationCountry, submissionData.travelDate, submissionData.petSpecies);
      setTimeline(tl);
    }
  }, [submissionId, submissionData]);

  const submission = submissionData;

  if (!submission) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Results Not Found</h1>
            <p className="text-muted-foreground mb-6">
              We couldn&apos;t find results for this submission.
            </p>
            <Button onClick={() => navigate("/")}>Return Home</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const countryData = countryRequirements[submission.destinationCountry];
  const urgency = getUrgencyLevel(submission.travelDate);
  const daysUntil = getDaysUntilTravel(submission.travelDate);

  // Build compliance items
  const complianceItems: ComplianceItem[] = [
    {
      name: "ISO Microchip",
      status: extractedData?.microchip.number.verified ? "complete" : "pending",
      details: extractedData?.microchip.number.value,
    },
    {
      name: "Rabies Vaccination",
      status: extractedData?.rabiesVaccination.date.verified ? "complete" : 
              extractedData?.rabiesVaccination.date.value ? "pending" : "missing",
      details: extractedData?.rabiesVaccination.date.value 
        ? `Administered ${format(new Date(extractedData.rabiesVaccination.date.value), "MMM d, yyyy")}`
        : undefined,
    },
    {
      name: "Health Certificate",
      status: "pending",
      details: "Will be issued within 10 days of travel",
    },
    {
      name: "USDA Endorsement",
      status: "pending",
      details: "Required after health certificate",
    },
  ];

  // Add RNATT if required
  const requiresRNATT = ["Australia", "Japan", "New Zealand", "Singapore"].includes(submission.destinationCountry);
  if (requiresRNATT) {
    complianceItems.splice(2, 0, {
      name: "RNATT Titer Test",
      status: extractedData?.rnatt?.result.verified ? "complete" : 
              extractedData?.rnatt ? "pending" : "missing",
      details: extractedData?.rnatt?.result.value 
        ? `Result: ${extractedData.rnatt.result.value} IU/mL (${extractedData.rnatt.status === "pass" ? "Pass" : "Fail"})`
        : "Required 180 days before travel",
    });
  }

  // Build action items
  const actionItems: ActionItem[] = [];
  
  if (!extractedData?.rnatt && requiresRNATT) {
    actionItems.push({
      id: "rnatt",
      priority: "high",
      title: "Schedule RNATT blood draw",
      description: `This test is required for ${submission.destinationCountry}. Results take 2-3 weeks, and you must wait 180 days after a satisfactory result.`,
      dueDate: addDays(new Date(), 14),
      completed: false,
    });
  }

  if (extractedData?.rabiesVaccination.signatureStatus === "faded") {
    actionItems.push({
      id: "rabies-sig",
      priority: "high",
      title: "Obtain updated rabies certificate",
      description: "The signature on your current certificate is faded. Request a new certificate with a clear, legible signature from your veterinarian.",
      dueDate: addDays(new Date(), 21),
      completed: false,
    });
  }

  actionItems.push({
    id: "return-visit",
    priority: "medium",
    title: "Schedule final certificate appointment",
    description: "Return to Wanderwoof within 10 days of your travel date for final health certificate issuance.",
    dueDate: addDays(submission.travelDate, -10),
    completed: false,
  });

  actionItems.push({
    id: "usda",
    priority: "medium",
    title: "USDA Endorsement",
    description: "After your health certificate is issued, we will submit it to USDA APHIS for endorsement. Allow 3-5 business days for processing.",
    dueDate: addDays(submission.travelDate, -5),
    completed: false,
  });

  // Stats
  const completeCount = complianceItems.filter(i => i.status === "complete").length;
  const pendingCount = complianceItems.filter(i => i.status === "pending").length;
  const missingCount = complianceItems.filter(i => i.status === "missing").length;
  const completionPercent = Math.round((completeCount / complianceItems.length) * 100);

  const handlePrint = () => {
    window.print();
    toast.success("Opening print dialog...");
  };

  const handleDownload = () => {
    toast.success("Generating PDF...", { description: "Your document will download shortly" });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Pet Travel Results for ${submission.petName}`,
          text: `Travel preparation results for ${submission.petName} going to ${submission.destinationCountry}`,
          url: window.location.href,
        });
      } catch (e) {
        toast.info("Share cancelled");
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background print:bg-white">
      <Header />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <Badge variant="outline" className="mb-2">
                  Travel Preparation Results
                </Badge>
                <h1 className="text-3xl font-bold text-foreground">
                  {submission.petName}&apos;s Travel Package
                </h1>
                <p className="text-muted-foreground mt-1">
                  {submission.petSpecies} • {submission.petBreed} • Traveling to {submission.destinationCountry}
                </p>
              </div>
              <div className="flex items-center gap-2 print:hidden">
                <Button variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print
                </Button>
                <Button size="sm" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
              </div>
            </div>

            {/* Travel Date Alert */}
            <Card className={cn(
              "border-2",
              urgency === "critical" && "border-red-300 bg-red-50 dark:bg-red-900/20",
              urgency === "urgent" && "border-amber-300 bg-amber-50 dark:bg-amber-900/20",
              urgency === "normal" && "border-primary/30 bg-primary/5"
            )}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calendar className={cn(
                      "h-6 w-6",
                      urgency === "critical" && "text-red-600",
                      urgency === "urgent" && "text-amber-600",
                      urgency === "normal" && "text-primary"
                    )} />
                    <div>
                      <p className="font-semibold text-foreground">
                        Travel Date: {format(submission.travelDate, "EEEE, MMMM d, yyyy")}
                      </p>
                      <p className={cn(
                        "text-sm",
                        urgency === "critical" && "text-red-600 font-medium",
                        urgency === "urgent" && "text-amber-600 font-medium",
                        urgency === "normal" && "text-muted-foreground"
                      )}>
                        {daysUntil} days remaining
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Destination</p>
                    <p className="font-semibold text-foreground">{submission.destinationCountry}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Compliance Status Summary */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5 text-primary" />
                  <CardTitle>Compliance Status Summary</CardTitle>
                </div>
                <CardDescription>
                  Overview of your travel requirements for {submission.destinationCountry}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Overall Progress</span>
                    <span className="font-semibold text-foreground">{completionPercent}% Complete</span>
                  </div>
                  <Progress value={completionPercent} className="h-3" />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                    <Check className="h-6 w-6 text-emerald-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-emerald-600">{completeCount}</div>
                    <div className="text-sm text-emerald-600/80">Complete</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                    <AlertTriangle className="h-6 w-6 text-amber-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
                    <div className="text-sm text-amber-600/80">Pending</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-red-50 dark:bg-red-900/20">
                    <X className="h-6 w-6 text-red-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-red-600">{missingCount}</div>
                    <div className="text-sm text-red-600/80">Missing</div>
                  </div>
                </div>

                {/* Compliance Items */}
                <div className="space-y-3">
                  {complianceItems.map((item, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-lg border",
                        item.status === "complete" && "bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800",
                        item.status === "pending" && "bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800",
                        item.status === "missing" && "bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-800"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <StatusIcon status={item.status} />
                        <div>
                          <p className="font-medium text-foreground">{item.name}</p>
                          {item.details && (
                            <p className="text-sm text-muted-foreground">{item.details}</p>
                          )}
                        </div>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.section>

          {/* Timeline Checklist */}
          {timeline && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    <CardTitle>Your Travel Timeline</CardTitle>
                  </div>
                  <CardDescription>
                    Key milestones and deadlines for your trip
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-0">
                    {timeline.milestones.map((milestone, index) => (
                      <TimelineMilestone
                        key={index}
                        milestone={milestone}
                        index={index}
                        isLast={index === timeline.milestones.length - 1}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.section>
          )}

          {/* Next Steps / Action Items */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <Card className="border-primary/30">
              <CardHeader className="bg-primary/5">
                <div className="flex items-center gap-2">
                  <ArrowRight className="h-5 w-5 text-primary" />
                  <CardTitle>Next Steps</CardTitle>
                </div>
                <CardDescription>
                  What you need to do to complete your travel preparation
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {actionItems.map((item, index) => (
                    <div
                      key={item.id}
                      className={cn(
                        "flex gap-4 p-4 rounded-lg border-2",
                        item.priority === "high" && "border-red-200 bg-red-50/50 dark:bg-red-900/10",
                        item.priority === "medium" && "border-amber-200 bg-amber-50/50 dark:bg-amber-900/10",
                        item.priority === "low" && "border-border bg-muted/30"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-bold",
                        item.priority === "high" && "bg-red-100 text-red-700 dark:bg-red-900/50",
                        item.priority === "medium" && "bg-amber-100 text-amber-700 dark:bg-amber-900/50",
                        item.priority === "low" && "bg-muted text-muted-foreground"
                      )}>
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-foreground">{item.title}</h4>
                          {item.priority === "high" && (
                            <Badge variant="destructive" className="text-xs">Urgent</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {item.description}
                        </p>
                        {item.dueDate && (
                          <p className="text-sm font-medium mt-2 flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            Due by: {format(item.dueDate, "MMMM d, yyyy")}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.section>

          {/* Pre-filled Certificate Download */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-8"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <CardTitle>Your Documents</CardTitle>
                </div>
                <CardDescription>
                  Pre-filled certificates and forms ready for completion
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border-2 border-dashed hover:border-primary/50 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">Health Certificate Draft</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Pre-filled with your pet&apos;s information. Missing fields highlighted.
                        </p>
                        <Button variant="outline" size="sm" className="mt-3" onClick={handleDownload}>
                          <Download className="h-4 w-4 mr-2" />
                          Download PDF
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg border-2 border-dashed hover:border-primary/50 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <ClipboardCheck className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">Requirements Checklist</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Complete checklist for {submission.destinationCountry} travel requirements.
                        </p>
                        <Button variant="outline" size="sm" className="mt-3" onClick={handleDownload}>
                          <Download className="h-4 w-4 mr-2" />
                          Download PDF
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.section>

          {/* Helpful Resources */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-8"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <CardTitle>Helpful Resources</CardTitle>
                </div>
                <CardDescription>
                  Official links and additional information
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Official Links */}
                {countryData && (
                  <div className="mb-6">
                    <h4 className="font-semibold text-foreground mb-3">Official Resources for {submission.destinationCountry}</h4>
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
                            <ExternalLink className="h-3.5 w-3.5" />
                            {link.label}
                          </a>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <Separator className="my-6" />

                {/* FAQ */}
                <div>
                  <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <HelpCircle className="h-4 w-4" />
                    Frequently Asked Questions
                  </h4>
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="faq-1">
                      <AccordionTrigger>What if I need to change my travel date?</AccordionTrigger>
                      <AccordionContent>
                        If your travel date changes, please contact us immediately. Some requirements 
                        (like health certificates) are time-sensitive and may need to be reissued. 
                        Changes to travel dates may affect your timeline significantly.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="faq-2">
                      <AccordionTrigger>How long is my health certificate valid?</AccordionTrigger>
                      <AccordionContent>
                        Health certificates are typically valid for 10 days from the date of the 
                        veterinary examination. After USDA endorsement, validity periods may vary 
                        by destination country. For {submission.destinationCountry}, please check 
                        the official resources above.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="faq-3">
                      <AccordionTrigger>What happens at the airport?</AccordionTrigger>
                      <AccordionContent>
                        Arrive at least 3-4 hours before your flight. Have all original documents 
                        ready (health certificate, USDA endorsement, vaccination records). Airline 
                        staff and customs officials will review your paperwork before boarding.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="faq-4">
                      <AccordionTrigger>Can I travel with my pet in-cabin?</AccordionTrigger>
                      <AccordionContent>
                        This depends on your airline, pet size, and destination country regulations. 
                        Contact your airline directly to confirm their pet travel policies and make 
                        reservations, as space is often limited.
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              </CardContent>
            </Card>
          </motion.section>

          {/* Contact Information */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="py-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                      <PawPrint className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-foreground">Questions?</h3>
                      <p className="text-muted-foreground">
                        Dr. Susan Edler and the Wanderwoof team are here to help
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <Button variant="outline" className="gap-2" asChild>
                      <a href="tel:+15551234567">
                        <Phone className="h-4 w-4" />
                        (555) 123-4567
                      </a>
                    </Button>
                    <Button className="gap-2" asChild>
                      <a href="mailto:susan@wanderwoof.com">
                        <Mail className="h-4 w-4" />
                        Email Us
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CustomerResults;
