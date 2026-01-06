import { ExtractedMedicalData } from "@/data/mockExtractedData";

export type SubmissionStatus = "new" | "in_review" | "completed";
export type ProcessingStatus = "idle" | "processing" | "complete" | "error";

export interface MockSubmission {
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
  uploadedFiles: {
    id: string;
    name: string;
    type: string;
    uploadedAt: Date;
    path?: string;
    url?: string;
  }[];
  extractedData?: ExtractedMedicalData;
}

export const mockSubmissions: MockSubmission[] = [
  {
    id: "sub-001",
    petName: "Max",
    petSpecies: "Dog",
    petBreed: "Golden Retriever",
    ownerName: "Sarah Johnson",
    ownerEmail: "sarah.johnson@email.com",
    ownerPhone: "+1 (555) 123-4567",
    destinationCountry: "France",
    travelDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
    submissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    status: "new",
    microchipNumber: "985141234567890",
    notes: [],
    uploadedFiles: [
      { id: "f1", name: "rabies_certificate.pdf", type: "application/pdf", uploadedAt: new Date() },
      { id: "f2", name: "health_records.pdf", type: "application/pdf", uploadedAt: new Date() },
    ],
  },
  {
    id: "sub-002",
    petName: "Luna",
    petSpecies: "Cat",
    petBreed: "Siamese",
    ownerName: "Michael Chen",
    ownerEmail: "m.chen@company.com",
    ownerPhone: "+1 (555) 987-6543",
    destinationCountry: "United Kingdom",
    travelDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
    submissionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    status: "in_review",
    microchipNumber: "981234567890123",
    notes: ["Rabies vaccine verified", "Need to confirm microchip date"],
    uploadedFiles: [
      { id: "f3", name: "vet_records_luna.pdf", type: "application/pdf", uploadedAt: new Date() },
      { id: "f4", name: "microchip_cert.jpg", type: "image/jpeg", uploadedAt: new Date() },
      { id: "f5", name: "rabies_tag_photo.png", type: "image/png", uploadedAt: new Date() },
    ],
  },
  {
    id: "sub-003",
    petName: "Buddy",
    petSpecies: "Dog",
    petBreed: "Labrador",
    ownerName: "Emma Williams",
    ownerEmail: "emma.w@gmail.com",
    ownerPhone: "+1 (555) 456-7890",
    destinationCountry: "Australia",
    travelDate: new Date(Date.now() + 220 * 24 * 60 * 60 * 1000), // 220 days from now
    submissionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    status: "new",
    microchipNumber: "956789012345678",
    notes: [],
    uploadedFiles: [
      { id: "f6", name: "buddy_full_records.pdf", type: "application/pdf", uploadedAt: new Date() },
    ],
  },
  {
    id: "sub-004",
    petName: "Whiskers",
    petSpecies: "Cat",
    petBreed: "Maine Coon",
    ownerName: "David Park",
    ownerEmail: "dpark@outlook.com",
    ownerPhone: "+1 (555) 321-0987",
    destinationCountry: "Japan",
    travelDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000), // 8 days from now - URGENT!
    submissionDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
    status: "in_review",
    microchipNumber: "941234567890123",
    notes: ["URGENT: Travel date very close", "RNATT test completed - awaiting results", "Client aware of tight timeline"],
    uploadedFiles: [
      { id: "f7", name: "whiskers_records.pdf", type: "application/pdf", uploadedAt: new Date() },
      { id: "f8", name: "rnatt_submission.pdf", type: "application/pdf", uploadedAt: new Date() },
      { id: "f9", name: "japan_import_form.pdf", type: "application/pdf", uploadedAt: new Date() },
    ],
  },
];

export function getDaysUntilTravel(travelDate: Date): number {
  const now = new Date();
  const diffTime = travelDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getUrgencyLevel(travelDate: Date): "critical" | "urgent" | "normal" {
  const days = getDaysUntilTravel(travelDate);
  if (days <= 14) return "critical";
  if (days <= 30) return "urgent";
  return "normal";
}
