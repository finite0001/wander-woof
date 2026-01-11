import { ExtractedMedicalData } from "@/data/mockExtractedData";

export type SubmissionStatus = "new" | "in_review" | "completed";
export type ProcessingStatus = "idle" | "processing" | "complete" | "error";
export type TravelType = "cabin" | "cargo" | "checked_baggage";

export interface TravelLogistics {
  departureAirport?: string; // Airport code e.g., "JFK"
  departureCity?: string; // City name e.g., "New York"
  arrivalAirport?: string; // Airport code e.g., "GRU"
  arrivalCity?: string; // City name e.g., "São Paulo"
  travelType?: TravelType; // How the pet is traveling
  airline?: string; // Airline name if known
  flightNumber?: string; // Flight number if known
}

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
  travelLogistics?: TravelLogistics;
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
  // Real case: Cecil Heinle - France export (EU, experienced traveler, multi-year rabies history)
  {
    id: "sub-cecil",
    petName: "Cecil",
    petSpecies: "Dog",
    petBreed: "Dachshund (smooth haired)",
    ownerName: "Annika Nan Heinle",
    ownerEmail: "annika.heinle@email.com",
    ownerPhone: "+1 (406) 270-2089",
    destinationCountry: "France",
    travelDate: new Date("2026-01-17"),
    submissionDate: new Date("2026-01-02"),
    status: "in_review",
    processingStatus: "complete",
    microchipNumber: "985112004900103",
    travelLogistics: {
      departureAirport: "LAX",
      departureCity: "Los Angeles",
      arrivalAirport: "CDG",
      arrivalCity: "Paris",
      travelType: "cabin",
      airline: "American Airlines",
    },
    notes: [
      "EU/France export - experienced international traveler",
      "Cabin travel - Dachshund qualifies for in-cabin transport",
      "Temporary stay (1 week) then returning to US",
      "DFW layover - not leaving airport",
      "Multiple historic rabies certificates on file (2018, 2019, 2022 UK, 2024)",
      "Two microchips registered: 985112004900103, 0A136B6501",
      "History of elevated liver values - on Denamarin support",
      "Health certificate submitted to USDA VEHCS on 01/05/2026"
    ],
    uploadedFiles: [
      { id: "ce-f1", name: "Medical_Records_-_Cecil.pdf", type: "application/pdf", uploadedAt: new Date("2026-01-06"), url: "/demo-documents/Medical_Records_-_Cecil.pdf" },
      { id: "ce-f2", name: "Health_Certificate_Info_-_Cecil.pdf", type: "application/pdf", uploadedAt: new Date("2026-01-02"), url: "/demo-documents/Health_Certificate_Info_-_Cecil.pdf" },
      { id: "ce-f3", name: "Rabies_Certificate_2024_-_Cecil.pdf", type: "application/pdf", uploadedAt: new Date("2024-12-01"), url: "/demo-documents/Rabies_Certificate_2024_-_Cecil.pdf" },
      { id: "ce-f4", name: "Rabies_Certificate_2022_UK_-_Cecil.pdf", type: "application/pdf", uploadedAt: new Date("2022-04-07"), url: "/demo-documents/Rabies_Certificate_2022_UK_-_Cecil.pdf" },
      { id: "ce-f5", name: "Rabies_Certificate_2019_-_Cecil.pdf", type: "application/pdf", uploadedAt: new Date("2019-06-17"), url: "/demo-documents/Rabies_Certificate_2019_-_Cecil.pdf" },
      { id: "ce-f6", name: "Rabies_Certificate_2018_-_Cecil.pdf", type: "application/pdf", uploadedAt: new Date("2018-07-02"), url: "/demo-documents/Rabies_Certificate_2018_-_Cecil.pdf" },
    ],
  },
  // Real case: Henry Rabbat - Brazil export (simpler destination, cabin travel)
  {
    id: "sub-henry",
    petName: "Henry",
    petSpecies: "Dog",
    petBreed: "Pomeranian",
    ownerName: "Carolina de Oliveira Assis Rabbat",
    ownerEmail: "carolina.rabbat@email.com",
    ownerPhone: "+1 (857) 333-8679",
    destinationCountry: "Brazil",
    travelDate: new Date("2025-09-25"),
    submissionDate: new Date("2025-09-12"),
    status: "new",
    processingStatus: "complete",
    microchipNumber: "900215001362498",
    travelLogistics: {
      departureAirport: "JFK",
      departureCity: "New York",
      arrivalAirport: "GRU",
      arrivalCity: "São Paulo",
      travelType: "cabin",
      airline: "LATAM Airlines",
    },
    notes: [
      "Brazil export - traveling from JFK to GRU (São Paulo)",
      "Cabin travel - Pomeranian under 8 lbs",
      "Permanent relocation",
      "Rabies vaccine valid until 2028 - Imrab 3 TF (3-year)",
      "Recent skin condition treated - monitoring resolved"
    ],
    uploadedFiles: [
      { id: "hy-f1", name: "Rabies_Certificate_-_Henry.pdf", type: "application/pdf", uploadedAt: new Date("2025-05-09"), url: "/demo-documents/Rabies_Certificate_-_Henry.pdf" },
      { id: "hy-f2", name: "Health_Certificate_Info_-_Henry.pdf", type: "application/pdf", uploadedAt: new Date("2025-09-12"), url: "/demo-documents/Health_Certificate_Info_-_Henry.pdf" },
      { id: "hy-f3", name: "Medical_Records_-_Henry.pdf", type: "application/pdf", uploadedAt: new Date("2025-07-21"), url: "/demo-documents/Medical_Records_-_Henry.pdf" },
    ],
  },
  // Real case: Coconut Ruff - Australia export (complex high-tier destination)
  {
    id: "sub-coconut",
    petName: "Coconut Ruff",
    petSpecies: "Dog",
    petBreed: "Pomeranian Mix",
    ownerName: "Christian Moraga",
    ownerEmail: "christian.moraga@roland.com",
    ownerPhone: "+1 (323) 236-4120",
    destinationCountry: "Australia",
    travelDate: new Date("2025-09-15"),
    submissionDate: new Date("2025-05-01"),
    status: "in_review",
    processingStatus: "complete",
    microchipNumber: "943094320176868",
    travelLogistics: {
      departureAirport: "LAX",
      departureCity: "Los Angeles",
      arrivalAirport: "SYD",
      arrivalCity: "Sydney",
      travelType: "cargo",
      airline: "Qantas",
    },
    notes: [
      "Complex Australia export case - requires full RNATT documentation",
      "FAVN test completed at Kansas State University - result: 1.51 IU/mL (PASS)",
      "Three ID declarations completed and endorsed by USDA",
      "Desexing certificate from University of Sydney verified",
      "Multiple veterinarians involved: Belmont Shore VH and Los Coyotes Pet Hospital"
    ],
    uploadedFiles: [
      { id: "cr-f1", name: "Vaccine_Info_-_Coconut_Ruff_9.3.25.pdf", type: "application/pdf", uploadedAt: new Date("2025-09-03"), url: "/demo-documents/Vaccine_Info_-_Coconut_Ruff_9.3.25.pdf" },
      { id: "cr-f2", name: "RNATT_Declaration_-_Coconut_Ruff.pdf", type: "application/pdf", uploadedAt: new Date("2025-08-01"), url: "/demo-documents/RNATT_Declaration_-_Coconut_Ruff.pdf" },
      { id: "cr-f3", name: "Rabies_Certificate_-_Coconut_Ruff_10.9.23.pdf", type: "application/pdf", uploadedAt: new Date("2023-10-09"), url: "/demo-documents/Rabies_Certificate_-_Coconut_Ruff_10.9.23.pdf" },
      { id: "cr-f4", name: "ID_Declaration_3_-_Coconut_Ruff.pdf", type: "application/pdf", uploadedAt: new Date("2025-08-11"), url: "/demo-documents/ID_Declaration_3_-_Coconut_Ruff.pdf" },
      { id: "cr-f5", name: "ID_Declaration_2_-_Coconut_Ruff_5.21.25.pdf", type: "application/pdf", uploadedAt: new Date("2025-05-21"), url: "/demo-documents/ID_Declaration_2_-_Coconut_Ruff_5.21.25.pdf" },
      { id: "cr-f6", name: "ID_Declaration_1_-_Coconut_Ruff_5.6.25.pdf", type: "application/pdf", uploadedAt: new Date("2025-05-06"), url: "/demo-documents/ID_Declaration_1_-_Coconut_Ruff_5.6.25.pdf" },
      { id: "cr-f7", name: "FAVN_Report_-_Coconut_Ruff.pdf", type: "application/pdf", uploadedAt: new Date("2025-05-28"), url: "/demo-documents/FAVN_Report_-_Coconut_Ruff.pdf" },
      { id: "cr-f8", name: "Desexing_Certificate_-_Coconut_Ruff.pdf", type: "application/pdf", uploadedAt: new Date("2013-08-06"), url: "/demo-documents/Desexing_Certificate_-_Coconut_Ruff.pdf" },
    ],
  },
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
