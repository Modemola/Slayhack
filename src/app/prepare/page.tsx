import type { Metadata } from "next";
import { PrepareApp } from "@/components/PrepareApp";

export const metadata: Metadata = {
  title: "Prepare your case — CourtReady",
};

export default function PreparePage() {
  return <PrepareApp />;
}
