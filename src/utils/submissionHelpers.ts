import { Submission } from "@/context/SubmissionContext";

export type SubmissionStatus = "new" | "in_review" | "completed";
export type ProcessingStatus = "idle" | "processing" | "complete" | "error";
export type TravelType = "cabin" | "cargo" | "checked_baggage";

export interface TravelLogistics {
  departureAirport?: string;
  departureCity?: string;
  arrivalAirport?: string;
  arrivalCity?: string;
  travelType?: TravelType;
  airline?: string;
  flightNumber?: string;
}

export function getDaysUntilTravel(travelDate: Date | string): number {
  const date = typeof travelDate === "string" ? new Date(travelDate) : travelDate;
  const now = new Date();
  const diffTime = date.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getUrgencyLevel(travelDate: Date | string): "critical" | "urgent" | "normal" {
  const days = getDaysUntilTravel(travelDate);
  if (days <= 14) return "critical";
  if (days <= 30) return "urgent";
  return "normal";
}

/**
 * Adapter to present a Submission in the shape expected by legacy dashboard components.
 * This replaces the old MockSubmission type without changing component interfaces.
 */
export interface DashboardSubmission {
  id: string;
  petName: string;
  petSpecies: "Dog" | "Cat" | "Ferret";
  petBreed: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  destinationCountry: string;
  travelDate: Date;
  submissionDate: Date;
  status: SubmissionStatus;
  processingStatus?: ProcessingStatus;
  microchipNumber: string;
  notes: string[];
  travelLogistics?: TravelLogistics;
  uploadedFiles: {
    id: string;
    name: string;
    type: string;
    uploadedAt: Date;
    path?: string;
    url?: string;
  }[];
  extractedData?: any;
}

export function toDashboardSubmission(sub: Submission): DashboardSubmission {
  return {
    id: sub.id,
    petName: sub.petName,
    petSpecies: sub.petSpecies,
    petBreed: sub.petBreed,
    ownerName: sub.ownerName,
    ownerEmail: sub.ownerEmail,
    ownerPhone: sub.ownerPhone,
    destinationCountry: sub.destinationCountry,
    travelDate: sub.travelDate,
    submissionDate: sub.createdAt,
    status: sub.status,
    processingStatus: sub.processingStatus,
    microchipNumber: sub.microchipNumber,
    notes: sub.notes,
    uploadedFiles: sub.uploadedFiles.map(f => ({
      id: f.id,
      name: f.name,
      type: f.type,
      uploadedAt: f.uploadedAt,
      path: f.path,
      url: f.url,
    })),
    extractedData: sub.extractedData,
  };
}
