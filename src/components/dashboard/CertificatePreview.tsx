import { useState } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  FileText,
  Download,
  Mail,
  Printer,
  Check,
  AlertCircle,
  Info,
  PenLine,
  Shield,
  Stamp,
  User,
  PawPrint,
  Syringe,
  Stethoscope,
  Award,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MockSubmission } from "@/data/mockSubmissions";
import { mockExtractedData, ExtractedMedicalData } from "@/data/mockExtractedData";
import { toast } from "sonner";
import { downloadCertificatePDF, generateCertificatePDF } from "@/utils/pdfCertificateGenerator";

interface CertificatePreviewProps {
  submission: MockSubmission;
}

type FieldStatus = "confirmed" | "missing" | "optional" | "pending";

interface CertificateField {
  label: string;
  value: string | null;
  status: FieldStatus;
  source?: string;
}

const statusConfig: Record<FieldStatus, { icon: React.ReactNode; color: string; bgColor: string; borderColor: string }> = {
  confirmed: {
    icon: <Check className="h-3.5 w-3.5" />,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
    borderColor: "border-emerald-200 dark:border-emerald-800",
  },
  missing: {
    icon: <AlertCircle className="h-3.5 w-3.5" />,
    color: "text-amber-600",
    bgColor: "bg-amber-50 dark:bg-amber-900/20",
    borderColor: "border-amber-300 dark:border-amber-700",
  },
  optional: {
    icon: <Info className="h-3.5 w-3.5" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
    borderColor: "border-blue-200 dark:border-blue-800",
  },
  pending: {
    icon: <PenLine className="h-3.5 w-3.5" />,
    color: "text-muted-foreground",
    bgColor: "bg-muted/50",
    borderColor: "border-border",
  },
};

function CertificateFieldDisplay({ field }: { field: CertificateField }) {
  const status = statusConfig[field.status];

  return (
    <div className={cn(
      "flex items-start justify-between p-3 rounded-lg border-2 transition-colors",
      status.bgColor,
      status.borderColor
    )}>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-muted-foreground">{field.label}</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className={cn("p-0.5 rounded", status.color)}>
                {status.icon}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {field.status === "confirmed" && "Data confirmed and verified"}
              {field.status === "missing" && "Required data missing"}
              {field.status === "optional" && "Optional field"}
              {field.status === "pending" && "To be filled by veterinarian"}
            </TooltipContent>
          </Tooltip>
        </div>
        <p className={cn(
          "text-foreground font-medium",
          field.status === "missing" && "text-amber-600 italic",
          field.status === "pending" && "text-muted-foreground italic"
        )}>
          {field.value || (field.status === "missing" ? "MISSING - REQUIRED" : field.status === "pending" ? "[To be completed]" : "—")}
        </p>
        {field.source && (
          <p className="text-xs text-muted-foreground mt-1">Source: {field.source}</p>
        )}
      </div>
    </div>
  );
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="p-2 rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-foreground">{title}</h3>
    </div>
  );
}

export function CertificatePreview({ submission }: CertificatePreviewProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const extractedData = mockExtractedData[submission.id] as ExtractedMedicalData | undefined;

  // Calculate pet age
  const calculateAge = () => {
    // Mock age calculation - in real app would use dateOfBirth
    return "3 years, 2 months";
  };

  // Build certificate fields
  const ownerFields: CertificateField[] = [
    { label: "Owner Name", value: submission.ownerName, status: "confirmed", source: "Intake Form" },
    { label: "Email", value: submission.ownerEmail, status: "confirmed", source: "Intake Form" },
    { label: "Phone", value: submission.ownerPhone, status: "confirmed", source: "Intake Form" },
    { label: "Address", value: "123 Main Street, Anytown, USA 12345", status: "confirmed", source: "Intake Form" },
  ];

  const petFields: CertificateField[] = [
    { label: "Pet Name", value: submission.petName, status: "confirmed", source: "Intake Form" },
    { label: "Species", value: submission.petSpecies, status: "confirmed", source: "Intake Form" },
    { label: "Breed", value: submission.petBreed, status: "confirmed", source: "Intake Form" },
    { label: "Age", value: calculateAge(), status: "confirmed", source: "Calculated from DOB" },
    { label: "Sex", value: "Male, Neutered", status: "confirmed", source: "Intake Form" },
    { 
      label: "Microchip Number", 
      value: extractedData?.microchip.number.value || submission.microchipNumber, 
      status: extractedData?.microchip.number.verified ? "confirmed" : "confirmed",
      source: extractedData?.microchip.number.source.filename || "Intake Form"
    },
    { 
      label: "Microchip Implant Date", 
      value: extractedData?.microchip.implantDate.value 
        ? format(new Date(extractedData.microchip.implantDate.value), "MMMM d, yyyy")
        : null,
      status: extractedData?.microchip.implantDate.value ? "confirmed" : "missing",
      source: extractedData?.microchip.implantDate.source.filename
    },
  ];

  const vaccinationFields: CertificateField[] = [
    { 
      label: "Rabies Vaccination Date", 
      value: extractedData?.rabiesVaccination.date.value 
        ? format(new Date(extractedData.rabiesVaccination.date.value), "MMMM d, yyyy")
        : null,
      status: extractedData?.rabiesVaccination.date.verified ? "confirmed" : 
              extractedData?.rabiesVaccination.date.value ? "confirmed" : "missing",
      source: extractedData?.rabiesVaccination.date.source.filename
    },
    { 
      label: "Rabies Vaccine Type", 
      value: extractedData?.rabiesVaccination.type === "booster" ? "Booster" : "Primary",
      status: "confirmed",
      source: extractedData?.rabiesVaccination.date.source.filename
    },
    { 
      label: "Vaccine Lot Number", 
      value: extractedData?.rabiesVaccination.lotNumber.value || null,
      status: extractedData?.rabiesVaccination.lotNumber.value ? "confirmed" : "missing",
      source: extractedData?.rabiesVaccination.lotNumber.source.filename
    },
    { 
      label: "Vaccine Manufacturer", 
      value: extractedData?.rabiesVaccination.manufacturer.value || null,
      status: extractedData?.rabiesVaccination.manufacturer.value ? "confirmed" : "missing",
      source: extractedData?.rabiesVaccination.manufacturer.source.filename
    },
    { 
      label: "Vaccine Expiration Date", 
      value: extractedData?.rabiesVaccination.expirationDate.value 
        ? format(new Date(extractedData.rabiesVaccination.expirationDate.value), "MMMM d, yyyy")
        : null,
      status: extractedData?.rabiesVaccination.expirationDate.value ? "confirmed" : "missing",
      source: extractedData?.rabiesVaccination.expirationDate.source.filename
    },
  ];

  // Check for RNATT if required
  const requiresRNATT = ["Australia", "Japan", "New Zealand", "Singapore"].includes(submission.destinationCountry);
  const rnattFields: CertificateField[] = requiresRNATT ? [
    { 
      label: "RNATT Test Date", 
      value: extractedData?.rnatt?.date.value 
        ? format(new Date(extractedData.rnatt.date.value), "MMMM d, yyyy")
        : null,
      status: extractedData?.rnatt?.date.value ? "confirmed" : "missing",
      source: extractedData?.rnatt?.date.source.filename
    },
    { 
      label: "RNATT Result", 
      value: extractedData?.rnatt?.result.value 
        ? `${extractedData.rnatt.result.value} IU/mL`
        : null,
      status: extractedData?.rnatt?.result.value ? "confirmed" : "missing",
      source: extractedData?.rnatt?.result.source.filename
    },
    { 
      label: "Testing Laboratory", 
      value: extractedData?.rnatt?.lab.value || null,
      status: extractedData?.rnatt?.lab.value ? "confirmed" : "missing",
      source: extractedData?.rnatt?.lab.source.filename
    },
  ] : [];

  const healthFields: CertificateField[] = [
    { label: "Examination Date", value: null, status: "pending" },
    { label: "Clinical Findings", value: null, status: "pending" },
    { label: "Animal Fit for Travel", value: null, status: "pending" },
    { label: "External Parasite Free", value: null, status: "pending" },
  ];

  const endorsementFields: CertificateField[] = [
    { label: "Veterinarian Name", value: "Dr. Susan Edler, DVM", status: "confirmed" },
    { label: "License Number", value: "DVM-12345-CA", status: "confirmed" },
    { label: "USDA Accreditation", value: "USDA-ACC-67890", status: "confirmed" },
    { label: "Signature", value: null, status: "pending" },
    { label: "Date of Issuance", value: format(new Date(), "MMMM d, yyyy"), status: "confirmed" },
  ];

  // Calculate completion stats
  const allFields = [...ownerFields, ...petFields, ...vaccinationFields, ...rnattFields, ...healthFields, ...endorsementFields];
  const confirmedCount = allFields.filter(f => f.status === "confirmed").length;
  const missingCount = allFields.filter(f => f.status === "missing").length;
  const pendingCount = allFields.filter(f => f.status === "pending").length;
  const completionPercent = Math.round((confirmedCount / allFields.length) * 100);

  const handleDownloadPDF = async () => {
    setIsGenerating(true);
    try {
      // Small delay to show loading state
      await new Promise(resolve => setTimeout(resolve, 500));
      
      downloadCertificatePDF({ submission, extractedData });
      
      toast.success("PDF Generated!", { 
        description: `Certificate for ${submission.petName} has been downloaded.` 
      });
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error("Failed to generate PDF", { 
        description: "Please try again or contact support." 
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreviewPDF = async () => {
    setIsPreviewing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const doc = generateCertificatePDF({ submission, extractedData });
      const pdfBlob = doc.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, "_blank");
      
      // Clean up URL after a delay
      setTimeout(() => URL.revokeObjectURL(pdfUrl), 10000);
    } catch (error) {
      console.error("PDF preview failed:", error);
      toast.error("Failed to preview PDF");
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleSendToCustomer = () => {
    toast.success("Email sent!", { description: `Certificate sent to ${submission.ownerEmail}` });
  };

  const handlePrint = () => {
    window.print();
    toast.success("Opening print dialog...");
  };

  return (
    <div className="space-y-6">
      {/* Header with stats and actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            USDA Export Certificate Preview
          </h2>
          <p className="text-muted-foreground mt-1">
            Destination: {submission.destinationCountry} • Travel Date: {format(submission.travelDate, "MMM d, yyyy")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-2">
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button variant="outline" size="sm" onClick={handleSendToCustomer} className="gap-2">
            <Mail className="h-4 w-4" />
            Send to Customer
          </Button>
          <Button variant="outline" size="sm" onClick={handlePreviewPDF} disabled={isPreviewing} className="gap-2">
            {isPreviewing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            Preview PDF
          </Button>
          <Button size="sm" onClick={handleDownloadPDF} disabled={isGenerating} className="gap-2">
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PDF
          </Button>
        </div>
      </div>

      {/* Completion Stats */}
      <Card className="bg-muted/30">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600">{confirmedCount}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <Check className="h-3 w-3" /> Confirmed
                </div>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-center">
                <div className="text-2xl font-bold text-amber-600">{missingCount}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> Missing
                </div>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-center">
                <div className="text-2xl font-bold text-muted-foreground">{pendingCount}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <PenLine className="h-3 w-3" /> Pending
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary">{completionPercent}%</div>
              <div className="text-xs text-muted-foreground">Data Complete</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span className="text-muted-foreground">Legend:</span>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-200 dark:border-emerald-800 flex items-center justify-center">
            <Check className="h-2.5 w-2.5 text-emerald-600" />
          </div>
          <span className="text-muted-foreground">Confirmed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-300 dark:border-amber-700 flex items-center justify-center">
            <AlertCircle className="h-2.5 w-2.5 text-amber-600" />
          </div>
          <span className="text-muted-foreground">Missing</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 flex items-center justify-center">
            <Info className="h-2.5 w-2.5 text-blue-600" />
          </div>
          <span className="text-muted-foreground">Optional</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-muted/50 border-2 border-border flex items-center justify-center">
            <PenLine className="h-2.5 w-2.5 text-muted-foreground" />
          </div>
          <span className="text-muted-foreground">To be filled</span>
        </div>
      </div>

      {/* Certificate Document */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-card border-2 border-primary/20 rounded-xl shadow-lg overflow-hidden print:shadow-none print:border-black"
      >
        {/* Certificate Header */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 p-6 border-b-2 border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  United States Veterinary Health Certificate
                </h1>
                <p className="text-muted-foreground">
                  USDA APHIS Form 7001 • International Export Certificate
                </p>
              </div>
            </div>
            <div className="text-right">
              <Badge variant="outline" className="text-primary border-primary">
                {submission.destinationCountry}
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">
                Certificate #{submission.id.toUpperCase()}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Section 1: Pet Owner Information */}
          <section>
            <SectionHeader icon={<User className="h-5 w-5" />} title="Section 1: Pet Owner Information" />
            <div className="grid sm:grid-cols-2 gap-3">
              {ownerFields.map((field, index) => (
                <CertificateFieldDisplay key={index} field={field} />
              ))}
            </div>
          </section>

          <Separator className="my-6" />

          {/* Section 2: Pet Identification */}
          <section>
            <SectionHeader icon={<PawPrint className="h-5 w-5" />} title="Section 2: Pet Identification" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {petFields.map((field, index) => (
                <CertificateFieldDisplay key={index} field={field} />
              ))}
            </div>
          </section>

          <Separator className="my-6" />

          {/* Section 3: Vaccinations */}
          <section>
            <SectionHeader icon={<Syringe className="h-5 w-5" />} title="Section 3: Vaccination Records" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {vaccinationFields.map((field, index) => (
                <CertificateFieldDisplay key={index} field={field} />
              ))}
            </div>

            {/* RNATT Section if required */}
            {requiresRNATT && (
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Badge variant="destructive" className="text-xs">Required</Badge>
                  RNATT (Rabies Titer Test)
                </h4>
                <div className="grid sm:grid-cols-3 gap-3">
                  {rnattFields.map((field, index) => (
                    <CertificateFieldDisplay key={index} field={field} />
                  ))}
                </div>
              </div>
            )}
          </section>

          <Separator className="my-6" />

          {/* Section 4: Health Attestation */}
          <section>
            <SectionHeader icon={<Stethoscope className="h-5 w-5" />} title="Section 4: Health Attestation" />
            <div className="grid sm:grid-cols-2 gap-3">
              {healthFields.map((field, index) => (
                <CertificateFieldDisplay key={index} field={field} />
              ))}
            </div>
            <div className="mt-4 p-4 rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20">
              <p className="text-sm text-muted-foreground italic">
                I hereby certify that I have examined the animal(s) described above and found them to be 
                free from clinical signs of infectious or contagious disease and fit for travel. 
                This certificate is valid for 10 days from the date of examination.
              </p>
            </div>
          </section>

          <Separator className="my-6" />

          {/* Section 5: Official Endorsement */}
          <section>
            <SectionHeader icon={<Award className="h-5 w-5" />} title="Section 5: Official Endorsement" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {endorsementFields.slice(0, 3).map((field, index) => (
                <CertificateFieldDisplay key={index} field={field} />
              ))}
            </div>

            <div className="mt-6 grid sm:grid-cols-2 gap-6">
              {/* Signature Area */}
              <div className="p-6 rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/10">
                <div className="flex items-center gap-2 mb-3">
                  <PenLine className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">Veterinarian Signature</span>
                </div>
                <div className="h-20 flex items-center justify-center">
                  <p className="text-muted-foreground italic text-sm">[Signature will be applied upon completion]</p>
                </div>
                <Separator className="my-3" />
                <p className="text-xs text-muted-foreground text-center">Dr. Susan Edler, DVM</p>
              </div>

              {/* USDA Stamp Area */}
              <div className="p-6 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5">
                <div className="flex items-center gap-2 mb-3">
                  <Stamp className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">USDA Endorsement</span>
                </div>
                <div className="h-20 flex items-center justify-center">
                  <div className="text-center">
                    <Shield className="h-10 w-10 text-primary/40 mx-auto mb-1" />
                    <p className="text-primary/60 text-xs">[USDA APHIS Official Stamp]</p>
                  </div>
                </div>
                <Separator className="my-3" />
                <p className="text-xs text-muted-foreground text-center">
                  Date: {format(new Date(), "MMMM d, yyyy")}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Certificate Footer */}
        <div className="bg-muted/30 px-6 py-4 border-t">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>USDA APHIS Veterinary Services • Form 7001</span>
            <span>Generated by Wanderwoof Pet Travel Services</span>
            <span>Page 1 of 1</span>
          </div>
        </div>
      </motion.div>

      {/* Missing Items Alert */}
      {missingCount > 0 && (
        <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <AlertCircle className="h-5 w-5" />
              Missing Information ({missingCount} items)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-700 dark:text-amber-400 mb-3">
              The following fields are required but missing from the uploaded documents:
            </p>
            <ul className="space-y-1">
              {allFields.filter(f => f.status === "missing").map((field, index) => (
                <li key={index} className="text-sm text-amber-600 dark:text-amber-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {field.label}
                </li>
              ))}
            </ul>
            <Button variant="outline" size="sm" className="mt-4 border-amber-300 text-amber-700 hover:bg-amber-100" onClick={handleSendToCustomer}>
              <Mail className="h-4 w-4 mr-2" />
              Request Missing Information from Customer
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
