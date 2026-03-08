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
