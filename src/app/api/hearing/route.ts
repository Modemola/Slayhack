import { callStructured, errorResponse } from "@/lib/ai";
import { getJurisdiction } from "@/lib/jurisdictions";
import { hearingSystem } from "@/lib/prompts";
import { checkSegment } from "@/lib/grounding";
import { caseFileBlock, groundingContext, transcriptBlock } from "@/lib/context";
import { HearingRequest } from "@/lib/requests";
import { HearingTurnSchema } from "@/lib/schemas";
import { rateLimit } from "@/lib/ratelimit";
import { nextSpeaker, MAX_AI_TURNS } from "@/lib/hearingPlan";

export const runtime = "nodejs";
export const maxDuration = 90;

export async function POST(req: Request) {
  const limited = rateLimit(req, "hearing", 120, 60 * 60 * 1000);
  if (limited) return limited;

  const parsed = HearingRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request", code: "bad_request" }, { status: 400 });
  const { jurisdictionId, caseFile, transcript, language } = parsed.data;
  const j = getJurisdiction(jurisdictionId);

  const plan = nextSpeaker(transcript);

  try {
    const turn = await callStructured({
      schema: HearingTurnSchema,
      system: hearingSystem(j, language),
      tier: "fast",
      maxTokens: 4_000,
      parts: [
        { type: "text" as const, text: caseFileBlock(caseFile) },
        {
          type: "text",
          text: `${transcriptBlock(transcript)}

<next_speaker>${plan.speaker}</next_speaker>
<instruction>${plan.instruction}</instruction>
AI turns so far: ${plan.aiTurns} of ${MAX_AI_TURNS}.`,
        },
      ],
    });

    // Enforce the orchestrator's choice even if the model drifts.
    const fixed = { ...turn, speaker: plan.speaker, purpose: plan.closing ? ("closing" as const) : turn.purpose };
    const grounding = checkSegment(
      { text: fixed.text, assertion: false, cites: fixed.cites },
      groundingContext(j, caseFile.exhibits),
    );
    return Response.json({ turn: fixed, grounding, closing: plan.closing });
  } catch (err) {
    return errorResponse(err);
  }
}
