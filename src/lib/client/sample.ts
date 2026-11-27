/**
 * A fully fictional sample case used for demos. Names, addresses and companies
 * are invented; every image is watermarked "FICTIONAL SAMPLE".
 */
export const SAMPLE_CASE = {
  jurisdictionId: "CA" as const,
  title: "Maya Okafor v. Harbor Point Rentals LLC (fictional)",
  blurb:
    "Maya moved out of her Oakland apartment on Aug 31 and texted her new address. The landlord kept her entire $1,800 deposit — and the itemized statement arrived 32 days later, charging for a carpet stain her move-in checklist already recorded.",
  files: [
    { path: "/sample/01-lease.png", name: "lease-page-3.png" },
    { path: "/sample/02-deposit-receipt.png", name: "deposit-receipt.png" },
    { path: "/sample/03-move-in-checklist.png", name: "move-in-checklist.png" },
    { path: "/sample/04-texts-move-out.png", name: "texts-aug-31.png" },
    { path: "/sample/05-itemized-statement.png", name: "itemized-statement-email.png" },
  ],
};
