import { CA } from "./ca";
import { EW } from "./ew";
import type { Jurisdiction, Provision } from "./types";

export const JURISDICTIONS: Record<Jurisdiction["id"], Jurisdiction> = { CA, EW };

export function getJurisdiction(id: string): Jurisdiction {
  const j = JURISDICTIONS[id as Jurisdiction["id"]];
  if (!j) throw new Error(`Unknown jurisdiction: ${id}`);
  return j;
}

export function provisionMap(j: Jurisdiction): Map<string, Provision> {
  return new Map(j.provisions.map((p) => [p.id, p]));
}

export type { Jurisdiction, Provision, Element, Source, LegalAidLink } from "./types";
