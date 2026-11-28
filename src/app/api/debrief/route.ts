import { callStructured, errorResponse } from "@/lib/ai";
import { getJurisdiction } from "@/lib/jurisdictions";
import { debriefSystem } from "@/lib/prompts";
import { checkSegments, summarize } from "@/lib/grounding";
import { caseFileBlock, groundingContext, transcriptBlock } from "@/lib/context";
import { DebriefRequest } from "@/lib/requests";
import { DebriefSchema } from "@/lib/schemas";
import { rateLimit } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 180;

export async function POST(req: Request) {
  const limited = rateLimit(req, "debrief", 15, 60 * 60 * 1000);
  if (limited) return limited;

  const parsed = DebriefRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request", code: "bad_request" }, { status: 400 });
  const { jurisdictionId, caseFile, transcript } = parsed.data;
  const j = getJurisdiction(jurisdictionId);

  try {
    const debrief = await callStructured({
      schema: DebriefSchema,
      system: debriefSystem(j),
      tier: "deep",
      maxTokens: 24_000,
      parts: [
        { type: "text" as const, text: caseFileBlock(caseFile) },
        { type: "text" as const, text: `${transcriptBlock(transcript)}\n\nWrite the debrief.` },
      ],
    });
    const ctx = groundingContext(j, caseFile.exhibits);
    const improvements = debrief.improvements.map((i) => ({ ...i, betterAnswer: checkSegments(i.betterAnswer, ctx) }));
    const nextSteps = checkSegments(debrief.nextSteps, ctx);
    const readiness = Math.max(0, Math.min(100, Math.round(debrief.readiness)));
    return Response.json({
      debrief: { ...debrief, readiness, improvements, nextSteps },
      grounding: summarize([nextSteps, ...improvements.map((i) => i.betterAnswer)]),
    });
  } catch (err) {
    return errorResponse(err);
  }
}
