export type ConfidenceLevel = "high" | "medium" | "low";
export type SignatureStatus = "legible" | "faded" | "missing";
export type VaccineType = "primary" | "booster";
export type VaccineStatus = "up_to_date" | "lapsed" | "missing";
export type TestResult = "pass" | "fail" | "pending";

export interface ExtractedField<T = string> {
  value: T;
  confidence: ConfidenceLevel;
  source: {
    filename: string;
    page?: number;
  };
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: Date;
}

export interface MicrochipData {
  number: ExtractedField;
  implantDate: ExtractedField;
}

export interface RabiesVaccinationData {
  date: ExtractedField;
  lotNumber: ExtractedField;
  manufacturer: ExtractedField;
  expirationDate: ExtractedField;
  signatureStatus: SignatureStatus;
  type: VaccineType;
}

export interface CoreVaccineData {
  name: string;
  date: ExtractedField;
  status: VaccineStatus;
}

export interface RNATTData {
  date: ExtractedField;
  result: ExtractedField<number>;
  lab: ExtractedField;
  status: TestResult;
}

export interface OtherVaccineData {
  name: string;
  date: ExtractedField;
  required: boolean;
  status: VaccineStatus;
}

export interface FlaggedIssue {
  id: string;
  severity: "warning" | "error" | "info";
  message: string;
  field?: string;
  actionRequired?: string;
}

export interface ExtractedMedicalData {
  microchip: MicrochipData;
  rabiesVaccination: RabiesVaccinationData;
  coreVaccines: CoreVaccineData[];
  rnatt?: RNATTData;
  otherVaccines: OtherVaccineData[];
  flaggedIssues: FlaggedIssue[];
  lastProcessed: Date;
}

// Mock extracted data for different submissions
export const mockExtractedData: Record<string, ExtractedMedicalData> = {
  "sub-001": {
    microchip: {
      number: {
        value: "985141234567890",
        confidence: "high",
        source: { filename: "rabies_certificate.pdf", page: 1 },
        verified: false,
      },
      implantDate: {
        value: "2022-03-15",
        confidence: "high",
        source: { filename: "health_records.pdf", page: 2 },
        verified: false,
      },
    },
    rabiesVaccination: {
      date: {
        value: "2024-06-10",
        confidence: "high",
        source: { filename: "rabies_certificate.pdf", page: 1 },
        verified: false,
      },
      lotNumber: {
        value: "RAB-2024-45678",
        confidence: "medium",
        source: { filename: "rabies_certificate.pdf", page: 1 },
        verified: false,
      },
      manufacturer: {
        value: "Zoetis - IMRAB 3",
        confidence: "high",
        source: { filename: "rabies_certificate.pdf", page: 1 },
        verified: false,
      },
      expirationDate: {
        value: "2027-06-10",
        confidence: "high",
        source: { filename: "rabies_certificate.pdf", page: 1 },
        verified: false,
      },
      signatureStatus: "legible",
      type: "booster",
    },
    coreVaccines: [
      {
        name: "DHPP",
        date: {
          value: "2024-06-10",
          confidence: "high",
          source: { filename: "health_records.pdf", page: 3 },
          verified: false,
        },
        status: "up_to_date",
      },
    ],
    otherVaccines: [
      {
        name: "Bordetella",
        date: {
          value: "2024-06-10",
          confidence: "high",
          source: { filename: "health_records.pdf", page: 3 },
          verified: false,
        },
        required: false,
        status: "up_to_date",
      },
      {
        name: "Leptospirosis",
        date: {
          value: "2024-06-10",
          confidence: "medium",
          source: { filename: "health_records.pdf", page: 3 },
          verified: false,
        },
        required: false,
        status: "up_to_date",
      },
    ],
    flaggedIssues: [
      {
        id: "issue-1",
        severity: "info",
        message: "All required vaccinations appear to be up to date for France",
      },
    ],
    lastProcessed: new Date(),
  },
  "sub-002": {
    microchip: {
      number: {
        value: "981234567890123",
        confidence: "high",
        source: { filename: "vet_records_luna.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      implantDate: {
        value: "2021-08-20",
        confidence: "medium",
        source: { filename: "microchip_cert.jpg", page: 1 },
        verified: false,
      },
    },
    rabiesVaccination: {
      date: {
        value: "2024-02-15",
        confidence: "high",
        source: { filename: "vet_records_luna.pdf", page: 2 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      lotNumber: {
        value: "PUR-2024-12345",
        confidence: "high",
        source: { filename: "vet_records_luna.pdf", page: 2 },
        verified: false,
      },
      manufacturer: {
        value: "Merial - Purevax",
        confidence: "high",
        source: { filename: "vet_records_luna.pdf", page: 2 },
        verified: false,
      },
      expirationDate: {
        value: "2025-02-15",
        confidence: "high",
        source: { filename: "vet_records_luna.pdf", page: 2 },
        verified: false,
      },
      signatureStatus: "faded",
      type: "primary",
    },
    coreVaccines: [
      {
        name: "FVRCP",
        date: {
          value: "2024-02-15",
          confidence: "high",
          source: { filename: "vet_records_luna.pdf", page: 3 },
          verified: false,
        },
        status: "up_to_date",
      },
    ],
    otherVaccines: [],
    flaggedIssues: [
      {
        id: "issue-1",
        severity: "warning",
        message: "Rabies certificate signature appears faded - may need replacement",
        field: "rabiesVaccination.signatureStatus",
        actionRequired: "Request new certificate with clear signature",
      },
      {
        id: "issue-2",
        severity: "warning",
        message: "Microchip implant date confidence is medium - please verify from original documentation",
        field: "microchip.implantDate",
        actionRequired: "Verify date matches rabies certificate",
      },
    ],
    lastProcessed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  "sub-003": {
    microchip: {
      number: {
        value: "956789012345678",
        confidence: "high",
        source: { filename: "buddy_full_records.pdf", page: 1 },
        verified: false,
      },
      implantDate: {
        value: "2020-05-10",
        confidence: "high",
        source: { filename: "buddy_full_records.pdf", page: 1 },
        verified: false,
      },
    },
    rabiesVaccination: {
      date: {
        value: "2023-12-01",
        confidence: "high",
        source: { filename: "buddy_full_records.pdf", page: 4 },
        verified: false,
      },
      lotNumber: {
        value: "IMR-2023-99999",
        confidence: "high",
        source: { filename: "buddy_full_records.pdf", page: 4 },
        verified: false,
      },
      manufacturer: {
        value: "Zoetis - IMRAB 3 TF",
        confidence: "high",
        source: { filename: "buddy_full_records.pdf", page: 4 },
        verified: false,
      },
      expirationDate: {
        value: "2026-12-01",
        confidence: "high",
        source: { filename: "buddy_full_records.pdf", page: 4 },
        verified: false,
      },
      signatureStatus: "legible",
      type: "booster",
    },
    coreVaccines: [
      {
        name: "DHPP",
        date: {
          value: "2023-12-01",
          confidence: "high",
          source: { filename: "buddy_full_records.pdf", page: 5 },
          verified: false,
        },
        status: "up_to_date",
      },
    ],
    otherVaccines: [],
    flaggedIssues: [
      {
        id: "issue-1",
        severity: "error",
        message: "No RNATT test found - required for Australia",
        field: "rnatt",
        actionRequired: "Pet must have RNATT blood test at least 180 days before travel",
      },
      {
        id: "issue-2",
        severity: "warning",
        message: "Australia requires 180-day wait after satisfactory RNATT - timeline may be tight",
        actionRequired: "Schedule RNATT test immediately if not already done",
      },
    ],
    lastProcessed: new Date(),
  },
  "sub-004": {
    microchip: {
      number: {
        value: "941234567890123",
        confidence: "high",
        source: { filename: "whiskers_records.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      implantDate: {
        value: "2019-11-05",
        confidence: "high",
        source: { filename: "whiskers_records.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
    },
    rabiesVaccination: {
      date: {
        value: "2024-01-20",
        confidence: "high",
        source: { filename: "whiskers_records.pdf", page: 3 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      lotNumber: {
        value: "PUR-2024-55555",
        confidence: "high",
        source: { filename: "whiskers_records.pdf", page: 3 },
        verified: false,
      },
      manufacturer: {
        value: "Merial - Purevax",
        confidence: "high",
        source: { filename: "whiskers_records.pdf", page: 3 },
        verified: false,
      },
      expirationDate: {
        value: "2025-01-20",
        confidence: "high",
        source: { filename: "whiskers_records.pdf", page: 3 },
        verified: false,
      },
      signatureStatus: "legible",
      type: "primary",
    },
    coreVaccines: [
      {
        name: "FVRCP",
        date: {
          value: "2024-01-20",
          confidence: "high",
          source: { filename: "whiskers_records.pdf", page: 4 },
          verified: false,
        },
        status: "up_to_date",
      },
    ],
    rnatt: {
      date: {
        value: "2024-02-15",
        confidence: "high",
        source: { filename: "rnatt_submission.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      result: {
        value: 2.5,
        confidence: "high",
        source: { filename: "rnatt_submission.pdf", page: 2 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      lab: {
        value: "Kansas State University Rabies Lab",
        confidence: "high",
        source: { filename: "rnatt_submission.pdf", page: 1 },
        verified: false,
      },
      status: "pass",
    },
    otherVaccines: [],
    flaggedIssues: [
      {
        id: "issue-1",
        severity: "error",
        message: "CRITICAL: Travel date is only 8 days away - Japan requires extensive documentation",
        actionRequired: "Expedite all remaining paperwork immediately",
      },
      {
        id: "issue-2",
        severity: "warning",
        message: "Ensure all Japan-specific forms are completed and submitted to quarantine facility",
        actionRequired: "Confirm AC form submission and quarantine notification",
      },
    ],
    lastProcessed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
};
