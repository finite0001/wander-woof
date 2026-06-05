import { differenceInDays, parseISO, isBefore, isAfter, addDays } from "date-fns";
import { ExtractedMedicalData } from "@/types/extractedData";
import { CountryRequirement, getCountryRequirement } from "@/data/countryRequirements";
import { detectVaccineLapses, checkRabiesWaitPeriod } from "./vaccineLapseDetector";

export type ComplianceStatus = "compliant" | "non_compliant" | "needs_review" | "pending" | "not_applicable";

export interface ComplianceItem {
  id: string;
  category: "documentation" | "vaccination" | "testing" | "treatment" | "timing";
  requirement: string;
  status: ComplianceStatus;
  details: string;
  extractedValue?: string;
  requiredValue?: string;
  source?: string;
  actionRequired?: string;
  dueDate?: Date;
  priority: "high" | "medium" | "low";
}

export interface ComplianceMatchResult {
  country: string;
  overallStatus: ComplianceStatus;
  items: ComplianceItem[];
  completionPercentage: number;
  criticalBlockers: ComplianceItem[];
  upcomingDeadlines: ComplianceItem[];
  lastChecked: Date;
}

/**
 * Match extracted medical data against country-specific compliance requirements
 */
export function matchComplianceRequirements(
  extractedData: ExtractedMedicalData | null | undefined,
  destinationCountry: string,
  travelDate: Date,
  microchipNumber?: string,
  microchipDate?: Date
): ComplianceMatchResult {
  const items: ComplianceItem[] = [];
  const requirements = getCountryRequirement(destinationCountry);
  // Normalize to local midnight so differenceInDays / isAfter are stable
  // regardless of the time of day (matches timelineCalculator/vaccineLapseDetector).
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (!requirements) {
    return {
      country: destinationCountry,
      overallStatus: "pending",
      items: [{
        id: "unknown-country",
        category: "documentation",
        requirement: "Country Requirements",
        status: "pending",
        details: `Requirements for ${destinationCountry} are not yet configured`,
        priority: "high",
      }],
      completionPercentage: 0,
      criticalBlockers: [],
      upcomingDeadlines: [],
      lastChecked: today,
    };
  }

  const reqs = requirements.requirements;

  // 1. Check Microchip
  if (reqs.microchip.required) {
    const extractedMicrochip = extractedData?.microchip?.number?.value;
    const extractedMicrochipDate = extractedData?.microchip?.implantDate?.value;
    
    let microchipStatus: ComplianceStatus = "pending";
    let microchipDetails = "";
    let actionRequired: string | undefined;

    if (extractedMicrochip || microchipNumber) {
      const chipNumber = extractedMicrochip || microchipNumber;
      const is15Digit = chipNumber && /^\d{15}$/.test(chipNumber);
      
      if (is15Digit) {
        microchipStatus = "compliant";
        microchipDetails = `ISO-compliant 15-digit microchip: ${chipNumber}`;
      } else {
        microchipStatus = "needs_review";
        microchipDetails = `Microchip number (${chipNumber}) may not meet ISO 11784/11785 standard`;
        actionRequired = "Verify microchip is ISO-compliant 15-digit format";
      }
    } else {
      microchipStatus = "non_compliant";
      microchipDetails = "No microchip number found in records";
      actionRequired = "Verify microchip implantation and provide documentation";
    }

    items.push({
      id: "microchip",
      category: "documentation",
      requirement: "ISO Microchip",
      status: microchipStatus,
      details: microchipDetails,
      extractedValue: extractedMicrochip || microchipNumber,
      requiredValue: reqs.microchip.standard,
      source: extractedData?.microchip?.number?.source?.filename,
      actionRequired,
      priority: "high",
    });
  }

  // 2. Check Rabies Vaccination
  if (reqs.rabies.required) {
    const rabiesDate = extractedData?.rabiesVaccination?.date?.value;
    const rabiesExpiry = extractedData?.rabiesVaccination?.expirationDate?.value;
    
    let rabiesStatus: ComplianceStatus = "pending";
    let rabiesDetails = "";
    let actionRequired: string | undefined;
    let dueDate: Date | undefined;

    if (rabiesDate) {
      const vaccineDate = typeof rabiesDate === "string" ? parseISO(rabiesDate) : rabiesDate;
      const waitCheck = checkRabiesWaitPeriod(vaccineDate, travelDate, reqs.rabies.waitPeriod);
      
      // Check vaccine lapse
      const lapseResult = detectVaccineLapses(extractedData, travelDate);
      
      if (!lapseResult.rabiesValid) {
        rabiesStatus = "non_compliant";
        rabiesDetails = "Rabies vaccination invalid or expired";
        actionRequired = "Immediate rabies booster required";
      } else if (!waitCheck.meetsRequirement) {
        rabiesStatus = "non_compliant";
        rabiesDetails = `Rabies vaccination requires ${reqs.rabies.waitPeriod}-day wait. Only ${waitCheck.daysElapsed} days elapsed.`;
        const requiredDate = addDays(vaccineDate, reqs.rabies.waitPeriod);
        actionRequired = `Travel not possible until ${requiredDate.toLocaleDateString()}`;
        dueDate = requiredDate;
      } else {
        rabiesStatus = "compliant";
        rabiesDetails = `Rabies vaccination valid with ${waitCheck.daysElapsed}-day wait period met`;
      }
    } else {
      rabiesStatus = "non_compliant";
      rabiesDetails = "No rabies vaccination date found";
      actionRequired = "Upload rabies vaccination certificate";
    }

    items.push({
      id: "rabies",
      category: "vaccination",
      requirement: "Rabies Vaccination",
      status: rabiesStatus,
      details: rabiesDetails,
      extractedValue: rabiesDate ? String(rabiesDate) : undefined,
      requiredValue: `${reqs.rabies.waitPeriod}-day wait required`,
      source: extractedData?.rabiesVaccination?.date?.source?.filename,
      actionRequired,
      dueDate,
      priority: "high",
    });
  }

  // 3. Check RNATT (Titer Test) if required
  if (reqs.rnatt?.required) {
    const rnattDate = extractedData?.rnatt?.date?.value;
    const rnattResult = extractedData?.rnatt?.result?.value;
    
    let rnattStatus: ComplianceStatus = "pending";
    let rnattDetails = "";
    let actionRequired: string | undefined;
    let dueDate: Date | undefined;

    if (rnattDate && rnattResult) {
      const testDate = typeof rnattDate === "string" ? parseISO(rnattDate) : rnattDate;
      const daysUntilTravel = differenceInDays(travelDate, today);
      const daysSinceTest = differenceInDays(today, testDate);
      
      // Check if result meets minimum titer
      const titerValue = typeof rnattResult === "number" ? rnattResult : parseFloat(String(rnattResult));
      const meetsTiter = titerValue >= 0.5;
      
      // Check wait period
      const waitPeriodMet = daysSinceTest >= reqs.rnatt.waitPeriod;
      
      if (!meetsTiter) {
        rnattStatus = "non_compliant";
        rnattDetails = `Titer result (${rnattResult} IU/mL) below required 0.5 IU/mL`;
        actionRequired = "Revaccinate and retest - may require restarting wait period";
      } else if (!waitPeriodMet) {
        const daysRemaining = reqs.rnatt.waitPeriod - daysSinceTest;
        rnattStatus = "needs_review";
        rnattDetails = `${reqs.rnatt.waitPeriod}-day wait period in progress. ${daysRemaining} days remaining.`;
        dueDate = addDays(testDate, reqs.rnatt.waitPeriod);
        actionRequired = daysUntilTravel < daysRemaining 
          ? "Travel date is before wait period completion - must reschedule"
          : undefined;
      } else {
        rnattStatus = "compliant";
        rnattDetails = `RNATT passed (${rnattResult} IU/mL) with ${reqs.rnatt.waitPeriod}-day wait complete`;
      }
    } else {
      rnattStatus = "non_compliant";
      rnattDetails = `RNATT (Rabies Titer Test) required for ${destinationCountry}`;
      actionRequired = "Schedule RNATT blood draw at approved laboratory";
      
      // Calculate latest date to get blood drawn
      const latestBloodDraw = addDays(travelDate, -reqs.rnatt.waitPeriod - 14); // Allow 2 weeks for results
      dueDate = latestBloodDraw;
    }

    items.push({
      id: "rnatt",
      category: "testing",
      requirement: "RNATT Titer Test",
      status: rnattStatus,
      details: rnattDetails,
      extractedValue: rnattResult ? `${rnattResult} IU/mL` : undefined,
      requiredValue: reqs.rnatt.minimumTiter,
      source: extractedData?.rnatt?.result?.source?.filename,
      actionRequired,
      dueDate,
      priority: "high",
    });
  }

  // 4. Check Health Certificate timing
  if (reqs.healthCertificate.required) {
    const daysUntilTravel = differenceInDays(travelDate, today);
    const certDueDate = addDays(travelDate, -reqs.healthCertificate.validityDays);
    
    let certStatus: ComplianceStatus = "pending";
    let certDetails = "";
    let actionRequired: string | undefined;

    if (daysUntilTravel > reqs.healthCertificate.validityDays) {
      certStatus = "pending";
      certDetails = `Health certificate must be issued within ${reqs.healthCertificate.validityDays} days of travel`;
      actionRequired = `Schedule veterinary exam for on or after ${certDueDate.toLocaleDateString()}`;
    } else if (daysUntilTravel <= 0) {
      certStatus = "non_compliant";
      certDetails = "Travel date has passed";
    } else {
      certStatus = "needs_review";
      certDetails = `Health certificate window is now open. Must obtain by travel date.`;
      actionRequired = "Schedule veterinary examination immediately";
    }

    items.push({
      id: "health-cert",
      category: "documentation",
      requirement: "Health Certificate",
      status: certStatus,
      details: certDetails,
      requiredValue: reqs.healthCertificate.form,
      actionRequired,
      dueDate: certDueDate,
      priority: "high",
    });
  }

  // 5. Check USDA Endorsement timing
  if (reqs.usdaEndorsement.required) {
    const daysUntilTravel = differenceInDays(travelDate, today);
    const endorsementDue = addDays(travelDate, -5); // Typically needed 3-5 days before
    
    items.push({
      id: "usda",
      category: "documentation",
      requirement: "USDA Endorsement",
      status: daysUntilTravel > 10 ? "pending" : "needs_review",
      details: `Federal endorsement required. Allow ${reqs.usdaEndorsement.processingDays} for processing.`,
      requiredValue: reqs.usdaEndorsement.processingDays,
      actionRequired: daysUntilTravel <= 10 
        ? "Submit health certificate to USDA immediately after vet exam"
        : undefined,
      dueDate: endorsementDue,
      priority: "high",
    });
  }

  // 6. Check Tapeworm treatment if required (UK)
  if (reqs.tapeworm?.required) {
    items.push({
      id: "tapeworm",
      category: "treatment",
      requirement: "Tapeworm Treatment",
      status: "pending",
      details: `Required ${reqs.tapeworm.timing} for dogs traveling to ${destinationCountry}`,
      requiredValue: reqs.tapeworm.medication,
      actionRequired: "Ensure treatment is administered and recorded 1-5 days before arrival",
      dueDate: addDays(travelDate, -5),
      priority: "medium",
    });
  }

  // 7. Check Quarantine requirements
  if (reqs.quarantine?.required) {
    items.push({
      id: "quarantine",
      category: "documentation",
      requirement: "Quarantine",
      status: "needs_review",
      details: `${reqs.quarantine.duration}-day quarantine at ${reqs.quarantine.location}`,
      requiredValue: `${reqs.quarantine.duration} days`,
      actionRequired: "Reserve quarantine space and prepare for associated costs",
      priority: "medium",
    });
  }

  // Calculate overall status and completion.
  // Exclude not_applicable items from the denominator so a fully-ready pet
  // can actually reach 100% (e.g. a simple-country pet with no RNATT/quarantine).
  const applicableItems = items.filter(i => i.status !== "not_applicable");
  const compliantCount = applicableItems.filter(i => i.status === "compliant").length;
  const completionPercentage = applicableItems.length > 0
    ? Math.round((compliantCount / applicableItems.length) * 100)
    : 0;

  const criticalBlockers = items.filter(
    i => i.status === "non_compliant" && i.priority === "high"
  );

  const upcomingDeadlines = items
    .filter(i => i.dueDate && isAfter(i.dueDate, today))
    .sort((a, b) => differenceInDays(a.dueDate!, b.dueDate!));

  let overallStatus: ComplianceStatus = "compliant";
  if (criticalBlockers.length > 0) {
    overallStatus = "non_compliant";
  } else if (items.some(i => i.status === "needs_review")) {
    overallStatus = "needs_review";
  } else if (items.some(i => i.status === "pending")) {
    overallStatus = "pending";
  }

  return {
    country: destinationCountry,
    overallStatus,
    items,
    completionPercentage,
    criticalBlockers,
    upcomingDeadlines,
    lastChecked: today,
  };
}
