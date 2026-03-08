import jsPDF from "jspdf";
import { format } from "date-fns";
import { TimelineResult, Milestone } from "./timelineCalculator";
import { ComplianceMatchResult, ComplianceItem, ComplianceStatus } from "./complianceMatcher";
import { VaccineCoverageResult, VaccineLapse } from "./vaccineLapseDetector";
import { DashboardSubmission } from "@/utils/submissionHelpers";

interface DashboardReportData {
  submission: DashboardSubmission;
  timeline: TimelineResult | null;
  compliance: ComplianceMatchResult | null;
  vaccineCoverage: VaccineCoverageResult | null;
  overallStatus: "ready" | "attention" | "critical" | "unknown";
}

const COLORS = {
  primary: [59, 130, 246] as [number, number, number],    // Blue
  green: [34, 197, 94] as [number, number, number],       // Green
  yellow: [234, 179, 8] as [number, number, number],      // Yellow
  red: [239, 68, 68] as [number, number, number],         // Red
  gray: [107, 114, 128] as [number, number, number],      // Gray
  darkGray: [55, 65, 81] as [number, number, number],     // Dark gray
  lightGray: [243, 244, 246] as [number, number, number], // Light gray
};

function getStatusColor(status: string): [number, number, number] {
  switch (status) {
    case "green":
    case "compliant":
    case "valid":
    case "complete":
    case "ready":
      return COLORS.green;
    case "yellow":
    case "needs_review":
    case "pending":
    case "expiring_soon":
    case "warning":
    case "attention":
      return COLORS.yellow;
    case "red":
    case "non_compliant":
    case "lapsed":
    case "critical":
      return COLORS.red;
    default:
      return COLORS.gray;
  }
}

function formatStatusText(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}

export function generateDashboardPdf(data: DashboardReportData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let yPos = margin;

  // Helper to add new page if needed
  const checkPageBreak = (requiredSpace: number = 30) => {
    if (yPos + requiredSpace > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      yPos = margin;
      return true;
    }
    return false;
  };

  // Header
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, pageWidth, 40, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("Pet Travel Compliance Report", margin, 25);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Generated: ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}`, margin, 35);
  
  yPos = 55;

  // Pet & Owner Info Section
  doc.setTextColor(...COLORS.darkGray);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Pet Information", margin, yPos);
  yPos += 8;

  doc.setFillColor(...COLORS.lightGray);
  doc.roundedRect(margin, yPos, contentWidth, 45, 3, 3, "F");
  yPos += 8;

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...COLORS.darkGray);
  
  // Left column
  doc.text(`Pet Name: ${data.submission.petName}`, margin + 5, yPos);
  yPos += 6;
  doc.text(`Species: ${data.submission.petSpecies}`, margin + 5, yPos);
  yPos += 6;
  doc.text(`Breed: ${data.submission.petBreed}`, margin + 5, yPos);
  yPos += 6;
  doc.text(`Microchip: ${data.submission.microchipNumber || "N/A"}`, margin + 5, yPos);
  
  // Right column (reset yPos for right side)
  const rightColX = margin + contentWidth / 2;
  let rightYPos = yPos - 18;
  doc.text(`Owner: ${data.submission.ownerName}`, rightColX, rightYPos);
  rightYPos += 6;
  doc.text(`Email: ${data.submission.ownerEmail}`, rightColX, rightYPos);
  rightYPos += 6;
  doc.text(`Destination: ${data.submission.destinationCountry}`, rightColX, rightYPos);
  rightYPos += 6;
  const travelDate = typeof data.submission.travelDate === "string" 
    ? new Date(data.submission.travelDate) 
    : data.submission.travelDate;
  doc.text(`Travel Date: ${format(travelDate, "MMMM d, yyyy")}`, rightColX, rightYPos);

  yPos += 20;

  // Overall Status
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Overall Status:", margin, yPos);
  
  const statusColor = getStatusColor(data.overallStatus);
  doc.setFillColor(...statusColor);
  const statusText = data.overallStatus === "ready" ? "TRAVEL READY" : data.overallStatus.toUpperCase();
  const statusWidth = doc.getTextWidth(statusText) + 16;
  doc.roundedRect(margin + 55, yPos - 5, statusWidth, 8, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text(statusText, margin + 63, yPos);
  
  yPos += 20;

  // Timeline Section
  if (data.timeline) {
    checkPageBreak(60);
    
    doc.setTextColor(...COLORS.darkGray);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Travel Timeline", margin, yPos);
    
    const timelineStatusColor = getStatusColor(data.timeline.overallStatus);
    doc.setFillColor(...timelineStatusColor);
    doc.circle(margin + 60, yPos - 2, 3, "F");
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...timelineStatusColor);
    doc.text(data.timeline.isTimelineFeasible ? "Feasible" : "Not Feasible", margin + 66, yPos);
    
    yPos += 10;

    if (data.timeline.warningMessage) {
      doc.setFillColor(254, 243, 199);
      doc.roundedRect(margin, yPos - 4, contentWidth, 12, 2, 2, "F");
      doc.setTextColor(...COLORS.yellow);
      doc.setFontSize(9);
      doc.text(`⚠ ${data.timeline.warningMessage}`, margin + 5, yPos + 2, { maxWidth: contentWidth - 10 });
      yPos += 16;
    }

    // Milestones
    data.timeline.milestones.forEach((milestone, idx) => {
      checkPageBreak(15);
      
      const milestoneColor = getStatusColor(milestone.status);
      doc.setFillColor(...milestoneColor);
      doc.circle(margin + 5, yPos, 4, "F");
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(7);
      doc.text(`${idx + 1}`, margin + 3.5, yPos + 1.5);
      
      doc.setTextColor(...COLORS.darkGray);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(milestone.name, margin + 15, yPos + 1);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.gray);
      doc.text(`Due: ${format(milestone.requiredDate, "MMM d, yyyy")} (${milestone.daysBeforeTravel} days before)`, margin + 15, yPos + 6);
      
      yPos += 14;
    });
    
    yPos += 5;
  }

  // Compliance Section
  if (data.compliance) {
    checkPageBreak(60);
    
    doc.setTextColor(...COLORS.darkGray);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Compliance Status", margin, yPos);
    
    const complianceStatusColor = getStatusColor(data.compliance.overallStatus);
    doc.setFillColor(...complianceStatusColor);
    doc.circle(margin + 65, yPos - 2, 3, "F");
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...complianceStatusColor);
    doc.text(`${data.compliance.completionPercentage}% Complete`, margin + 71, yPos);
    
    yPos += 10;

    // Progress bar
    doc.setFillColor(...COLORS.lightGray);
    doc.roundedRect(margin, yPos, contentWidth, 6, 2, 2, "F");
    doc.setFillColor(...complianceStatusColor);
    doc.roundedRect(margin, yPos, contentWidth * (data.compliance.completionPercentage / 100), 6, 2, 2, "F");
    yPos += 12;

    // Critical blockers
    if (data.compliance.criticalBlockers.length > 0) {
      doc.setFillColor(254, 226, 226);
      const blockerHeight = 10 + data.compliance.criticalBlockers.length * 6;
      doc.roundedRect(margin, yPos - 4, contentWidth, blockerHeight, 2, 2, "F");
      
      doc.setTextColor(...COLORS.red);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(`Critical Blockers (${data.compliance.criticalBlockers.length})`, margin + 5, yPos + 2);
      yPos += 8;
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      data.compliance.criticalBlockers.forEach((blocker) => {
        doc.text(`• ${blocker.requirement}: ${blocker.details}`, margin + 8, yPos, { maxWidth: contentWidth - 15 });
        yPos += 6;
      });
      yPos += 6;
    }

    // Compliance items
    data.compliance.items.slice(0, 10).forEach((item) => {
      checkPageBreak(12);
      
      const itemColor = getStatusColor(item.status);
      doc.setFillColor(...itemColor);
      doc.circle(margin + 5, yPos, 3, "F");
      
      doc.setTextColor(...COLORS.darkGray);
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text(item.requirement, margin + 12, yPos + 1, { maxWidth: contentWidth - 50 });
      
      doc.setTextColor(...itemColor);
      doc.setFontSize(8);
      doc.text(formatStatusText(item.status), pageWidth - margin - 30, yPos + 1);
      
      yPos += 8;
    });
    
    if (data.compliance.items.length > 10) {
      doc.setTextColor(...COLORS.gray);
      doc.setFontSize(8);
      doc.text(`... and ${data.compliance.items.length - 10} more items`, margin + 12, yPos);
      yPos += 8;
    }
    
    yPos += 5;
  }

  // Vaccine Coverage Section
  if (data.vaccineCoverage) {
    checkPageBreak(50);
    
    doc.setTextColor(...COLORS.darkGray);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Vaccine Coverage", margin, yPos);
    
    const vaccineStatusColor = getStatusColor(data.vaccineCoverage.overallStatus);
    doc.setFillColor(...vaccineStatusColor);
    doc.circle(margin + 60, yPos - 2, 3, "F");
    
    yPos += 10;

    // Status badges
    const rabiesColor = data.vaccineCoverage.rabiesValid ? COLORS.green : COLORS.red;
    doc.setFillColor(...rabiesColor);
    doc.roundedRect(margin, yPos - 4, 60, 12, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text(`Rabies: ${data.vaccineCoverage.rabiesValid ? "Valid" : "Invalid"}`, margin + 5, yPos + 2);

    const coreColor = data.vaccineCoverage.coreVaccinesValid ? COLORS.green : COLORS.yellow;
    doc.setFillColor(...coreColor);
    doc.roundedRect(margin + 65, yPos - 4, 80, 12, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.text(`Core Vaccines: ${data.vaccineCoverage.coreVaccinesValid ? "Valid" : "Issues"}`, margin + 70, yPos + 2);

    yPos += 15;

    // Lapses
    if (data.vaccineCoverage.lapses.length > 0) {
      data.vaccineCoverage.lapses.forEach((lapse) => {
        checkPageBreak(18);
        
        const lapseColor = getStatusColor(lapse.severity);
        doc.setFillColor(...lapseColor);
        doc.circle(margin + 5, yPos, 3, "F");
        
        doc.setTextColor(...COLORS.darkGray);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.text(lapse.vaccineName, margin + 12, yPos + 1);
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.gray);
        doc.text(lapse.message, margin + 12, yPos + 7, { maxWidth: contentWidth - 20 });
        
        doc.setTextColor(...lapseColor);
        doc.text(`Action: ${lapse.actionRequired}`, margin + 12, yPos + 13, { maxWidth: contentWidth - 20 });
        
        yPos += 20;
      });
    } else {
      doc.setFillColor(220, 252, 231);
      doc.roundedRect(margin, yPos - 4, contentWidth, 16, 2, 2, "F");
      doc.setTextColor(...COLORS.green);
      doc.setFontSize(10);
      doc.text("✓ All vaccines are up to date - No issues detected", margin + 5, yPos + 4);
      yPos += 20;
    }
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.gray);
    doc.text(
      `Page ${i} of ${pageCount} | Pet Travel Compliance Report - ${data.submission.petName}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  // Save
  const fileName = `${data.submission.petName.replace(/\s+/g, "_")}_compliance_report_${format(new Date(), "yyyy-MM-dd")}.pdf`;
  doc.save(fileName);
}
