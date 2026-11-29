import type { Metadata } from "next";
import { ProofClient } from "@/components/ProofClient";

export const metadata: Metadata = {
  title: "Proof — CourtReady",
  description: "Watch CourtReady's citation check and deadline math run live in your browser. No AI, no key, no setup.",
};

export default function ProofPage() {
  return <ProofClient />;
}
