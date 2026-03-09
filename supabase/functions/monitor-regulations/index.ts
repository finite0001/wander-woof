import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// SHA-256 hash for reliable content comparison
async function hashContent(content: string): Promise<string> {
  const data = new TextEncoder().encode(content);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Auth check: if Authorization header present, verify caller is admin
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
      const userClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(
        authHeader.replace("Bearer ", "")
      );
      if (claimsError || !claimsData?.claims?.sub) {
        return new Response(
          JSON.stringify({ success: false, error: "Unauthorized" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const userId = claimsData.claims.sub;
      const serviceClient = createClient(supabaseUrl, supabaseServiceKey);
      const { data: roleData } = await serviceClient
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      if (!roleData) {
        return new Response(
          JSON.stringify({ success: false, error: "Admin access required" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }
    // If no auth header, allow (service-role / cron invocations)
    const firecrawlApiKey = Deno.env.get("FIRECRAWL_API_KEY");
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");

    if (!firecrawlApiKey) {
      return new Response(
        JSON.stringify({ success: false, error: "Firecrawl connector not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { sourceId } = await req.json().catch(() => ({}));

    // Get sources to check
    let query = supabase.from("regulation_sources").select("*").eq("is_active", true);
    if (sourceId) {
      query = query.eq("id", sourceId);
    }
    
    const { data: sources, error: fetchError } = await query;
    
    if (fetchError) {
      throw new Error(`Failed to fetch sources: ${fetchError.message}`);
    }

    if (!sources || sources.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No sources to check" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const results = [];

    for (const source of sources) {
      try {
        console.log(`Scraping: ${source.url}`);

        const scrapeResponse = await fetch("https://api.firecrawl.dev/v1/scrape", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${firecrawlApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: source.url,
            formats: ["markdown"],
            onlyMainContent: true,
          }),
        });

        const scrapeData = await scrapeResponse.json();
        
        if (!scrapeResponse.ok || !scrapeData.success) {
          console.error(`Failed to scrape ${source.url}:`, scrapeData);
          results.push({ source: source.title, status: "error", error: "Scrape failed" });
          continue;
        }

        const content = scrapeData.data?.markdown || scrapeData.markdown || "";
        const newHash = await hashContent(content);

        // Check if content has changed
        if (source.last_content_hash && source.last_content_hash !== newHash) {
          console.log(`Change detected for ${source.title}`);

          let changeSummary = "Content has changed - manual review recommended";
          let changeDetails = "";

          if (lovableApiKey) {
            try {
              const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
                method: "POST",
                headers: {
                  "Authorization": `Bearer ${lovableApiKey}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  model: "google/gemini-2.5-flash",
                  messages: [
                    {
                      role: "system",
                      content: "You are an expert at analyzing pet travel regulations. Summarize the key requirements from this page in 2-3 sentences. Focus on vaccination requirements, documentation needed, timing restrictions, and any recent changes."
                    },
                    {
                      role: "user", 
                      content: `Analyze this pet travel regulation page for ${source.country}:\n\n${content.substring(0, 8000)}`
                    }
                  ],
                }),
              });

              if (aiResponse.ok) {
                const aiData = await aiResponse.json();
                changeSummary = aiData.choices?.[0]?.message?.content || changeSummary;
                changeDetails = content.substring(0, 2000);
              } else {
                console.error("AI summarization failed:", aiResponse.status, await aiResponse.text());
              }
            } catch (aiError) {
              console.error("AI summarization failed:", aiError);
            }
          }

          const { error: insertError } = await supabase.from("regulation_changes").insert({
            source_id: source.id,
            previous_hash: source.last_content_hash,
            new_hash: newHash,
            change_summary: changeSummary,
            change_details: changeDetails,
          });

          if (insertError) {
            console.error("Failed to insert change:", insertError);
          }

          results.push({ source: source.title, status: "changed", summary: changeSummary });
        } else {
          results.push({ source: source.title, status: "unchanged" });
        }

        // Update the source with latest scrape info
        const { error: updateError } = await supabase
          .from("regulation_sources")
          .update({
            last_scraped_at: new Date().toISOString(),
            last_content_hash: newHash,
            last_content_summary: content.substring(0, 500),
          })
          .eq("id", source.id);

        if (updateError) {
          console.error("Failed to update source:", updateError);
        }

      } catch (sourceError) {
        console.error(`Error processing ${source.title}:`, sourceError);
        results.push({ 
          source: source.title, 
          status: "error", 
          error: sourceError instanceof Error ? sourceError.message : "Unknown error" 
        });
      }
    }

    return new Response(
      JSON.stringify({ success: true, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Monitor error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
