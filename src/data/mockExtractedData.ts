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

export interface DesexingData {
  date: ExtractedField;
  performedBy: ExtractedField;
  clinic: ExtractedField;
  ageAtDesexing?: ExtractedField;
}

export interface IDDeclarationData {
  declarationNumber: number;
  veterinarian: ExtractedField;
  clinic: ExtractedField;
  dateCompleted: ExtractedField;
  usdaEndorsedDate?: ExtractedField;
  usdaOfficer?: ExtractedField;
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
  desexing?: DesexingData;
  idDeclarations?: IDDeclarationData[];
  flaggedIssues: FlaggedIssue[];
  lastProcessed: Date;
}

// Mock extracted data for different submissions
export const mockExtractedData: Record<string, ExtractedMedicalData> = {
  // CECIL HEINLE - Real France/EU Export Case (Experienced International Traveler)
  "sub-cecil": {
    microchip: {
      number: {
        value: "985112004900103",
        confidence: "high",
        source: { filename: "Medical_Records_-_Cecil.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Ellen Singh",
        verifiedAt: new Date("2026-01-05"),
      },
      implantDate: {
        value: "2013-04-15", // Cecil is 12 years 9 months old as of Jan 2026
        confidence: "medium",
        source: { filename: "Medical_Records_-_Cecil.pdf", page: 1 },
        verified: false,
      },
    },
    rabiesVaccination: {
      date: {
        value: "2024-12-01", // Most recent 3-year rabies
        confidence: "high",
        source: { filename: "Rabies_Certificate_2024_-_Cecil.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Ellen Singh",
        verifiedAt: new Date("2026-01-05"),
      },
      lotNumber: {
        value: "A555B02",
        confidence: "high",
        source: { filename: "Rabies_Certificate_2024_-_Cecil.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Ellen Singh",
        verifiedAt: new Date("2026-01-05"),
      },
      manufacturer: {
        value: "MSD - Nobivac Rabies",
        confidence: "high",
        source: { filename: "Rabies_Certificate_2024_-_Cecil.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Ellen Singh",
        verifiedAt: new Date("2026-01-05"),
      },
      expirationDate: {
        value: "2027-12-01",
        confidence: "high",
        source: { filename: "Rabies_Certificate_2024_-_Cecil.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Ellen Singh",
        verifiedAt: new Date("2026-01-05"),
      },
      signatureStatus: "legible",
      type: "booster",
    },
    coreVaccines: [
      {
        name: "DHPP",
        date: {
          value: "2025-01-06", // From clinical records
          confidence: "high",
          source: { filename: "Medical_Records_-_Cecil.pdf", page: 3 },
          verified: false,
        },
        status: "up_to_date",
      },
    ],
    otherVaccines: [
      {
        name: "Bordetella",
        date: {
          value: "2025-01-06",
          confidence: "high",
          source: { filename: "Medical_Records_-_Cecil.pdf", page: 3 },
          verified: false,
        },
        required: false,
        status: "up_to_date",
      },
      {
        name: "Canine Influenza (H3N2/H3N8)",
        date: {
          value: "2025-01-06",
          confidence: "high",
          source: { filename: "Medical_Records_-_Cecil.pdf", page: 3 },
          verified: false,
        },
        required: false,
        status: "up_to_date",
      },
    ],
    flaggedIssues: [
      {
        id: "cecil-info-1",
        severity: "info",
        message: "Experienced international traveler - has flown many times previously",
      },
      {
        id: "cecil-info-2",
        severity: "info",
        message: "EU destination (France) - valid rabies vaccination confirmed, no titer test required",
        field: "rabiesVaccination",
      },
      {
        id: "cecil-info-3",
        severity: "info",
        message: "Cabin travel confirmed - Dachshund 24.75 lbs qualifies for in-cabin transport with most airlines",
      },
      {
        id: "cecil-info-4",
        severity: "info",
        message: "Health certificate submitted to USDA VEHCS on 01/05/2026 - awaiting endorsement",
      },
      {
        id: "cecil-info-5",
        severity: "info",
        message: "Has 2 microchips registered: 985112004900103 (right shoulder) and 0A136B6501",
      },
      {
        id: "cecil-warning-1",
        severity: "warning",
        message: "Senior pet (12 years 9 months) - health exam confirmed fit for travel",
        actionRequired: "Ensure age-related considerations addressed on health certificate",
      },
      {
        id: "cecil-warning-2",
        severity: "warning",
        message: "History of elevated liver values - currently managed with Denamarin",
        actionRequired: "Document liver condition management on health certificate if required",
      },
      {
        id: "cecil-warning-3",
        severity: "warning",
        message: "DFW layover - confirmed not leaving airport, no additional transit requirements",
      },
      {
        id: "cecil-info-6",
        severity: "info",
        message: "Temporary travel (1 week) - returning to US, may need CDC requirements check for re-entry",
      },
    ],
    lastProcessed: new Date("2026-01-06"),
  },

  // HENRY RABBAT - Real Brazil Export Case
  "sub-henry": {
    microchip: {
      number: {
        value: "900215001362498",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Henry.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Kevin McEvilly",
        verifiedAt: new Date("2025-05-09"),
      },
      implantDate: {
        value: "2020-12-09", // Approximately when dog was young (4 years 4 months old on May 2025)
        confidence: "medium",
        source: { filename: "Medical_Records_-_Henry.pdf", page: 1 },
        verified: false,
      },
    },
    rabiesVaccination: {
      date: {
        value: "2025-05-09",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Henry.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Kevin McEvilly",
        verifiedAt: new Date("2025-05-09"),
      },
      lotNumber: {
        value: "18635",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Henry.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Kevin McEvilly",
        verifiedAt: new Date("2025-05-09"),
      },
      manufacturer: {
        value: "Boehringer Ingelheim - Imrab 3 TF",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Henry.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Kevin McEvilly",
        verifiedAt: new Date("2025-05-09"),
      },
      expirationDate: {
        value: "2028-05-08",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Henry.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Kevin McEvilly",
        verifiedAt: new Date("2025-05-09"),
      },
      signatureStatus: "legible",
      type: "booster",
    },
    coreVaccines: [
      {
        name: "DHPP",
        date: {
          value: "2024-10-15", // Estimated based on typical annual vaccination
          confidence: "medium",
          source: { filename: "Medical_Records_-_Henry.pdf", page: 1 },
          verified: false,
        },
        status: "up_to_date",
      },
    ],
    otherVaccines: [
      {
        name: "Bordetella",
        date: {
          value: "2024-10-15",
          confidence: "medium",
          source: { filename: "Medical_Records_-_Henry.pdf", page: 1 },
          verified: false,
        },
        required: false,
        status: "up_to_date",
      },
    ],
    flaggedIssues: [
      {
        id: "henry-info-1",
        severity: "info",
        message: "3-year rabies vaccine valid until 2028 - COMPLIANT for Brazil entry",
        field: "rabiesVaccination",
      },
      {
        id: "henry-info-2",
        severity: "info",
        message: "Cabin travel confirmed - pet weight 7.82 lbs qualifies for in-cabin transport",
      },
      {
        id: "henry-info-3",
        severity: "info",
        message: "Permanent relocation to São Paulo, Brazil - destination address verified",
      },
      {
        id: "henry-warning-1",
        severity: "warning",
        message: "Recent skin condition (superficial dermatitis) treated in May 2025 - confirm resolution before travel",
        actionRequired: "Ensure skin condition is documented as resolved on health certificate",
      },
      {
        id: "henry-warning-2",
        severity: "warning",
        message: "Bilateral medial patellar luxation noted (Grade 2/4 LH, 3/4 RH) - may require veterinary clearance for travel",
        actionRequired: "Document orthopedic condition and fitness for travel on health certificate",
      },
    ],
    lastProcessed: new Date("2025-09-12"),
  },

  // COCONUT RUFF - Real Australia Export Case
  "sub-coconut": {
    microchip: {
      number: {
        value: "943094320176868",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Coconut_Ruff_10.9.23.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-08-01"),
      },
      implantDate: {
        value: "2012-11-25", // Implanted around birth date - common for older dogs
        confidence: "medium",
        source: { filename: "Vaccine_Info_-_Coconut_Ruff_9.3.25.pdf", page: 1 },
        verified: false,
      },
    },
    rabiesVaccination: {
      date: {
        value: "2023-10-09",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Coconut_Ruff_10.9.23.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-05-15"),
      },
      lotNumber: {
        value: "662611",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Coconut_Ruff_10.9.23.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-05-15"),
      },
      manufacturer: {
        value: "Zoetis - VANGUARD",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Coconut_Ruff_10.9.23.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-05-15"),
      },
      expirationDate: {
        value: "2026-10-08",
        confidence: "high",
        source: { filename: "Rabies_Certificate_-_Coconut_Ruff_10.9.23.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-05-15"),
      },
      signatureStatus: "legible",
      type: "booster",
    },
    coreVaccines: [
      {
        name: "DHPP 3yr",
        date: {
          value: "2023-10-09",
          confidence: "high",
          source: { filename: "Vaccine_Info_-_Coconut_Ruff_9.3.25.pdf", page: 1 },
          verified: false,
        },
        status: "up_to_date",
      },
    ],
    rnatt: {
      date: {
        value: "2025-05-23", // Blood draw date
        confidence: "high",
        source: { filename: "FAVN_Report_-_Coconut_Ruff.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-06-01"),
      },
      result: {
        value: 1.51,
        confidence: "high",
        source: { filename: "FAVN_Report_-_Coconut_Ruff.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-06-01"),
      },
      lab: {
        value: "Kansas State University Rabies Laboratory",
        confidence: "high",
        source: { filename: "FAVN_Report_-_Coconut_Ruff.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-06-01"),
      },
      status: "pass",
    },
    otherVaccines: [
      {
        name: "Bordetella Intranasal 1yr",
        date: {
          value: "2025-02-18",
          confidence: "high",
          source: { filename: "Vaccine_Info_-_Coconut_Ruff_9.3.25.pdf", page: 1 },
          verified: false,
        },
        required: false,
        status: "up_to_date",
      },
      {
        name: "Canine Influenza Virus 1yr",
        date: {
          value: "2025-02-18",
          confidence: "high",
          source: { filename: "Vaccine_Info_-_Coconut_Ruff_9.3.25.pdf", page: 1 },
          verified: false,
        },
        required: false,
        status: "up_to_date",
      },
      {
        name: "Leptospirosis 1yr",
        date: {
          value: "2025-02-18",
          confidence: "high",
          source: { filename: "Vaccine_Info_-_Coconut_Ruff_9.3.25.pdf", page: 1 },
          verified: false,
        },
        required: false,
        status: "up_to_date",
      },
    ],
    desexing: {
      date: {
        value: "2013-08-06",
        confidence: "high",
        source: { filename: "Desexing_Certificate_-_Coconut_Ruff.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-05-10"),
      },
      performedBy: {
        value: "University of Sydney Veterinary Teaching Hospital",
        confidence: "high",
        source: { filename: "Desexing_Certificate_-_Coconut_Ruff.pdf", page: 1 },
        verified: true,
        verifiedBy: "Dr. Susan Edler",
        verifiedAt: new Date("2025-05-10"),
      },
      clinic: {
        value: "University of Sydney, Evelyn Williams Building, 65 Parramatta Road, Camperdown NSW 2006",
        confidence: "high",
        source: { filename: "Desexing_Certificate_-_Coconut_Ruff.pdf", page: 1 },
        verified: false,
      },
      ageAtDesexing: {
        value: "9 months",
        confidence: "high",
        source: { filename: "Desexing_Certificate_-_Coconut_Ruff.pdf", page: 1 },
        verified: false,
      },
    },
    idDeclarations: [
      {
        declarationNumber: 1,
        veterinarian: {
          value: "Elyse Frank, DVM",
          confidence: "high",
          source: { filename: "ID_Declaration_1_-_Coconut_Ruff_5.6.25.pdf", page: 1 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-05-10"),
        },
        clinic: {
          value: "Belmont Shore Veterinary Hospital",
          confidence: "high",
          source: { filename: "ID_Declaration_1_-_Coconut_Ruff_5.6.25.pdf", page: 1 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-05-10"),
        },
        dateCompleted: {
          value: "2025-05-05",
          confidence: "high",
          source: { filename: "ID_Declaration_1_-_Coconut_Ruff_5.6.25.pdf", page: 2 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-05-10"),
        },
        usdaEndorsedDate: {
          value: "2025-05-06",
          confidence: "high",
          source: { filename: "ID_Declaration_1_-_Coconut_Ruff_5.6.25.pdf", page: 2 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-05-10"),
        },
        usdaOfficer: {
          value: "Kristina Modjeski, DVM",
          confidence: "high",
          source: { filename: "ID_Declaration_1_-_Coconut_Ruff_5.6.25.pdf", page: 1 },
          verified: false,
        },
      },
      {
        declarationNumber: 2,
        veterinarian: {
          value: "J. Laurel Choi, DVM",
          confidence: "high",
          source: { filename: "ID_Declaration_2_-_Coconut_Ruff_5.21.25.pdf", page: 1 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-05-25"),
        },
        clinic: {
          value: "Los Coyotes Pet Hospital",
          confidence: "high",
          source: { filename: "ID_Declaration_2_-_Coconut_Ruff_5.21.25.pdf", page: 1 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-05-25"),
        },
        dateCompleted: {
          value: "2025-05-21",
          confidence: "high",
          source: { filename: "ID_Declaration_2_-_Coconut_Ruff_5.21.25.pdf", page: 2 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-05-25"),
        },
        usdaEndorsedDate: {
          value: "2025-05-21",
          confidence: "high",
          source: { filename: "ID_Declaration_2_-_Coconut_Ruff_5.21.25.pdf", page: 2 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-05-25"),
        },
        usdaOfficer: {
          value: "Samah Abdelrazek, DVM, MV",
          confidence: "high",
          source: { filename: "ID_Declaration_2_-_Coconut_Ruff_5.21.25.pdf", page: 1 },
          verified: false,
        },
      },
      {
        declarationNumber: 3,
        veterinarian: {
          value: "JILL SHRIVER (USDA Official)",
          confidence: "high",
          source: { filename: "ID_Declaration_3_-_Coconut_Ruff.pdf", page: 1 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-08-15"),
        },
        clinic: {
          value: "USDA-APHIS-VS (1111 Deming Way, Ste. 100, Madison, WI 53717)",
          confidence: "high",
          source: { filename: "ID_Declaration_3_-_Coconut_Ruff.pdf", page: 1 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-08-15"),
        },
        dateCompleted: {
          value: "2025-08-11",
          confidence: "high",
          source: { filename: "ID_Declaration_3_-_Coconut_Ruff.pdf", page: 2 },
          verified: true,
          verifiedBy: "Dr. Susan Edler",
          verifiedAt: new Date("2025-08-15"),
        },
      },
    ],
    flaggedIssues: [
      {
        id: "coconut-info-1",
        severity: "info",
        message: "FAVN test result 1.51 IU/mL exceeds minimum 0.5 IU/mL requirement - COMPLIANT",
        field: "rnatt.result",
      },
      {
        id: "coconut-info-2",
        severity: "info",
        message: "All three Australia ID Declarations completed and USDA endorsed",
        field: "idDeclarations",
      },
      {
        id: "coconut-info-3",
        severity: "info",
        message: "Desexing certificate verified from University of Sydney - performed 2013-08-06",
        field: "desexing",
      },
      {
        id: "coconut-warning-1",
        severity: "warning",
        message: "Pet is 12 years old - ensure health certificate addresses age-related considerations",
        actionRequired: "Confirm with attending veterinarian pet is fit for travel",
      },
      {
        id: "coconut-warning-2",
        severity: "warning",
        message: "Microchip implant date could not be verified from records - using estimated date based on DOB",
        field: "microchip.implantDate",
        actionRequired: "Verify microchip implant date from original records if available",
      },
    ],
    lastProcessed: new Date("2025-09-03"),
  },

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
