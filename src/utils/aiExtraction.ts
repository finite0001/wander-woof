import { supabase } from "@/integrations/supabase/client";
import { ExtractedMedicalData } from "@/data/mockExtractedData";
import { UploadedFile } from "@/types/intake";
import { downloadFileAsBase64 } from "@/utils/storageService";

interface FileInfo {
  name: string;
  type: string;
  content: string;
}

interface PetInfo {
  petName?: string;
  species?: string;
}

/**
 * Convert a File to base64 string (fallback for files not yet in storage)
 */
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
      const base64 = result.split(',')[1] || result;
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Parse medical records using AI to extract structured data
 */
export async function parseMedicalRecords(
  files: UploadedFile[],
  petInfo?: PetInfo
): Promise<ExtractedMedicalData> {
  console.log(`Starting AI extraction for ${files.length} files...`);

  // Convert files to the format expected by the edge function
  const fileInfos: FileInfo[] = await Promise.all(
    files.map(async (uploadedFile) => {
      try {
        let content: string;
        
        // If file is in storage, download from there
        if (uploadedFile.path) {
          content = await downloadFileAsBase64(uploadedFile.path);
        } else if (uploadedFile.file) {
          // Fallback to local file if available
          content = await fileToBase64(uploadedFile.file);
        } else {
          console.warn(`No content source for file ${uploadedFile.name}`);
          content = "";
        }
        
        return {
          name: uploadedFile.name,
          type: uploadedFile.type,
          content,
        };
      } catch (error) {
        console.error(`Failed to read file ${uploadedFile.name}:`, error);
        return {
          name: uploadedFile.name,
          type: uploadedFile.type,
          content: "",
        };
      }
    })
  );

  // Call the edge function
  const { data, error } = await supabase.functions.invoke('extract-medical-records', {
    body: {
      files: fileInfos,
      petInfo: petInfo || {},
    },
  });

  if (error) {
    console.error("Edge function error:", error);
    throw new Error(error.message || "Failed to extract medical records");
  }

  if (!data) {
    throw new Error("No data returned from extraction");
  }

  // Convert lastProcessed string back to Date if needed
  const extractedData: ExtractedMedicalData = {
    ...data,
    lastProcessed: new Date(data.lastProcessed || new Date()),
  };

  console.log("AI extraction complete:", {
    microchip: extractedData.microchip?.number?.value || "not found",
    rabiesDate: extractedData.rabiesVaccination?.date?.value || "not found",
    issues: extractedData.flaggedIssues?.length || 0,
  });

  return extractedData;
}

// Re-export the type for convenience
export type { ExtractedMedicalData };
