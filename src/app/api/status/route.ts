import { activeProvider } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public transparency endpoint: which AI provider/models this deployment uses. Never exposes keys. */
export function GET() {
  const p = activeProvider();
  return Response.json(
    p ? { configured: true, provider: p.id, label: p.label, models: p.models, dataNote: p.dataNote } : { configured: false },
  );
}
