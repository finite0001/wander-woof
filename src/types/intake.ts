import { z } from "zod";

export const DESTINATION_COUNTRIES = [
  "Australia",
  "Austria",
  "Belgium",
  "Canada",
  "China",
  "Costa Rica",
  "Denmark",
  "Finland",
  "France",
  "Germany",
  "Greece",
  "Hong Kong",
  "Ireland",
  "Israel",
  "Italy",
  "Japan",
  "Mexico",
  "Netherlands",
  "New Zealand",
  "Norway",
  "Philippines",
  "Portugal",
  "Singapore",
  "South Africa",
  "South Korea",
  "Spain",
  "Sweden",
  "Switzerland",
  "Taiwan",
  "Thailand",
  "United Arab Emirates",
  "United Kingdom",
] as const;

export const TRAVEL_PURPOSES = ["Relocation", "Vacation", "Other"] as const;

export const TRAVEL_MODES = ["Air", "Ground", "Sea"] as const;

export const TRAVEL_TYPES = ["cabin", "cargo", "checked_baggage"] as const;

export const petInfoSchema = z.object({
  petName: z.string().min(1, "Pet name is required").max(50, "Pet name must be less than 50 characters"),
  species: z.enum(["Dog", "Cat", "Ferret"], { required_error: "Please select a species" }),
  breed: z.string().min(1, "Breed is required").max(50, "Breed must be less than 50 characters"),
  dateOfBirth: z.date({ required_error: "Date of birth is required" }),
  sex: z.enum(["Male", "Female"], { required_error: "Please select sex" }),
  isNeutered: z.boolean(),
  microchipNumber: z
    .string()
    .min(1, "Microchip number is required")
    .regex(/^\d{15}$/, "Microchip must be exactly 15 digits"),
  microchipDate: z.date({ required_error: "Microchip implant date is required" }),
});

export const ownerInfoSchema = z.object({
  ownerName: z.string().min(1, "Owner name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^[\d\s\-\+\(\)]+$/, "Please enter a valid phone number")
    .min(10, "Phone number must be at least 10 digits"),
  originAddress: z.string().min(1, "Origin address is required").max(500, "Address must be less than 500 characters"),
});

export const travelDetailsSchema = z.object({
  destinationCountry: z.enum(DESTINATION_COUNTRIES, { required_error: "Please select a destination country" }),
  destinationAddress: z.string().min(1, "Destination address is required").max(500, "Address must be less than 500 characters"),
  travelDate: z
    .date({ required_error: "Travel date is required" })
    .refine((date) => date > new Date(), "Travel date must be in the future"),
  travelPurpose: z.enum(TRAVEL_PURPOSES).optional(),
  travelMode: z.enum(TRAVEL_MODES, { required_error: "Please select travel mode" }),
  isDirectFlight: z.boolean().default(true),
  // Travel logistics
  departureAirport: z.string().max(100, "Airport code must be less than 100 characters").optional(),
  arrivalAirport: z.string().max(100, "Airport code must be less than 100 characters").optional(),
  airline: z.string().max(100, "Airline name must be less than 100 characters").optional(),
  travelType: z.enum(TRAVEL_TYPES).optional(),
});

export const intakeFormSchema = petInfoSchema.merge(ownerInfoSchema).merge(travelDetailsSchema);

export type PetInfo = z.infer<typeof petInfoSchema>;
export type OwnerInfo = z.infer<typeof ownerInfoSchema>;
export type TravelDetails = z.infer<typeof travelDetailsSchema>;
export type IntakeFormData = z.infer<typeof intakeFormSchema>;

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  file?: File; // Optional - only present before upload
  path?: string; // Storage path - present after upload
  url?: string; // Signed URL - present after upload
}
