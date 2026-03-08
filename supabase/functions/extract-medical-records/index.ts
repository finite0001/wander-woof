import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface FileInfo {
  name: string;
  type: string;
  content: string; // base64 encoded
}

const EXTRACTION_PROMPT = `You are an expert veterinary document analyst. Analyze the provided pet medical record documents and extract structured data.

IMPORTANT: You are receiving the actual document files as images. Read them carefully and extract real data from them.

Extract the following information if present:

1. **Microchip Information**:
   - 15-digit microchip number
   - Implant date

2. **Rabies Vaccination**:
   - Vaccination date
   - Lot number
   - Manufacturer/product name
   - Expiration date
   - Whether signature is legible, faded, or missing
   - Whether this is a primary vaccination or booster

3. **Core Vaccines** (DHPP for dogs, FVRCP for cats):
   - Vaccine name
   - Date administered
   - Current status

4. **Other Vaccines** (Bordetella, Leptospirosis, etc.):
   - Vaccine name
   - Date administered
   - Whether required

5. **Flagged Issues**:
   - Any missing required information
   - Expired vaccinations
   - Illegible signatures
   - Data inconsistencies
   - Dates that don't make sense

For each extracted field, provide a confidence level:
- "high": Clearly readable, unambiguous
- "medium": Partially readable or requires interpretation
- "low": Unclear, estimated, or inferred

Respond ONLY with valid JSON (no markdown code blocks) matching this exact structure:
{
  "microchip": {
    "number": { "value": "string", "confidence": "high|medium|low", "source": { "filename": "string", "page": 1 } },
    "implantDate": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": 1 } }
  },
  "rabiesVaccination": {
    "date": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": 1 } },
    "lotNumber": { "value": "string", "confidence": "high|medium|low", "source": { "filename": "string", "page": 1 } },
    "manufacturer": { "value": "string", "confidence": "high|medium|low", "source": { "filename": "string", "page": 1 } },
    "expirationDate": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": 1 } },
    "signatureStatus": "legible|faded|missing",
    "type": "primary|booster"
  },
  "coreVaccines": [
    { "name": "string", "date": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": 1 } }, "status": "up_to_date|lapsed|missing" }
  ],
  "otherVaccines": [
    { "name": "string", "date": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": 1 } }, "required": false, "status": "up_to_date|lapsed|missing" }
  ],
  "flaggedIssues": [
    { "id": "unique-id", "severity": "warning|error|info", "message": "description", "field": "optional.field.path", "actionRequired": "optional action" }
  ]
}

If a field cannot be found in any document, use null for the value and "low" confidence.`;

function getMimeType(fileType: string, fileName: string): string {
  if (fileType.startsWith("image/")) return fileType;
  if (fileType === "application/pdf") return "application/pdf";
  // Infer from extension
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "application/pdf";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return "application/octet-stream";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { files, petInfo } = await req.json();
    
    if (!files || !Array.isArray(files) || files.length === 0) {
      return new Response(
        JSON.stringify({ error: "No files provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Processing ${files.length} files for medical record extraction`);

    // Build multimodal content parts for vision model
    const contentParts: any[] = [];

    // Add text context first
    contentParts.push({
      type: "text",
      text: `Analyze these veterinary medical records and extract data as JSON.\n\nPet Information:\n- Species: ${petInfo?.species || "Unknown"}\n- Name: ${petInfo?.petName || "Unknown"}\n\nDocuments provided:\n${files.map((f: FileInfo, i: number) => `${i + 1}. ${f.name} (${f.type})`).join("\n")}\n\nExtract all available medical data from these documents. Respond ONLY with valid JSON.`,
    });

    // Add each file as an inline image/document part
    for (const file of files as FileInfo[]) {
      if (file.content && file.content.length > 0) {
        const mimeType = getMimeType(file.type, file.name);
        contentParts.push({
          type: "image_url",
          image_url: {
            url: `data:${mimeType};base64,${file.content}`,
          },
        });
        console.log(`Added file: ${file.name} (${mimeType}, ${Math.round(file.content.length / 1024)}KB base64)`);
      } else {
        console.warn(`Skipping file ${file.name}: no content`);
      }
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages: [
          { role: "system", content: EXTRACTION_PROMPT },
          { role: "user", content: contentParts }
        ],
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI processing failed" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      console.error("No content in AI response");
      return new Response(
        JSON.stringify({ error: "No response from AI" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("AI response received, parsing JSON...");

    // Parse the JSON response, handling potential markdown code blocks
    let extractedData: any;
    try {
      let jsonStr = content.trim();
      if (jsonStr.startsWith("```json")) {
        jsonStr = jsonStr.slice(7);
      } else if (jsonStr.startsWith("```")) {
        jsonStr = jsonStr.slice(3);
      }
      if (jsonStr.endsWith("```")) {
        jsonStr = jsonStr.slice(0, -3);
      }
      jsonStr = jsonStr.trim();

      extractedData = JSON.parse(jsonStr);
      
      // Add metadata
      extractedData.lastProcessed = new Date().toISOString();
      
      // Ensure all fields have verified: false
      const addVerified = (field: any) => {
        if (field && typeof field === 'object' && 'value' in field) {
          field.verified = false;
        }
      };
      
      addVerified(extractedData.microchip?.number);
      addVerified(extractedData.microchip?.implantDate);
      addVerified(extractedData.rabiesVaccination?.date);
      addVerified(extractedData.rabiesVaccination?.lotNumber);
      addVerified(extractedData.rabiesVaccination?.manufacturer);
      addVerified(extractedData.rabiesVaccination?.expirationDate);
      extractedData.coreVaccines?.forEach((v: any) => addVerified(v.date));
      extractedData.otherVaccines?.forEach((v: any) => addVerified(v.date));

    } catch (parseError) {
      console.error("Failed to parse AI response as JSON:", parseError, content);
      return new Response(
        JSON.stringify({ error: "Failed to parse extraction results" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Extraction complete:", {
      microchip: extractedData.microchip?.number?.value || "not found",
      rabiesDate: extractedData.rabiesVaccination?.date?.value || "not found",
      issues: extractedData.flaggedIssues?.length || 0,
    });

    return new Response(
      JSON.stringify(extractedData),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Extraction error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
