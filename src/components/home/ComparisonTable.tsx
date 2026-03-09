import { forwardRef } from "react";
import { Check, X, Minus } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const comparisonData = [
  {
    feature: "Licensed Veterinarian Review",
    dvmLed: "full",
    corporate: "none",
    dvmNote: "Every case reviewed by USDA accredited DVM",
    corpNote: "Non-veterinary staff processing",
  },
  {
    feature: "Medical Record Interpretation",
    dvmLed: "full",
    corporate: "partial",
    dvmNote: "Clinical expertise catches issues early",
    corpNote: "May miss critical details",
  },
  {
    feature: "Direct DVM-to-DVM Communication",
    dvmLed: "full",
    corporate: "none",
    dvmNote: "Speak directly with a colleague",
    corpNote: "Customer service intermediaries",
  },
  {
    feature: "USDA Accreditation",
    dvmLed: "full",
    corporate: "full",
    dvmNote: "Category II Accredited",
    corpNote: "Varies by provider",
  },
  {
    feature: "Complex Case Handling",
    dvmLed: "full",
    corporate: "partial",
    dvmNote: "Clinical judgment for edge cases",
    corpNote: "Rigid protocols may fail",
  },
  {
    feature: "Liability Protection for Referring DVM",
    dvmLed: "full",
    corporate: "partial",
    dvmNote: "DVM-verified documentation",
    corpNote: "Limited accountability",
  },
  {
    feature: "Turnaround Time",
    dvmLed: "full",
    corporate: "full",
    dvmNote: "24-48 hours standard",
    corpNote: "Similar timeframes",
  },
  {
    feature: "Personalized Client Support",
    dvmLed: "full",
    corporate: "partial",
    dvmNote: "Tailored guidance for each case",
    corpNote: "Standardized responses",
  },
];

const StatusIcon = forwardRef<HTMLDivElement, { status: string }>(({ status }, ref) => {
  if (status === "full") {
    return (
      <div className="flex items-center justify-center">
        <div className="rounded-full bg-green-500/20 p-1">
          <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
        </div>
      </div>
    );
  }
  if (status === "partial") {
    return (
      <div className="flex items-center justify-center">
        <div className="rounded-full bg-yellow-500/20 p-1">
          <Minus className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
        </div>
      </div>
    );
  }
  return (
    <div ref={ref} className="flex items-center justify-center">
      <div className="rounded-full bg-red-500/20 p-1">
        <X className="h-4 w-4 text-red-600 dark:text-red-400" />
      </div>
    </div>
  );
});
StatusIcon.displayName = "StatusIcon";

const ComparisonTable = forwardRef<HTMLElement>((_, ref) => {
  return (
    <section ref={ref} className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase bg-primary/10 text-primary rounded-full mb-4">
            Why It Matters
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            DVM-Led vs. Corporate Export Services
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            See the difference when your export certificates are handled by a fellow veterinarian, 
            not a processing center.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[40%] font-semibold">Feature</TableHead>
                  <TableHead className="text-center font-semibold">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-primary">PetCertify</span>
                      <span className="text-xs text-muted-foreground font-normal">DVM-Led</span>
                    </div>
                  </TableHead>
                  <TableHead className="text-center font-semibold">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-muted-foreground">Corporate</span>
                      <span className="text-xs text-muted-foreground font-normal">Services</span>
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparisonData.map((row, index) => (
                  <TableRow key={index} className="group">
                    <TableCell className="font-medium">
                      <div>
                        <span className="text-foreground">{row.feature}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-center gap-1">
                        <StatusIcon status={row.dvmLed} />
                        <span className="text-xs text-muted-foreground text-center hidden md:block">
                          {row.dvmNote}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-center gap-1">
                        <StatusIcon status={row.corporate} />
                        <span className="text-xs text-muted-foreground text-center hidden md:block">
                          {row.corpNote}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="text-center text-sm text-muted-foreground mt-6">
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <span className="rounded-full bg-green-500/20 p-0.5 inline-flex"><Check className="h-3 w-3 text-green-600" /></span>
                Full support
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="rounded-full bg-yellow-500/20 p-0.5 inline-flex"><Minus className="h-3 w-3 text-yellow-600" /></span>
                Limited
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="rounded-full bg-red-500/20 p-0.5 inline-flex"><X className="h-3 w-3 text-red-600" /></span>
                Not available
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
});

ComparisonTable.displayName = "ComparisonTable";
export default ComparisonTable;
