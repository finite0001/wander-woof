import jsPDF from "jspdf";
import { format } from "date-fns";
import { DashboardSubmission } from "@/utils/submissionHelpers";
import { ExtractedMedicalData } from "@/types/extractedData";

interface CertificateField {
  label: string;
  value: string | null;
  status: "confirmed" | "missing" | "optional" | "pending";
}

interface GeneratePDFOptions {
  submission: DashboardSubmission;
  extractedData?: ExtractedMedicalData;
}

// Colors
const COLORS = {
  primary: [39, 95, 255] as [number, number, number], // #275FFF
  text: [15, 23, 42] as [number, number, number], // slate-900
  muted: [100, 116, 139] as [number, number, number], // slate-500
  confirmed: [16, 185, 129] as [number, number, number], // emerald-500
  missing: [245, 158, 11] as [number, number, number], // amber-500
  pending: [148, 163, 184] as [number, number, number], // slate-400
  border: [226, 232, 240] as [number, number, number], // slate-200
  headerBg: [248, 250, 252] as [number, number, number], // slate-50
};

export function generateCertificatePDF({ submission, extractedData }: GeneratePDFOptions): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let yPos = margin;

  // Helper functions
  const setTextColor = (color: [number, number, number]) => {
    doc.setTextColor(color[0], color[1], color[2]);
  };

  const setFillColor = (color: [number, number, number]) => {
    doc.setFillColor(color[0], color[1], color[2]);
  };

  const setDrawColor = (color: [number, number, number]) => {
    doc.setDrawColor(color[0], color[1], color[2]);
  };

  // Build field arrays.
  // NOTE: fields not captured by the intake/extraction pipeline (address, DOB/age,
  // sex, and the endorsing vet's credentials) must NOT be asserted as "confirmed".
  // They are left blank with status "pending" to be completed/endorsed by the
  // signing veterinarian — fabricating them would make this an invalid APHIS 7001.
  const ownerFields: CertificateField[] = [
    { label: "Owner Name", value: submission.ownerName, status: "confirmed" },
    { label: "Email", value: submission.ownerEmail, status: "confirmed" },
    { label: "Phone", value: submission.ownerPhone, status: "confirmed" },
    { label: "Address", value: null, status: "pending" },
  ];

  const petFields: CertificateField[] = [
    { label: "Pet Name", value: submission.petName, status: "confirmed" },
    { label: "Species", value: submission.petSpecies, status: "confirmed" },
    { label: "Breed", value: submission.petBreed, status: "confirmed" },
    { label: "Age", value: null, status: "pending" },
    { label: "Sex", value: null, status: "pending" },
    {
      label: "Microchip Number", 
      value: extractedData?.microchip.number.value || submission.microchipNumber, 
      status: "confirmed"
    },
    { 
      label: "Microchip Implant Date", 
      value: extractedData?.microchip.implantDate.value 
        ? format(new Date(extractedData.microchip.implantDate.value), "MMMM d, yyyy")
        : null,
      status: extractedData?.microchip.implantDate.value ? "confirmed" : "missing"
    },
  ];

  const vaccinationFields: CertificateField[] = [
    { 
      label: "Rabies Vaccination Date", 
      value: extractedData?.rabiesVaccination.date.value 
        ? format(new Date(extractedData.rabiesVaccination.date.value), "MMMM d, yyyy")
        : null,
      status: extractedData?.rabiesVaccination.date.value ? "confirmed" : "missing"
    },
    { 
      label: "Rabies Vaccine Type", 
      value: extractedData?.rabiesVaccination.type === "booster" ? "Booster" : "Primary",
      status: "confirmed"
    },
    { 
      label: "Vaccine Lot Number", 
      value: extractedData?.rabiesVaccination.lotNumber.value || null,
      status: extractedData?.rabiesVaccination.lotNumber.value ? "confirmed" : "missing"
    },
    { 
      label: "Vaccine Manufacturer", 
      value: extractedData?.rabiesVaccination.manufacturer.value || null,
      status: extractedData?.rabiesVaccination.manufacturer.value ? "confirmed" : "missing"
    },
    { 
      label: "Vaccine Expiration Date", 
      value: extractedData?.rabiesVaccination.expirationDate.value 
        ? format(new Date(extractedData.rabiesVaccination.expirationDate.value), "MMMM d, yyyy")
        : null,
      status: extractedData?.rabiesVaccination.expirationDate.value ? "confirmed" : "missing"
    },
  ];

  const requiresRNATT = ["Australia", "Japan", "New Zealand", "Singapore"].includes(submission.destinationCountry);
  const rnattFields: CertificateField[] = requiresRNATT ? [
    { 
      label: "RNATT Test Date", 
      value: extractedData?.rnatt?.date.value 
        ? format(new Date(extractedData.rnatt.date.value), "MMMM d, yyyy")
        : null,
      status: extractedData?.rnatt?.date.value ? "confirmed" : "missing"
    },
    { 
      label: "RNATT Result", 
      value: extractedData?.rnatt?.result.value 
        ? `${extractedData.rnatt.result.value} IU/mL`
        : null,
      status: extractedData?.rnatt?.result.value ? "confirmed" : "missing"
    },
    { 
      label: "Testing Laboratory", 
      value: extractedData?.rnatt?.lab.value || null,
      status: extractedData?.rnatt?.lab.value ? "confirmed" : "missing"
    },
  ] : [];

  const healthFields: CertificateField[] = [
    { label: "Examination Date", value: null, status: "pending" },
    { label: "Clinical Findings", value: null, status: "pending" },
    { label: "Animal Fit for Travel", value: null, status: "pending" },
    { label: "External Parasite Free", value: null, status: "pending" },
  ];

  const endorsementFields: CertificateField[] = [
    { label: "Veterinarian Name", value: null, status: "pending" },
    { label: "License Number", value: null, status: "pending" },
    { label: "USDA Accreditation", value: null, status: "pending" },
    { label: "Signature", value: null, status: "pending" },
    { label: "Date of Issuance", value: null, status: "pending" },
  ];

  // --- HEADER ---
  setFillColor(COLORS.headerBg);
  doc.rect(0, 0, pageWidth, 45, "F");

  // Title
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  setTextColor(COLORS.text);
  doc.text("United States Veterinary Health Certificate", margin, yPos + 10);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  setTextColor(COLORS.muted);
  doc.text("USDA APHIS Form 7001 • International Export Certificate", margin, yPos + 17);

  // Certificate info box
  doc.setFontSize(9);
  setTextColor(COLORS.primary);
  doc.text(`Destination: ${submission.destinationCountry}`, pageWidth - margin - 50, yPos + 10);
  setTextColor(COLORS.muted);
  doc.text(`Certificate #${submission.id.toUpperCase()}`, pageWidth - margin - 50, yPos + 16);
  doc.text(`Travel Date: ${format(submission.travelDate, "MMM d, yyyy")}`, pageWidth - margin - 50, yPos + 22);

  yPos = 50;

  // --- HELPER: Draw Section ---
  const drawSection = (title: string, fields: CertificateField[], columns: number = 2) => {
    // Check if we need a new page
    const estimatedHeight = 15 + Math.ceil(fields.length / columns) * 18;
    if (yPos + estimatedHeight > pageHeight - 20) {
      doc.addPage();
      yPos = margin;
    }

    // Section header
    setFillColor(COLORS.primary);
    doc.rect(margin, yPos, 3, 8, "F");
    
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    setTextColor(COLORS.text);
    doc.text(title, margin + 6, yPos + 6);
    yPos += 12;

    // Fields in grid
    const colWidth = (contentWidth - 5) / columns;
    const rowHeight = 16;
    let col = 0;
    let startY = yPos;

    fields.forEach((field) => {
      const x = margin + col * (colWidth + 5);
      const y = startY;

      // Field box
      setDrawColor(COLORS.border);
      setFillColor([255, 255, 255]);
      doc.roundedRect(x, y, colWidth, rowHeight - 2, 2, 2, "FD");

      // Status indicator line
      const statusColor = field.status === "confirmed" ? COLORS.confirmed 
        : field.status === "missing" ? COLORS.missing 
        : COLORS.pending;
      setFillColor(statusColor);
      doc.rect(x, y, 2, rowHeight - 2, "F");

      // Label
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      setTextColor(COLORS.muted);
      doc.text(field.label, x + 5, y + 4.5);

      // Value
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      if (field.status === "missing") {
        setTextColor(COLORS.missing);
        doc.text("MISSING - REQUIRED", x + 5, y + 10);
      } else if (field.status === "pending") {
        setTextColor(COLORS.pending);
        doc.setFont("helvetica", "italic");
        doc.text("[To be completed]", x + 5, y + 10);
      } else {
        setTextColor(COLORS.text);
        const value = field.value || "—";
        // Truncate if too long
        const maxChars = Math.floor((colWidth - 10) / 2);
        const displayValue = value.length > maxChars ? value.substring(0, maxChars - 3) + "..." : value;
        doc.text(displayValue, x + 5, y + 10);
      }

      col++;
      if (col >= columns) {
        col = 0;
        startY += rowHeight;
      }
    });

    yPos = startY + (col > 0 ? rowHeight : 0) + 8;
  };

  // --- DRAW ALL SECTIONS ---
  drawSection("Section 1: Pet Owner Information", ownerFields, 2);
  drawSection("Section 2: Pet Identification", petFields, 2);
  drawSection("Section 3: Vaccination Records", vaccinationFields, 2);
  
  if (requiresRNATT) {
    drawSection("Section 3b: RNATT (Rabies Titer Test)", rnattFields, 3);
  }
  
  drawSection("Section 4: Health Attestation", healthFields, 2);
  drawSection("Section 5: Official Endorsement", endorsementFields, 2);

  // --- FOOTER ---
  // Check if we have room for footer
  if (yPos + 30 > pageHeight - margin) {
    doc.addPage();
    yPos = margin;
  }

  yPos += 10;
  setDrawColor(COLORS.border);
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 8;

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  setTextColor(COLORS.muted);
  doc.text(
    "This certificate is generated for informational purposes. Official endorsement by USDA APHIS is required for international travel.",
    margin,
    yPos,
    { maxWidth: contentWidth }
  );

  yPos += 10;
  doc.text(
    `Generated on ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")} • PetTravelCert.com`,
    margin,
    yPos
  );

  // Add page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    setTextColor(COLORS.muted);
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - margin - 20,
      pageHeight - 10
    );
  }

  return doc;
}

export function downloadCertificatePDF(options: GeneratePDFOptions): void {
  const doc = generateCertificatePDF(options);
  const filename = `pet-travel-certificate-${options.submission.petName.toLowerCase().replace(/\s+/g, "-")}-${format(new Date(), "yyyy-MM-dd")}.pdf`;
  doc.save(filename);
}

export function getCertificatePDFBlob(options: GeneratePDFOptions): Blob {
  const doc = generateCertificatePDF(options);
  return doc.output("blob");
}
