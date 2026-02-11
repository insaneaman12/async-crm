import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Person {
  id: string;
  name: string;
  tone: string;
  relationship_stage: string;
}

interface Moment {
  id: string;
  type: string;
  created_at: string;
  meta: Record<string, unknown>;
}

interface Consideration {
  id: string;
  created_at: string;
  resolved_at: string | null;
}

// Pause logic thresholds (in days)
const PAUSE_THRESHOLDS = {
  MIN_DAYS_SINCE_INTERACTION: 3,
  FIRST_VISIT_COOLDOWN: 5,
  CONSIDERATION_COOLDOWN: 7,
  RESERVED_SILENCE_THRESHOLD: 14,
};

function daysSince(date: string): number {
  const then = new Date(date);
  const now = new Date();
  return Math.floor((now.getTime() - then.getTime()) / (1000 * 60 * 60 * 24));
}

function shouldPause(
  person: Person,
  moments: Moment[],
  recentConsiderations: Consideration[]
): { pause: boolean; reason?: string } {
  if (moments.length === 0) {
    return { pause: false };
  }

  const lastMoment = moments[0];
  const daysSinceLastMoment = daysSince(lastMoment.created_at);

  // Rule 1: < 3 days since last meaningful interaction
  if (daysSinceLastMoment < PAUSE_THRESHOLDS.MIN_DAYS_SINCE_INTERACTION) {
    return { pause: true, reason: "recent_interaction" };
  }

  // Rule 2: Previous message unanswered (message_sent after last message_received)
  const lastSent = moments.find((m) => m.type === "message_sent");
  const lastReceived = moments.find((m) => m.type === "message_received");
  if (lastSent && (!lastReceived || new Date(lastSent.created_at) > new Date(lastReceived.created_at))) {
    return { pause: true, reason: "awaiting_response" };
  }

  // Rule 3: First visit too recent
  if (person.relationship_stage === "first_visit") {
    const visitMoment = moments.find((m) => m.type === "visit");
    if (visitMoment && daysSince(visitMoment.created_at) < PAUSE_THRESHOLDS.FIRST_VISIT_COOLDOWN) {
      return { pause: true, reason: "first_visit_cooldown" };
    }
  }

  // Rule 4: Reserved tone + long silence => prefer wait unless explicit signal
  if (person.tone === "reserved" && daysSinceLastMoment > PAUSE_THRESHOLDS.RESERVED_SILENCE_THRESHOLD) {
    const hasExplicitSignal = moments.some(
      (m) => m.type === "message_received" && daysSince(m.created_at) < 7
    );
    if (!hasExplicitSignal) {
      return { pause: true, reason: "reserved_silence" };
    }
  }

  // Rule 5: Avoid repeated nudges (consideration created in last 7 days)
  const recentUnresolved = recentConsiderations.find(
    (c) => !c.resolved_at && daysSince(c.created_at) < PAUSE_THRESHOLDS.CONSIDERATION_COOLDOWN
  );
  if (recentUnresolved) {
    return { pause: true, reason: "recent_consideration_exists" };
  }

  return { pause: false };
}

function detectFriction(person: Person, moments: Moment[]): { type: string; intent: string } | null {
  if (moments.length === 0) {
    return { type: "no_contact", intent: "orient" };
  }

  const daysSinceLastMoment = daysSince(moments[0].created_at);

  // Prospect with no recent activity
  if (person.relationship_stage === "prospect" && daysSinceLastMoment > 7) {
    return { type: "prospect_silence", intent: "invite_low_stakes" };
  }

  // First visit, some time passed
  if (person.relationship_stage === "first_visit" && daysSinceLastMoment > 5) {
    return { type: "post_first_visit", intent: "reassure" };
  }

  // Familiar but fading
  if (person.relationship_stage === "familiar" && daysSinceLastMoment > 14) {
    return { type: "familiar_fade", intent: "invite_experience" };
  }

  // Member going quiet
  if (person.relationship_stage === "member" && daysSinceLastMoment > 21) {
    return { type: "member_dormant", intent: "deepen" };
  }

  // General silence
  if (daysSinceLastMoment > 10) {
    return { type: "general_silence", intent: "orient" };
  }

  return null;
}

function generateDraftMessage(
  person: Person,
  intent: string,
  templates: Array<{ intent: string; tone: string; template: string }>
): string {
  const template = templates.find((t) => t.intent === intent && t.tone === person.tone);
  if (template) {
    return template.template.replace("{name}", person.name);
  }
  // Fallback
  return `Hey ${person.name}, just checking in to see how things are going.`;
}

function generateSuggestion(friction: { type: string; intent: string }, person: Person): string {
  const suggestions: Record<string, string> = {
    no_contact: `Reach out to ${person.name} for the first time`,
    prospect_silence: `${person.name} might be ready for a gentle invite`,
    post_first_visit: `Follow up with ${person.name} after their first visit`,
    familiar_fade: `${person.name} hasn't been around lately—consider an invite`,
    member_dormant: `Check in with ${person.name}—they've been quiet`,
    general_silence: `It's been a while since you connected with ${person.name}`,
  };
  return suggestions[friction.type] || `Consider reaching out to ${person.name}`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { person_id } = await req.json();

    if (!person_id) {
      return new Response(JSON.stringify({ error: "person_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch person
    const { data: person, error: personError } = await supabase
      .from("people")
      .select("*")
      .eq("id", person_id)
      .single();

    if (personError || !person) {
      return new Response(JSON.stringify({ error: "Person not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch recent moments
    const { data: moments } = await supabase
      .from("moments")
      .select("*")
      .eq("person_id", person_id)
      .order("created_at", { ascending: false })
      .limit(20);

    // Fetch recent considerations
    const { data: considerations } = await supabase
      .from("considerations")
      .select("*")
      .eq("person_id", person_id)
      .order("created_at", { ascending: false })
      .limit(5);

    // Fetch templates
    const { data: templates } = await supabase.from("response_templates").select("*");

    // Check pause logic
    const pauseCheck = shouldPause(person, moments || [], considerations || []);
    if (pauseCheck.pause) {
      return new Response(
        JSON.stringify({
          created: false,
          reason: pauseCheck.reason,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Detect friction
    const friction = detectFriction(person, moments || []);
    if (!friction) {
      return new Response(
        JSON.stringify({
          created: false,
          reason: "no_friction_detected",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Generate draft message
    const draftMessage = generateDraftMessage(person, friction.intent, templates || []);
    const suggestion = generateSuggestion(friction, person);

    // Create consideration
    const { data: newConsideration, error: insertError } = await supabase
      .from("considerations")
      .insert({
        person_id,
        suggestion,
        intent: friction.intent,
        friction_type: friction.type,
        draft_message: draftMessage,
        action: "message",
      })
      .select()
      .single();

    if (insertError) {
      return new Response(JSON.stringify({ error: insertError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        created: true,
        consideration: newConsideration,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
