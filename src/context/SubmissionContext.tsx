import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { IntakeFormData, UploadedFile } from "@/types/intake";
import { ExtractedMedicalData } from "@/data/mockExtractedData";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { User } from "@supabase/supabase-js";

export type SubmissionStatus = "new" | "in_review" | "completed";
export type ProcessingStatus = "idle" | "processing" | "complete" | "error";

export interface Submission {
  id: string;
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
  uploadedFiles: {
    id: string;
    name: string;
    size: number;
    type: string;
    uploadedAt: Date;
    path?: string;
    url?: string;
  }[];
  status: SubmissionStatus;
  processingStatus: ProcessingStatus;
  createdAt: Date;
  updatedAt: Date;
  notes: string[];
  extractedData?: ExtractedMedicalData;
}

interface SubmissionContextType {
  submissions: Submission[];
  isLoading: boolean;
  addSubmission: (formData: IntakeFormData, files: UploadedFile[]) => Promise<Submission>;
  updateSubmissionStatus: (id: string, status: SubmissionStatus) => Promise<void>;
  updateProcessingStatus: (id: string, status: ProcessingStatus) => Promise<void>;
  updateExtractedData: (id: string, data: ExtractedMedicalData) => Promise<void>;
  addNote: (id: string, note: string) => Promise<void>;
  getSubmission: (id: string) => Submission | undefined;
  deleteSubmission: (id: string) => Promise<void>;
  refreshSubmissions: () => Promise<void>;
  reExtractData: (id: string) => Promise<void>;
}

const SubmissionContext = createContext<SubmissionContextType | undefined>(undefined);

function generateSubmissionId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `WW-${timestamp}-${random}`.toUpperCase();
}

// Convert database row to Submission type
function dbRowToSubmission(row: any): Submission {
  return {
    id: row.id,
    petName: row.pet_name,
    petSpecies: row.pet_species as "Dog" | "Cat" | "Ferret",
    petBreed: row.pet_breed,
    dateOfBirth: new Date(row.date_of_birth),
    sex: row.sex as "Male" | "Female",
    isNeutered: row.is_neutered,
    microchipNumber: row.microchip_number,
    microchipDate: new Date(row.microchip_date),
    ownerName: row.owner_name,
    ownerEmail: row.owner_email,
    ownerPhone: row.owner_phone,
    ownerAddress: row.owner_address,
    destinationCountry: row.destination_country,
    travelDate: new Date(row.travel_date),
    travelPurpose: row.travel_purpose,
    uploadedFiles: (row.uploaded_files || []).map((f: any) => ({
      ...f,
      uploadedAt: new Date(f.uploadedAt),
    })),
    status: row.status as SubmissionStatus,
    processingStatus: row.processing_status as ProcessingStatus,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
    notes: row.notes || [],
    extractedData: row.extracted_data ? {
      ...row.extracted_data,
      lastProcessed: new Date(row.extracted_data.lastProcessed),
    } : undefined,
  };
}

export function SubmissionProvider({ children }: { children: ReactNode }) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Listen for auth changes
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setCurrentUser(session?.user ?? null);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load submissions from database
  const refreshSubmissions = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Failed to load submissions:", error);
        toast.error("Failed to load submissions");
        return;
      }

      const loaded = (data || []).map(dbRowToSubmission);
      setSubmissions(loaded);
    } catch (e) {
      console.error("Failed to load submissions:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load on mount and when user changes
  useEffect(() => {
    refreshSubmissions();
  }, [refreshSubmissions, currentUser]);

  const addSubmission = async (formData: IntakeFormData, files: UploadedFile[]): Promise<Submission> => {
    const now = new Date();
    const id = generateSubmissionId();
    
    const uploadedFilesData = files.map(f => ({
      id: f.id,
      name: f.name,
      size: f.size,
      type: f.type,
      uploadedAt: now.toISOString(),
      path: f.path,
      url: f.url,
    }));

    const dbRow = {
      id,
      pet_name: formData.petName,
      pet_species: formData.species,
      pet_breed: formData.breed,
      date_of_birth: formData.dateOfBirth.toISOString(),
      sex: formData.sex,
      is_neutered: formData.isNeutered,
      microchip_number: formData.microchipNumber,
      microchip_date: formData.microchipDate.toISOString(),
      owner_name: formData.ownerName,
      owner_email: formData.email,
      owner_phone: formData.phone,
      owner_address: formData.originAddress,
      destination_country: formData.destinationCountry,
      travel_date: formData.travelDate.toISOString(),
      travel_purpose: formData.travelPurpose || null,
      uploaded_files: uploadedFilesData,
      status: 'new' as const,
      processing_status: files.length > 0 ? 'processing' as const : 'idle' as const,
      notes: [],
      owner_user_id: currentUser?.id || null,
    };

    const { error } = await supabase
      .from('submissions')
      .insert(dbRow);

    if (error) {
      console.error("Failed to create submission:", error);
      throw new Error("Failed to create submission");
    }

    const newSubmission: Submission = {
      id,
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
      ownerAddress: formData.originAddress,
      destinationCountry: formData.destinationCountry,
      travelDate: formData.travelDate,
      travelPurpose: formData.travelPurpose,
      uploadedFiles: uploadedFilesData.map(f => ({
        ...f,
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

  const updateSubmissionStatus = async (id: string, status: SubmissionStatus) => {
    const { error } = await supabase
      .from('submissions')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.error("Failed to update status:", error);
      toast.error("Failed to update status");
      return;
    }

    setSubmissions(prev =>
      prev.map(sub =>
        sub.id === id
          ? { ...sub, status, updatedAt: new Date() }
          : sub
      )
    );
  };

  const updateProcessingStatus = async (id: string, processingStatus: ProcessingStatus) => {
    const { error } = await supabase
      .from('submissions')
      .update({ processing_status: processingStatus })
      .eq('id', id);

    if (error) {
      console.error("Failed to update processing status:", error);
      return;
    }

    setSubmissions(prev =>
      prev.map(sub =>
        sub.id === id
          ? { ...sub, processingStatus, updatedAt: new Date() }
          : sub
      )
    );
  };

  const updateExtractedData = async (id: string, extractedData: ExtractedMedicalData) => {
    // Serialize for JSON storage - cast to any to bypass strict typing
    const serializedData = JSON.parse(JSON.stringify({
      ...extractedData,
      lastProcessed: extractedData.lastProcessed instanceof Date 
        ? extractedData.lastProcessed.toISOString() 
        : extractedData.lastProcessed,
    }));

    const { error } = await supabase
      .from('submissions')
      .update({ 
        extracted_data: serializedData,
        processing_status: 'complete' 
      })
      .eq('id', id);

    if (error) {
      console.error("Failed to update extracted data:", error);
      toast.error("Failed to save extracted data");
      return;
    }

    setSubmissions(prev =>
      prev.map(sub =>
        sub.id === id
          ? { ...sub, extractedData, processingStatus: "complete", updatedAt: new Date() }
          : sub
      )
    );
  };

  const addNote = async (id: string, note: string) => {
    const submission = submissions.find(s => s.id === id);
    if (!submission) return;

    const newNotes = [...submission.notes, note];

    const { error } = await supabase
      .from('submissions')
      .update({ notes: newNotes })
      .eq('id', id);

    if (error) {
      console.error("Failed to add note:", error);
      toast.error("Failed to add note");
      return;
    }

    setSubmissions(prev =>
      prev.map(sub =>
        sub.id === id
          ? { ...sub, notes: newNotes, updatedAt: new Date() }
          : sub
      )
    );
  };

  const getSubmission = (id: string): Submission | undefined => {
    return submissions.find(sub => sub.id === id);
  };

  const deleteSubmission = async (id: string) => {
    const { error } = await supabase
      .from('submissions')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Failed to delete submission:", error);
      toast.error("Failed to delete submission");
      return;
    }

    setSubmissions(prev => prev.filter(sub => sub.id !== id));
    toast.success("Submission deleted");
  };

  const reExtractData = async (id: string) => {
    const submission = submissions.find(s => s.id === id);
    if (!submission || !submission.uploadedFiles?.length) {
      toast.error("No files available for re-extraction");
      return;
    }

    // Set processing status
    await updateProcessingStatus(id, "processing");

    try {
      const { parseMedicalRecords } = await import("@/utils/aiExtraction");

      const filesToProcess = submission.uploadedFiles.map(f => ({
        id: f.id,
        name: f.name,
        size: f.size,
        type: f.type,
        path: f.path,
        url: f.url,
        file: null as unknown as File,
      }));

      const extractedData = await parseMedicalRecords(filesToProcess, {
        petName: submission.petName,
        species: submission.petSpecies,
      });

      await updateExtractedData(id, extractedData);
      toast.success("Re-extraction complete");
    } catch (error) {
      console.error("Re-extraction failed:", error);
      await updateProcessingStatus(id, "error");
      toast.error("Re-extraction failed");
    }
  };

  return (
    <SubmissionContext.Provider
      value={{
        submissions,
        isLoading,
        addSubmission,
        updateSubmissionStatus,
        updateProcessingStatus,
        updateExtractedData,
        addNote,
        getSubmission,
        deleteSubmission,
        refreshSubmissions,
        reExtractData,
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
