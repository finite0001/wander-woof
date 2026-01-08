import { differenceInDays, addDays, addYears, parseISO, isAfter, isBefore } from "date-fns";
import { ExtractedMedicalData } from "@/data/mockExtractedData";

export interface VaccineLapse {
  id: string;
  vaccineName: string;
  severity: "critical" | "warning" | "info";
  message: string;
  expirationDate?: Date;
  daysUntilExpiry?: number;
  actionRequired: string;
}

export interface VaccineCoverageResult {
  lapses: VaccineLapse[];
  overallStatus: "valid" | "expiring_soon" | "lapsed" | "unknown";
  rabiesValid: boolean;
  rabiesExpiryDate?: Date;
  coreVaccinesValid: boolean;
}

/**
 * Detect lapses in vaccine coverage by analyzing extracted medical data
 */
export function detectVaccineLapses(
  extractedData: ExtractedMedicalData | null | undefined,
  travelDate: Date
): VaccineCoverageResult {
  const lapses: VaccineLapse[] = [];
  let rabiesValid = false;
  let rabiesExpiryDate: Date | undefined;
  let coreVaccinesValid = true;

  if (!extractedData) {
    return {
      lapses: [{
        id: "no-data",
        vaccineName: "All Vaccines",
        severity: "warning",
        message: "No medical records have been processed yet",
        actionRequired: "Upload and process medical records to verify vaccine coverage",
      }],
      overallStatus: "unknown",
      rabiesValid: false,
      coreVaccinesValid: false,
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check rabies vaccination
  if (extractedData.rabiesVaccination) {
    const rabies = extractedData.rabiesVaccination;
    
    if (rabies.date?.value) {
      const rabiesDate = typeof rabies.date.value === "string" 
        ? parseISO(rabies.date.value) 
        : rabies.date.value;
      
      // Check expiration date
      if (rabies.expirationDate?.value) {
        rabiesExpiryDate = typeof rabies.expirationDate.value === "string"
          ? parseISO(rabies.expirationDate.value)
          : rabies.expirationDate.value;
        
        const daysUntilExpiry = differenceInDays(rabiesExpiryDate, today);
        
        if (isBefore(rabiesExpiryDate, today)) {
          // Rabies has expired
          lapses.push({
            id: "rabies-expired",
            vaccineName: "Rabies Vaccination",
            severity: "critical",
            message: `Rabies vaccination expired on ${rabiesExpiryDate.toLocaleDateString()}`,
            expirationDate: rabiesExpiryDate,
            daysUntilExpiry,
            actionRequired: "Immediate rabies booster required before travel",
          });
          rabiesValid = false;
        } else if (isBefore(rabiesExpiryDate, travelDate)) {
          // Rabies expires before travel
          lapses.push({
            id: "rabies-expires-before-travel",
            vaccineName: "Rabies Vaccination",
            severity: "critical",
            message: `Rabies vaccination will expire before travel date`,
            expirationDate: rabiesExpiryDate,
            daysUntilExpiry,
            actionRequired: "Schedule rabies booster before departure",
          });
          rabiesValid = false;
        } else if (daysUntilExpiry <= 30) {
          // Rabies expiring soon
          lapses.push({
            id: "rabies-expiring-soon",
            vaccineName: "Rabies Vaccination",
            severity: "warning",
            message: `Rabies vaccination expires in ${daysUntilExpiry} days`,
            expirationDate: rabiesExpiryDate,
            daysUntilExpiry,
            actionRequired: "Consider scheduling booster before travel",
          });
          rabiesValid = true; // Still valid but warning
        } else {
          rabiesValid = true;
        }
      } else {
        // No expiration date - estimate based on vaccine type
        const isBooster = rabies.type === "booster";
        const estimatedValidityYears = isBooster ? 3 : 1;
        rabiesExpiryDate = addYears(rabiesDate, estimatedValidityYears);
        
        const daysUntilExpiry = differenceInDays(rabiesExpiryDate, today);
        
        if (isBefore(rabiesExpiryDate, today)) {
          lapses.push({
            id: "rabies-likely-expired",
            vaccineName: "Rabies Vaccination",
            severity: "critical",
            message: `Rabies vaccination likely expired (estimated from ${isBooster ? "booster" : "primary"} vaccine date)`,
            expirationDate: rabiesExpiryDate,
            daysUntilExpiry,
            actionRequired: "Verify rabies status and schedule booster if needed",
          });
          rabiesValid = false;
        } else if (isBefore(rabiesExpiryDate, travelDate)) {
          lapses.push({
            id: "rabies-likely-expires-before-travel",
            vaccineName: "Rabies Vaccination",
            severity: "warning",
            message: `Rabies vaccination may expire before travel (estimated expiry)`,
            expirationDate: rabiesExpiryDate,
            daysUntilExpiry,
            actionRequired: "Verify exact expiration date on rabies certificate",
          });
          rabiesValid = false;
        } else {
          rabiesValid = true;
        }
      }
    } else {
      // No rabies date found
      lapses.push({
        id: "rabies-missing",
        vaccineName: "Rabies Vaccination",
        severity: "critical",
        message: "No rabies vaccination date found in records",
        actionRequired: "Verify rabies vaccination status and upload certificate",
      });
      rabiesValid = false;
    }

    // Check signature status
    if (rabies.signatureStatus === "missing") {
      lapses.push({
        id: "rabies-signature-missing",
        vaccineName: "Rabies Certificate",
        severity: "warning",
        message: "Veterinarian signature missing on rabies certificate",
        actionRequired: "Obtain signed rabies certificate from veterinarian",
      });
    } else if (rabies.signatureStatus === "faded") {
      lapses.push({
        id: "rabies-signature-faded",
        vaccineName: "Rabies Certificate",
        severity: "info",
        message: "Veterinarian signature is faded on certificate",
        actionRequired: "Consider obtaining a clearer copy of the certificate",
      });
    }
  } else {
    lapses.push({
      id: "rabies-not-found",
      vaccineName: "Rabies Vaccination",
      severity: "critical",
      message: "No rabies vaccination records found",
      actionRequired: "Upload rabies vaccination certificate",
    });
    rabiesValid = false;
  }

  // Check core vaccines
  if (extractedData.coreVaccines && extractedData.coreVaccines.length > 0) {
    extractedData.coreVaccines.forEach((vaccine, index) => {
      if (vaccine.status === "lapsed") {
        lapses.push({
          id: `core-vaccine-lapsed-${index}`,
          vaccineName: vaccine.name,
          severity: "warning",
          message: `${vaccine.name} vaccination has lapsed`,
          actionRequired: `Schedule ${vaccine.name} booster`,
        });
        coreVaccinesValid = false;
      } else if (vaccine.status === "missing") {
        lapses.push({
          id: `core-vaccine-missing-${index}`,
          vaccineName: vaccine.name,
          severity: "info",
          message: `${vaccine.name} vaccination record not found`,
          actionRequired: `Verify ${vaccine.name} vaccination status`,
        });
      }
    });
  }

  // Check other required vaccines
  if (extractedData.otherVaccines) {
    extractedData.otherVaccines.forEach((vaccine, index) => {
      if (vaccine.required && (vaccine.status === "lapsed" || vaccine.status === "missing")) {
        lapses.push({
          id: `other-vaccine-issue-${index}`,
          vaccineName: vaccine.name,
          severity: vaccine.status === "lapsed" ? "warning" : "info",
          message: `${vaccine.name} (required) is ${vaccine.status}`,
          actionRequired: `Address ${vaccine.name} vaccination requirement`,
        });
      }
    });
  }

  // Check flagged issues from extraction
  if (extractedData.flaggedIssues) {
    extractedData.flaggedIssues.forEach((issue) => {
      if (issue.field?.includes("vaccine") || issue.field?.includes("rabies")) {
        lapses.push({
          id: issue.id,
          vaccineName: "Vaccine Issue",
          severity: issue.severity === "error" ? "critical" : issue.severity,
          message: issue.message,
          actionRequired: issue.actionRequired || "Review and resolve issue",
        });
      }
    });
  }

  // Determine overall status
  let overallStatus: VaccineCoverageResult["overallStatus"] = "valid";
  
  const hasCritical = lapses.some(l => l.severity === "critical");
  const hasWarning = lapses.some(l => l.severity === "warning");
  
  if (hasCritical) {
    overallStatus = "lapsed";
  } else if (hasWarning) {
    overallStatus = "expiring_soon";
  }

  return {
    lapses,
    overallStatus,
    rabiesValid,
    rabiesExpiryDate,
    coreVaccinesValid,
  };
}

/**
 * Check if rabies vaccine meets the 21-day waiting period for simple countries
 */
export function checkRabiesWaitPeriod(
  rabiesDate: Date | string,
  travelDate: Date,
  requiredWaitDays: number = 21
): { meetsRequirement: boolean; daysElapsed: number; daysRequired: number } {
  const vaccineDate = typeof rabiesDate === "string" ? parseISO(rabiesDate) : rabiesDate;
  const daysElapsed = differenceInDays(travelDate, vaccineDate);
  
  return {
    meetsRequirement: daysElapsed >= requiredWaitDays,
    daysElapsed,
    daysRequired: requiredWaitDays,
  };
}
