import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { IntakeFormData, UploadedFile } from "@/types/intake";
import { ExtractedMedicalData } from "@/data/mockExtractedData";

export type SubmissionStatus = "new" | "in_review" | "completed";
export type ProcessingStatus = "idle" | "processing" | "complete" | "error";

export interface Submission {
  id: string;
  // Customer data
  petName: string;
  petSpecies: "Dog" | "Cat" | "Ferret";
  petBreed: string;
  dateOfBirth: Date;
  sex: "Male" | "Female";
  isNeutered: boolean;
  microchipNumber: string;
  microchipDate: Date;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  ownerAddress: string;
  destinationCountry: string;
  travelDate: Date;
  travelPurpose?: string;
  
  // Files
  uploadedFiles: {
    id: string;
    name: string;
    size: number;
    type: string;
    uploadedAt: Date;
  }[];
  
  // Status & metadata
  status: SubmissionStatus;
  processingStatus: ProcessingStatus;
  createdAt: Date;
  updatedAt: Date;
  
  // Susan's data
  notes: string[];
  extractedData?: ExtractedMedicalData;
}

interface SubmissionContextType {
  submissions: Submission[];
  addSubmission: (formData: IntakeFormData, files: UploadedFile[]) => Submission;
  updateSubmissionStatus: (id: string, status: SubmissionStatus) => void;
  updateProcessingStatus: (id: string, status: ProcessingStatus) => void;
  updateExtractedData: (id: string, data: ExtractedMedicalData) => void;
  addNote: (id: string, note: string) => void;
  getSubmission: (id: string) => Submission | undefined;
  deleteSubmission: (id: string) => void;
}

const SubmissionContext = createContext<SubmissionContextType | undefined>(undefined);

const STORAGE_KEY = "wanderwoof_submissions";

function generateSubmissionId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `WW-${timestamp}-${random}`.toUpperCase();
}

function serializeSubmission(sub: Submission): string {
  return JSON.stringify({
    ...sub,
    dateOfBirth: sub.dateOfBirth.toISOString(),
    microchipDate: sub.microchipDate.toISOString(),
    travelDate: sub.travelDate.toISOString(),
    createdAt: sub.createdAt.toISOString(),
    updatedAt: sub.updatedAt.toISOString(),
    uploadedFiles: sub.uploadedFiles.map(f => ({
      ...f,
      uploadedAt: f.uploadedAt.toISOString(),
    })),
  });
}

function deserializeSubmission(json: string): Submission {
  const data = JSON.parse(json);
  return {
    ...data,
    dateOfBirth: new Date(data.dateOfBirth),
    microchipDate: new Date(data.microchipDate),
    travelDate: new Date(data.travelDate),
    createdAt: new Date(data.createdAt),
    updatedAt: new Date(data.updatedAt),
    uploadedFiles: data.uploadedFiles.map((f: { uploadedAt: string }) => ({
      ...f,
      uploadedAt: new Date(f.uploadedAt),
    })),
  };
}

export function SubmissionProvider({ children }: { children: ReactNode }) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as string[];
        const loaded = parsed.map(deserializeSubmission);
        setSubmissions(loaded);
      }
    } catch (e) {
      console.error("Failed to load submissions from storage:", e);
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    try {
      const serialized = submissions.map(serializeSubmission);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    } catch (e) {
      console.error("Failed to save submissions to storage:", e);
    }
  }, [submissions]);

  const addSubmission = (formData: IntakeFormData, files: UploadedFile[]): Submission => {
    const now = new Date();
    const newSubmission: Submission = {
      id: generateSubmissionId(),
      petName: formData.petName,
      petSpecies: formData.species,
      petBreed: formData.breed,
      dateOfBirth: formData.dateOfBirth,
      sex: formData.sex,
      isNeutered: formData.isNeutered,
      microchipNumber: formData.microchipNumber,
      microchipDate: formData.microchipDate,
      ownerName: formData.ownerName,
      ownerEmail: formData.email,
      ownerPhone: formData.phone,
      ownerAddress: formData.address,
      destinationCountry: formData.destinationCountry,
      travelDate: formData.travelDate,
      travelPurpose: formData.travelPurpose,
      uploadedFiles: files.map(f => ({
        id: f.id,
        name: f.name,
        size: f.size,
        type: f.type,
        uploadedAt: now,
      })),
      status: "new",
      processingStatus: files.length > 0 ? "processing" : "idle",
      createdAt: now,
      updatedAt: now,
      notes: [],
    };

    setSubmissions(prev => [newSubmission, ...prev]);
    return newSubmission;
  };

  const updateSubmissionStatus = (id: string, status: SubmissionStatus) => {
    setSubmissions(prev =>
      prev.map(sub =>
        sub.id === id
          ? { ...sub, status, updatedAt: new Date() }
          : sub
      )
    );
  };

  const updateProcessingStatus = (id: string, processingStatus: ProcessingStatus) => {
    setSubmissions(prev =>
      prev.map(sub =>
        sub.id === id
          ? { ...sub, processingStatus, updatedAt: new Date() }
          : sub
      )
    );
  };

  const updateExtractedData = (id: string, extractedData: ExtractedMedicalData) => {
    setSubmissions(prev =>
      prev.map(sub =>
        sub.id === id
          ? { ...sub, extractedData, processingStatus: "complete" as ProcessingStatus, updatedAt: new Date() }
          : sub
      )
    );
  };

  const addNote = (id: string, note: string) => {
    setSubmissions(prev =>
      prev.map(sub =>
        sub.id === id
          ? { ...sub, notes: [...sub.notes, note], updatedAt: new Date() }
          : sub
      )
    );
  };

  const getSubmission = (id: string): Submission | undefined => {
    return submissions.find(sub => sub.id === id);
  };

  const deleteSubmission = (id: string) => {
    setSubmissions(prev => prev.filter(sub => sub.id !== id));
  };

  return (
    <SubmissionContext.Provider
      value={{
        submissions,
        addSubmission,
        updateSubmissionStatus,
        updateProcessingStatus,
        updateExtractedData,
        addNote,
        getSubmission,
        deleteSubmission,
      }}
    >
      {children}
    </SubmissionContext.Provider>
  );
}

export function useSubmissions() {
  const context = useContext(SubmissionContext);
  if (!context) {
    throw new Error("useSubmissions must be used within a SubmissionProvider");
  }
  return context;
}
