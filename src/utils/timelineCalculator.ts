import { addDays, subDays, differenceInDays, format, isAfter, isBefore } from "date-fns";

export type CountryTier = "simple" | "complex" | "moderate";

export interface Milestone {
  id: string;
  name: string;
  description: string;
  requiredDate: Date;
  daysBeforeTravel: number;
  status: "complete" | "pending" | "warning" | "critical";
  order: number;
}

export interface TimelineResult {
  country: string;
  tier: CountryTier;
  travelDate: Date;
  milestones: Milestone[];
  overallStatus: "green" | "yellow" | "red";
  earliestPossibleTravel: Date;
  isTimelineFeasible: boolean;
  warningMessage?: string;
}

const SIMPLE_COUNTRIES = ["France", "United Kingdom", "Ireland", "Germany", "Spain", "Mexico", "Canada", "Costa Rica"];
const COMPLEX_COUNTRIES = ["Australia", "New Zealand", "Japan", "Singapore"];
const MODERATE_COUNTRIES = ["China", "Philippines"];

export function getCountryTier(country: string): CountryTier {
  if (COMPLEX_COUNTRIES.includes(country)) return "complex";
  if (MODERATE_COUNTRIES.includes(country)) return "moderate";
  return "simple";
}

export function getCountryInfo(country: string): { tier: CountryTier; minDays: number; description: string } {
  const tier = getCountryTier(country);
  
  switch (tier) {
    case "complex":
      return {
        tier,
        minDays: 210,
        description: "Requires rabies titer testing with 180-day wait period",
      };
    case "moderate":
      return {
        tier,
        minDays: 60,
        description: "Additional documentation and verification required",
      };
    default:
      return {
        tier,
        minDays: 30,
        description: "Standard EU/simple requirements",
      };
  }
}

function getMilestoneStatus(
  requiredDate: Date,
  today: Date
): "complete" | "pending" | "warning" | "critical" {
  const daysUntilRequired = differenceInDays(requiredDate, today);
  
  // For now, all are pending since we haven't parsed records
  // But we'll color-code based on urgency
  if (daysUntilRequired < 0) return "critical"; // Past due
  if (daysUntilRequired < 7) return "warning"; // Less than a week
  return "pending";
}

export function calculateTimeline(
  country: string,
  travelDate: Date,
  species: "Dog" | "Cat" | "Ferret" = "Dog"
): TimelineResult {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tier = getCountryTier(country);
  const milestones: Milestone[] = [];
  let order = 1;

  if (tier === "complex") {
    // Complex countries: Australia, New Zealand, Japan, Singapore
    
    // Microchip - must be first
    const microchipDate = subDays(travelDate, 210);
    milestones.push({
      id: "microchip",
      name: "Microchip Implantation",
      description: "ISO 15-digit microchip must be implanted before any other procedures",
      requiredDate: microchipDate,
      daysBeforeTravel: 210,
      status: getMilestoneStatus(microchipDate, today),
      order: order++,
    });

    // Rabies vaccine - after microchip
    const rabiesDate = subDays(travelDate, 200);
    milestones.push({
      id: "rabies",
      name: "Rabies Vaccination",
      description: "Primary rabies vaccine or booster (must be after microchip)",
      requiredDate: rabiesDate,
      daysBeforeTravel: 200,
      status: getMilestoneStatus(rabiesDate, today),
      order: order++,
    });

    // Identity declaration
    const identityDate = subDays(travelDate, 185);
    milestones.push({
      id: "identity",
      name: "Identity Declaration",
      description: "Veterinary identity declaration form completed",
      requiredDate: identityDate,
      daysBeforeTravel: 185,
      status: getMilestoneStatus(identityDate, today),
      order: order++,
    });

    // RNATT blood draw - 180 days before travel
    const rnattDate = subDays(travelDate, 180);
    milestones.push({
      id: "rnatt",
      name: "RNATT Blood Draw",
      description: "Rabies Neutralizing Antibody Titer Test - blood sample collection",
      requiredDate: rnattDate,
      daysBeforeTravel: 180,
      status: getMilestoneStatus(rnattDate, today),
      order: order++,
    });

    // RNATT results - usually 2-3 weeks after blood draw
    const rnattResultsDate = subDays(travelDate, 160);
    milestones.push({
      id: "rnatt-results",
      name: "RNATT Results",
      description: "Receive and verify satisfactory titer results (≥0.5 IU/ml)",
      requiredDate: rnattResultsDate,
      daysBeforeTravel: 160,
      status: getMilestoneStatus(rnattResultsDate, today),
      order: order++,
    });

    // Health certificate
    const healthCertDate = subDays(travelDate, 10);
    milestones.push({
      id: "health-cert",
      name: "Travel Exam & Health Cert Issued",
      description: "Veterinary health examination and certificate issuance",
      requiredDate: healthCertDate,
      daysBeforeTravel: 10,
      status: getMilestoneStatus(healthCertDate, today),
      order: order++,
    });

    // USDA endorsement
    const usdaDate = subDays(travelDate, 5);
    milestones.push({
      id: "usda",
      name: "USDA Endorsement",
      description: "Federal veterinary endorsement of health certificate",
      requiredDate: usdaDate,
      daysBeforeTravel: 5,
      status: getMilestoneStatus(usdaDate, today),
      order: order++,
    });

  } else if (tier === "moderate") {
    // Moderate countries: China, Philippines
    
    // Microchip
    const microchipDate = subDays(travelDate, 60);
    milestones.push({
      id: "microchip",
      name: "Microchip Implantation",
      description: "ISO 15-digit microchip must be implanted before rabies vaccine",
      requiredDate: microchipDate,
      daysBeforeTravel: 60,
      status: getMilestoneStatus(microchipDate, today),
      order: order++,
    });

    // Rabies vaccine
    const rabiesDate = subDays(travelDate, 45);
    milestones.push({
      id: "rabies",
      name: "Rabies Vaccination",
      description: "Rabies vaccine must be administered at least 30 days before travel",
      requiredDate: rabiesDate,
      daysBeforeTravel: 45,
      status: getMilestoneStatus(rabiesDate, today),
      order: order++,
    });

    // Additional vaccinations
    const vaccinesDate = subDays(travelDate, 30);
    milestones.push({
      id: "vaccines",
      name: "Additional Vaccinations",
      description: "DHPP, Leptospirosis, and other required vaccines",
      requiredDate: vaccinesDate,
      daysBeforeTravel: 30,
      status: getMilestoneStatus(vaccinesDate, today),
      order: order++,
    });

    // Health certificate
    const healthCertDate = subDays(travelDate, 10);
    milestones.push({
      id: "health-cert",
      name: "Travel Exam & Health Cert Issued",
      description: "Veterinary health examination and certificate issuance",
      requiredDate: healthCertDate,
      daysBeforeTravel: 10,
      status: getMilestoneStatus(healthCertDate, today),
      order: order++,
    });

    // USDA endorsement
    const usdaDate = subDays(travelDate, 5);
    milestones.push({
      id: "usda",
      name: "USDA Endorsement",
      description: "Federal veterinary endorsement of health certificate",
      requiredDate: usdaDate,
      daysBeforeTravel: 5,
      status: getMilestoneStatus(usdaDate, today),
      order: order++,
    });

  } else {
    // Simple countries: EU, UK, Canada, Mexico, Costa Rica
    
    // Microchip
    const microchipDate = subDays(travelDate, 30);
    milestones.push({
      id: "microchip",
      name: "Microchip Implantation",
      description: "ISO 15-digit microchip must be implanted before rabies vaccine",
      requiredDate: microchipDate,
      daysBeforeTravel: 30,
      status: getMilestoneStatus(microchipDate, today),
      order: order++,
    });

    // Rabies vaccine - 21 days before travel
    const rabiesDate = subDays(travelDate, 21);
    milestones.push({
      id: "rabies",
      name: "Rabies Vaccination",
      description: "Rabies vaccine with 21-day waiting period before travel",
      requiredDate: rabiesDate,
      daysBeforeTravel: 21,
      status: getMilestoneStatus(rabiesDate, today),
      order: order++,
    });

    // Health certificate - 10 days before
    const healthCertDate = subDays(travelDate, 10);
    milestones.push({
      id: "health-cert",
      name: "Travel Exam & Health Cert Issued",
      description: "Veterinary health examination and certificate issuance",
      requiredDate: healthCertDate,
      daysBeforeTravel: 10,
      status: getMilestoneStatus(healthCertDate, today),
      order: order++,
    });

    // USDA endorsement - 3-5 business days
    const usdaDate = subDays(travelDate, 5);
    milestones.push({
      id: "usda",
      name: "USDA Endorsement",
      description: "Federal veterinary endorsement (allow 3-5 business days)",
      requiredDate: usdaDate,
      daysBeforeTravel: 5,
      status: getMilestoneStatus(usdaDate, today),
      order: order++,
    });
  }

  // Calculate overall status
  const daysUntilTravel = differenceInDays(travelDate, today);
  const countryInfo = getCountryInfo(country);
  const earliestPossibleTravel = addDays(today, countryInfo.minDays);
  const isTimelineFeasible = daysUntilTravel >= countryInfo.minDays;

  let overallStatus: "green" | "yellow" | "red";
  let warningMessage: string | undefined;

  if (!isTimelineFeasible) {
    overallStatus = "red";
    warningMessage = `Travel date is too soon. ${country} requires at least ${countryInfo.minDays} days preparation. Earliest possible travel: ${format(earliestPossibleTravel, "MMMM d, yyyy")}`;
  } else if (daysUntilTravel < countryInfo.minDays + 14) {
    overallStatus = "yellow";
    warningMessage = "Timeline is tight. Immediate action required on all milestones.";
  } else {
    overallStatus = "green";
  }

  return {
    country,
    tier,
    travelDate,
    milestones,
    overallStatus,
    earliestPossibleTravel,
    isTimelineFeasible,
    warningMessage,
  };
}
