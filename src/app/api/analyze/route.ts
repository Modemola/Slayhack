import { callStructured, errorResponse } from "@/lib/claude";
import { getJurisdiction } from "@/lib/jurisdictions";
import { analysisSystem } from "@/lib/prompts";
import { checkSegments, summarize } from "@/lib/grounding";
import { esc, exhibitsBlock, groundingContext } from "@/lib/context";
import { AnalyzeRequest } from "@/lib/requests";
import { AnalysisSchema } from "@/lib/schemas";
import { rateLimit } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 180;

export async function POST(req: Request) {
  const limited = rateLimit(req, "analyze", 15, 60 * 60 * 1000);
  if (limited) return limited;

  const parsed = AnalyzeRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request", code: "bad_request" }, { status: 400 });
  const { jurisdictionId, exhibits, facts, notes } = parsed.data;
  const j = getJurisdiction(jurisdictionId);

  const factLines = facts
    .map((f) => `- [${f.id}] ${f.date ?? "undated"} (${f.exhibitId}, ${f.category}${f.amount != null ? `, amount ${f.amount}` : ""}): ${esc(f.description)} — quote: "${esc(f.quote)}"`)
    .join("\n");

  try {
    const analysis = await callStructured({
      schema: AnalysisSchema,
      system: analysisSystem(j),
      effort: "high",
      maxTokens: 32_000,
      content: [
        {
          type: "text",
          text: `<evidence>\n${exhibitsBlock(exhibits)}\n</evidence>\n<confirmed_facts>\n${factLines}\n</confirmed_facts>${
            notes ? `\n<user_notes>\n${esc(notes)}\n</user_notes>` : ""
          }\n\nBuild the case file. Assess all ${j.elements.length} elements: ${j.elements.map((e) => e.id).join(", ")}.`,
        },
      ],
    });

    const ctx = groundingContext(j, exhibits);
    const summary = checkSegments(analysis.summary, ctx);
    const elements = analysis.elements.map((e) => ({ ...e, analysis: checkSegments(e.analysis, ctx) }));
    const defenses = analysis.landlordDefenses.map((d) => ({ ...d, response: checkSegments(d.response, ctx) }));
    const report = summarize([summary, ...elements.map((e) => e.analysis), ...defenses.map((d) => d.response)]);

    return Response.json({
      analysis: { ...analysis, summary, elements, landlordDefenses: defenses },
      grounding: report,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
