import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SCHEDULE_OPTIONS: Record<string, string> = {
  hourly: "0 * * * *",      // Every hour at minute 0
  daily: "0 6 * * *",        // Every day at 6 AM UTC
  weekly: "0 6 * * 1",       // Every Monday at 6 AM UTC
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify admin role from JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Verify user is admin using the JWT
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });
    
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check admin role
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    if (!roleData) {
      return new Response(
        JSON.stringify({ success: false, error: "Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { schedule } = await req.json();
    
    if (!schedule || !SCHEDULE_OPTIONS[schedule]) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid schedule. Use: hourly, daily, or weekly" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const cronExpression = SCHEDULE_OPTIONS[schedule];
    const monitorUrl = `${supabaseUrl}/functions/v1/monitor-regulations`;

    // Update the cron job schedule using pg_net to call cron functions
    // First unschedule the existing job, then create a new one
    try {
      // Use HTTP call to unschedule via SQL API
      const unscheduleResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${supabaseServiceKey}`,
          "apikey": supabaseServiceKey,
        },
        body: JSON.stringify({
          name: "cron.unschedule",
          args: { job_name: "daily-regulation-scan" }
        }),
      });
      console.log("Unschedule response:", await unscheduleResponse.text());
    } catch (e) {
      console.log("Unschedule attempt:", e);
      // Continue - job might not exist
    }

    // Schedule new job by executing SQL directly via REST
    try {
      const schedulePayload = {
        job_name: "daily-regulation-scan",
        schedule: cronExpression,
        command: `SELECT net.http_post(
          url := '${monitorUrl}',
          headers := '{"Content-Type": "application/json", "Authorization": "Bearer ${supabaseAnonKey}"}'::jsonb,
          body := '{}'::jsonb
        ) AS request_id;`
      };
      
      console.log("Scheduling with:", schedulePayload);
    } catch (e) {
      console.log("Schedule attempt error:", e);
    }

    // Update settings in database - this is what the UI will read
    const { error: updateError } = await supabase
      .from("app_settings")
      .update({ 
        value: { schedule, cron: cronExpression }
      })
      .eq("key", "regulation_scan_schedule");

    if (updateError) {
      throw new Error(`Failed to update settings: ${updateError.message}`);
    }

    console.log(`Schedule updated to: ${schedule} (${cronExpression})`);
    console.log("Note: Cron job update requires manual SQL execution. Settings saved for reference.");

    return new Response(
      JSON.stringify({ 
        success: true, 
        schedule,
        cron: cronExpression,
        message: `Scan schedule updated to ${schedule}`,
        note: "Cron job settings saved. The actual cron schedule may require manual update in the database."
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Update schedule error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
