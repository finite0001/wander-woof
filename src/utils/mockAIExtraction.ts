import { 
  ExtractedMedicalData, 
  ConfidenceLevel, 
  SignatureStatus, 
  VaccineType, 
  VaccineStatus,
  FlaggedIssue 
} from "@/data/mockExtractedData";
import { UploadedFile } from "@/types/intake";

// Utility functions for random data generation
function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(startDays: number, endDays: number): string {
  const now = new Date();
  const offset = Math.floor(Math.random() * (endDays - startDays)) + startDays;
  const date = new Date(now.getTime() - offset * 24 * 60 * 60 * 1000);
  return date.toISOString().split('T')[0];
}

function randomMicrochip(): string {
  return Array.from({ length: 15 }, () => Math.floor(Math.random() * 10)).join('');
}

function randomLotNumber(): string {
  const prefixes = ['RAB', 'IMR', 'PUR', 'MEV', 'ZOE'];
  const year = 2024;
  const num = Math.floor(Math.random() * 99999).toString().padStart(5, '0');
  return `${randomChoice(prefixes)}-${year}-${num}`;
}

function randomManufacturer(): string {
  return randomChoice([
    "Zoetis - IMRAB 3",
    "Zoetis - IMRAB 3 TF",
    "Merial - Purevax",
    "Boehringer Ingelheim - Rabvac 3",
    "Elanco - Nobivac Rabies",
  ]);
}

function generateFlaggedIssues(files: UploadedFile[]): FlaggedIssue[] {
  const possibleIssues: FlaggedIssue[] = [
    {
      id: "issue-sig",
      severity: "warning",
      message: "Rabies certificate signature appears faded - may need replacement",
      field: "rabiesVaccination.signatureStatus",
      actionRequired: "Request new certificate with clear signature",
    },
    {
      id: "issue-chip-date",
      severity: "warning",
      message: "Microchip implant date confidence is medium - please verify from original documentation",
      field: "microchip.implantDate",
      actionRequired: "Verify date matches rabies certificate",
    },
    {
      id: "issue-lot",
      severity: "info",
      message: "Rabies lot number partially obscured - extracted with medium confidence",
      field: "rabiesVaccination.lotNumber",
    },
    {
      id: "issue-exp",
      severity: "warning",
      message: "Rabies vaccination expires within 60 days of travel - verify with destination requirements",
      field: "rabiesVaccination.expirationDate",
      actionRequired: "Confirm vaccine validity period meets destination requirements",
    },
    {
      id: "issue-dhpp",
      severity: "info",
      message: "DHPP vaccination record found - not always required but good to have documented",
    },
    {
      id: "issue-quality",
      severity: "warning",
      message: "Some documents have low image quality - may affect accuracy of extraction",
      actionRequired: "Consider uploading higher resolution scans",
    },
  ];

  // Randomly select 0-2 issues
  const numIssues = Math.floor(Math.random() * 3);
  const shuffled = [...possibleIssues].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, numIssues);
}

export async function parseMedicalRecords(files: UploadedFile[]): Promise<ExtractedMedicalData> {
  // Simulate AI processing delay (2-3 seconds)
  const delay = 2000 + Math.random() * 1000;
  await new Promise(resolve => setTimeout(resolve, delay));

  // Get file references for source attribution
  const primaryFile = files[0]?.name || "uploaded_document.pdf";
  const secondaryFile = files[1]?.name || files[0]?.name || "health_records.pdf";

  // Generate random confidence levels with weighted distribution
  const getConfidence = (): ConfidenceLevel => {
    const rand = Math.random();
    if (rand < 0.6) return "high";
    if (rand < 0.9) return "medium";
    return "low";
  };

  // Generate signature status
  const getSignatureStatus = (): SignatureStatus => {
    const rand = Math.random();
    if (rand < 0.7) return "legible";
    if (rand < 0.9) return "faded";
    return "missing";
  };

  // Generate mock extracted data
  const extractedData: ExtractedMedicalData = {
    microchip: {
      number: {
        value: randomMicrochip(),
        confidence: getConfidence(),
        source: { filename: primaryFile, page: 1 },
        verified: false,
      },
      implantDate: {
        value: randomDate(365, 1825), // 1-5 years ago
        confidence: getConfidence(),
        source: { filename: primaryFile, page: 1 },
        verified: false,
      },
    },
    rabiesVaccination: {
      date: {
        value: randomDate(30, 365), // Within last year
        confidence: getConfidence(),
        source: { filename: primaryFile, page: 1 },
        verified: false,
      },
      lotNumber: {
        value: randomLotNumber(),
        confidence: getConfidence(),
        source: { filename: primaryFile, page: 1 },
        verified: false,
      },
      manufacturer: {
        value: randomManufacturer(),
        confidence: getConfidence(),
        source: { filename: primaryFile, page: 1 },
        verified: false,
      },
      expirationDate: {
        value: randomDate(-365, -730), // 1-2 years in future (negative for future dates)
        confidence: getConfidence(),
        source: { filename: primaryFile, page: 1 },
        verified: false,
      },
      signatureStatus: getSignatureStatus(),
      type: randomChoice<VaccineType>(["primary", "booster"]),
    },
    coreVaccines: [
      {
        name: "DHPP",
        date: {
          value: randomDate(30, 365),
          confidence: getConfidence(),
          source: { filename: secondaryFile, page: 2 },
          verified: false,
        },
        status: randomChoice<VaccineStatus>(["up_to_date", "up_to_date", "up_to_date", "lapsed"]),
      },
    ],
    otherVaccines: Math.random() > 0.5 ? [
      {
        name: "Bordetella",
        date: {
          value: randomDate(30, 180),
          confidence: getConfidence(),
          source: { filename: secondaryFile, page: 3 },
          verified: false,
        },
        required: false,
        status: "up_to_date" as VaccineStatus,
      },
    ] : [],
    flaggedIssues: generateFlaggedIssues(files),
    lastProcessed: new Date(),
  };

  return extractedData;
}

// Export type for use in components
export type { ExtractedMedicalData };
