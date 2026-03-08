// This file is kept only for backward compatibility re-exports.
// All types and utilities have been moved to their canonical locations.
// TODO: Remove this file once all imports are updated.

export type { ExtractedMedicalData } from "@/types/extractedData";

export type SubmissionStatus = "new" | "in_review" | "completed";
export type ProcessingStatus = "idle" | "processing" | "complete" | "error";

export { getDaysUntilTravel, getUrgencyLevel } from "@/utils/submissionHelpers";
