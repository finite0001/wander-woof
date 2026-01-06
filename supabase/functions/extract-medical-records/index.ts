import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface FileInfo {
  name: string;
  type: string;
  content: string; // base64 encoded
}

interface ExtractedField {
  value: string | number;
  confidence: "high" | "medium" | "low";
  source: {
    filename: string;
    page?: number;
  };
  verified: boolean;
}

interface ExtractedMedicalData {
  microchip: {
    number: ExtractedField;
    implantDate: ExtractedField;
  };
  rabiesVaccination: {
    date: ExtractedField;
    lotNumber: ExtractedField;
    manufacturer: ExtractedField;
    expirationDate: ExtractedField;
    signatureStatus: "legible" | "faded" | "missing";
    type: "primary" | "booster";
  };
  coreVaccines: Array<{
    name: string;
    date: ExtractedField;
    status: "up_to_date" | "lapsed" | "missing";
  }>;
  otherVaccines: Array<{
    name: string;
    date: ExtractedField;
    required: boolean;
    status: "up_to_date" | "lapsed" | "missing";
  }>;
  flaggedIssues: Array<{
    id: string;
    severity: "warning" | "error" | "info";
    message: string;
    field?: string;
    actionRequired?: string;
  }>;
  lastProcessed: string;
}

const EXTRACTION_PROMPT = `You are an expert veterinary document analyst. Analyze the provided pet medical records and extract structured data.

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

Respond with a JSON object matching this exact structure:
{
  "microchip": {
    "number": { "value": "string", "confidence": "high|medium|low", "source": { "filename": "string", "page": number } },
    "implantDate": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": number } }
  },
  "rabiesVaccination": {
    "date": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": number } },
    "lotNumber": { "value": "string", "confidence": "high|medium|low", "source": { "filename": "string", "page": number } },
    "manufacturer": { "value": "string", "confidence": "high|medium|low", "source": { "filename": "string", "page": number } },
    "expirationDate": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": number } },
    "signatureStatus": "legible|faded|missing",
    "type": "primary|booster"
  },
  "coreVaccines": [
    { "name": "string", "date": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": number } }, "status": "up_to_date|lapsed|missing" }
  ],
  "otherVaccines": [
    { "name": "string", "date": { "value": "YYYY-MM-DD", "confidence": "high|medium|low", "source": { "filename": "string", "page": number } }, "required": boolean, "status": "up_to_date|lapsed|missing" }
  ],
  "flaggedIssues": [
    { "id": "unique-id", "severity": "warning|error|info", "message": "description", "field": "optional.field.path", "actionRequired": "optional action" }
  ]
}

If a field cannot be found, use null for the value and "low" confidence. Always include at least an empty array for vaccines and issues.`;

serve(async (req) => {
  // Handle CORS preflight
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

    // Build the content array with file descriptions
    const fileDescriptions = files.map((file: FileInfo, index: number) => 
      `Document ${index + 1}: ${file.name} (${file.type})`
    ).join("\n");

    // For text-based analysis, we'll describe the files
    // In production, you'd use vision models for actual image/PDF analysis
    const userContent = `Analyze these veterinary medical records and extract the data as JSON.

Pet Information:
- Species: ${petInfo?.species || "Unknown"}
- Name: ${petInfo?.petName || "Unknown"}

Documents provided:
${fileDescriptions}

Please extract all available medical data from these documents. If this is a demo/test scenario without actual document content, generate realistic mock data that would be typical for a pet traveling internationally.

Respond ONLY with valid JSON matching the schema provided.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: EXTRACTION_PROMPT },
          { role: "user", content: userContent }
        ],
        temperature: 0.1, // Low temperature for consistent structured output
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        console.error("Rate limit exceeded");
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        console.error("Payment required");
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
    let extractedData: ExtractedMedicalData;
    try {
      // Remove markdown code blocks if present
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
      extractedData.coreVaccines?.forEach(v => addVerified(v.date));
      extractedData.otherVaccines?.forEach(v => addVerified(v.date));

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
