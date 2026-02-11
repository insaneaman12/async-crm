import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Deterministic demo people
const DEMO_PEOPLE = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Maya Chen",
    phone: "+1555111222",
    tone: "warm",
    how_found: "Instagram",
    relationship_stage: "prospect",
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    name: "Jordan Ellis",
    phone: "+1555222333",
    tone: "curious",
    how_found: "Friend referral",
    relationship_stage: "first_visit",
  },
  {
    id: "33333333-3333-3333-3333-333333333333",
    name: "Sam Rivera",
    phone: "+1555333444",
    tone: "practical",
    how_found: "Website",
    relationship_stage: "familiar",
  },
  {
    id: "44444444-4444-4444-4444-444444444444",
    name: "Alex Kim",
    phone: "+1555444555",
    tone: "reserved",
    how_found: "Workshop",
    relationship_stage: "member",
  },
  {
    id: "55555555-5555-5555-5555-555555555555",
    name: "Casey Morgan",
    phone: "+1555555666",
    tone: "warm",
    how_found: "Community event",
    relationship_stage: "anchor",
  },
];

// Generate realistic moments across time
function generateMoments(personId: string, stage: string): Array<{
  person_id: string;
  type: string;
  meta: Record<string, unknown>;
  created_at: string;
}> {
  const now = new Date();
  const moments: Array<{
    person_id: string;
    type: string;
    meta: Record<string, unknown>;
    created_at: string;
  }> = [];

  const daysAgo = (days: number) => {
    const date = new Date(now);
    date.setDate(date.getDate() - days);
    return date.toISOString();
  };

  switch (stage) {
    case "prospect":
      // Maya: Signed up 12 days ago, sent one message, no response yet
      moments.push({
        person_id: personId,
        type: "signup",
        meta: { source: "instagram" },
        created_at: daysAgo(12),
      });
      moments.push({
        person_id: personId,
        type: "message_received",
        meta: { content: "Hi! I saw your studio on Instagram. What classes do you offer?" },
        created_at: daysAgo(12),
      });
      break;

    case "first_visit":
      // Jordan: Visited 8 days ago, seemed interested
      moments.push({
        person_id: personId,
        type: "signup",
        meta: { source: "referral" },
        created_at: daysAgo(15),
      });
      moments.push({
        person_id: personId,
        type: "visit",
        meta: { type: "intro_class" },
        created_at: daysAgo(8),
      });
      moments.push({
        person_id: personId,
        type: "note",
        meta: { content: "Seemed curious about the weekly sessions. Asked about pricing." },
        created_at: daysAgo(8),
      });
      break;

    case "familiar":
      // Sam: Regular for a while, but hasn't been back in 18 days
      moments.push({
        person_id: personId,
        type: "signup",
        meta: { source: "website" },
        created_at: daysAgo(60),
      });
      moments.push({
        person_id: personId,
        type: "visit",
        meta: { type: "class" },
        created_at: daysAgo(45),
      });
      moments.push({
        person_id: personId,
        type: "visit",
        meta: { type: "class" },
        created_at: daysAgo(32),
      });
      moments.push({
        person_id: personId,
        type: "message_sent",
        meta: { content: "Great seeing you last week!" },
        created_at: daysAgo(31),
      });
      moments.push({
        person_id: personId,
        type: "message_received",
        meta: { content: "Thanks! I had a great time." },
        created_at: daysAgo(30),
      });
      moments.push({
        person_id: personId,
        type: "visit",
        meta: { type: "class" },
        created_at: daysAgo(18),
      });
      break;

    case "member":
      // Alex: Active member but has gone quiet for 25 days
      moments.push({
        person_id: personId,
        type: "signup",
        meta: { source: "workshop" },
        created_at: daysAgo(120),
      });
      moments.push({
        person_id: personId,
        type: "payment",
        meta: { type: "membership", amount: 150 },
        created_at: daysAgo(90),
      });
      moments.push({
        person_id: personId,
        type: "visit",
        meta: { type: "class" },
        created_at: daysAgo(60),
      });
      moments.push({
        person_id: personId,
        type: "visit",
        meta: { type: "class" },
        created_at: daysAgo(45),
      });
      moments.push({
        person_id: personId,
        type: "visit",
        meta: { type: "class" },
        created_at: daysAgo(25),
      });
      break;

    case "anchor":
      // Casey: Super engaged, active 2 days ago - no consideration needed
      moments.push({
        person_id: personId,
        type: "signup",
        meta: { source: "community" },
        created_at: daysAgo(200),
      });
      moments.push({
        person_id: personId,
        type: "payment",
        meta: { type: "membership", amount: 150 },
        created_at: daysAgo(180),
      });
      moments.push({
        person_id: personId,
        type: "visit",
        meta: { type: "class" },
        created_at: daysAgo(7),
      });
      moments.push({
        person_id: personId,
        type: "message_received",
        meta: { content: "Can I bring a friend next week?" },
        created_at: daysAgo(2),
      });
      moments.push({
        person_id: personId,
        type: "message_sent",
        meta: { content: "Absolutely! They're welcome anytime." },
        created_at: daysAgo(2),
      });
      break;
  }

  return moments;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Delete existing demo data (by known IDs)
    const demoIds = DEMO_PEOPLE.map((p) => p.id);

    await supabase.from("considerations").delete().in("person_id", demoIds);
    await supabase.from("moments").delete().in("person_id", demoIds);
    await supabase.from("memberships").delete().in("person_id", demoIds);
    await supabase.from("people").delete().in("id", demoIds);

    // 2. Insert demo people
    const { error: peopleError } = await supabase.from("people").insert(DEMO_PEOPLE);
    if (peopleError) {
      throw new Error(`Failed to insert people: ${peopleError.message}`);
    }

    // 3. Insert moments for each person
    const allMoments: Array<{
      person_id: string;
      type: string;
      meta: Record<string, unknown>;
      created_at: string;
    }> = [];

    for (const person of DEMO_PEOPLE) {
      const personMoments = generateMoments(person.id, person.relationship_stage);
      allMoments.push(...personMoments);
    }

    const { error: momentsError } = await supabase.from("moments").insert(allMoments);
    if (momentsError) {
      throw new Error(`Failed to insert moments: ${momentsError.message}`);
    }

    // 4. Create memberships for member/anchor stages
    const memberships = DEMO_PEOPLE
      .filter((p) => p.relationship_stage === "member" || p.relationship_stage === "anchor")
      .map((p) => ({
        person_id: p.id,
        status: "active",
        started_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      }));

    if (memberships.length > 0) {
      await supabase.from("memberships").insert(memberships);
    }

    // 5. Generate considerations for each person
    const considerationResults: Array<{ person: string; created: boolean; reason?: string }> = [];

    for (const person of DEMO_PEOPLE) {
      // Call generate-consideration for each person
      const response = await fetch(`${supabaseUrl}/functions/v1/generate-consideration`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify({ person_id: person.id }),
      });

      const result = await response.json();
      considerationResults.push({
        person: person.name,
        created: result.created || false,
        reason: result.reason,
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        people_created: DEMO_PEOPLE.length,
        moments_created: allMoments.length,
        considerations: considerationResults,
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
