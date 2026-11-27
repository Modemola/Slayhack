import type { Jurisdiction } from "./types";

/**
 * California — security deposit recovery (Civil Code § 1950.5).
 *
 * Statute text below is copied verbatim from the copy of Civil Code § 1950.5
 * published by the Superior Court of California, County of Santa Clara.
 * Guidance text is copied verbatim from the California Courts Self-Help Guide.
 * Nothing here is paraphrased: the grounding guard checks model quotes against it.
 */
export const CA: Jurisdiction = {
  id: "CA",
  name: "California, USA",
  shortName: "California",
  claimName: "Security deposit recovery",
  court: "Small Claims Court (Superior Court of California)",
  currency: "USD",
  overview:
    "After you move out, a California landlord must return your deposit, or send an itemized statement of deductions, within 21 days. Deductions are only allowed for unpaid rent, damage beyond ordinary wear and tear, and cleaning back to move-in condition. If the landlord kept the deposit in bad faith, a court can add up to twice the deposit as a penalty.",
  sources: [
    {
      id: "ca-civ-1950.5",
      title: "California Civil Code § 1950.5 (Security Deposits)",
      url: "https://santaclara.courts.ca.gov/system/files/general/cacivilcode19505.pdf",
      versionNote:
        "Verbatim from the copy published by the Superior Court of California, County of Santa Clara. That copy may predate later amendments (for example later changes to deposit caps and photo-documentation rules), and subdivision letters can shift between versions. Always confirm against the current code at leginfo.legislature.ca.gov before filing.",
    },
    {
      id: "ca-selfhelp-deposits",
      title: "California Courts Self-Help Guide: Guide to security deposits in California",
      url: "https://selfhelp.courts.ca.gov/guide-security-deposits-california",
      versionNote: "Official court guidance, retrieved 27 Nov 2026.",
    },
  ],
  provisions: [
    {
      id: "ca-1950.5-b",
      cite: "Cal. Civ. Code § 1950.5(b)(1)–(3)",
      sourceId: "ca-civ-1950.5",
      kind: "statute",
      text:
        "(1) The compensation of a landlord for a tenant's default in the payment of rent. (2) The repair of damages to the premises, exclusive of ordinary wear and tear, caused by the tenant or by a guest or licensee of the tenant. (3) The cleaning of the premises upon termination of the tenancy necessary to return the unit to the same level of cleanliness it was in at the inception of the tenancy.",
    },
    {
      id: "ca-1950.5-e",
      cite: "Cal. Civ. Code § 1950.5(e)",
      sourceId: "ca-civ-1950.5",
      kind: "statute",
      text:
        "The landlord may claim of the security only those amounts as are reasonably necessary for the purposes specified in subdivision (b). The landlord may not assert a claim against the tenant or the security for damages to the premises or any defective conditions that preexisted the tenancy, for ordinary wear and tear or the effects thereof, whether the wear and tear preexisted the tenancy or occurred during the tenancy, or for the cumulative effects of ordinary wear and tear occurring during any one or more tenancies.",
    },
    {
      id: "ca-1950.5-g1",
      cite: "Cal. Civ. Code § 1950.5(g)(1)",
      sourceId: "ca-civ-1950.5",
      kind: "statute",
      text:
        "No later than 21 calendar days after the tenant has vacated the premises, but not earlier than the time that either the landlord or the tenant provides a notice to terminate the tenancy under Section 1946 or 1946.1, Section 1161 of the Code of Civil Procedure, or not earlier than 60 calendar days prior to the expiration of a fixed-term lease, the landlord shall furnish the tenant, by personal delivery or by first-class mail, postage prepaid, a copy of an itemized statement indicating the basis for, and the amount of, any security received and the disposition of the security and shall return any remaining portion of the security to the tenant.",
    },
    {
      id: "ca-1950.5-g2",
      cite: "Cal. Civ. Code § 1950.5(g)(2)",
      sourceId: "ca-civ-1950.5",
      kind: "statute",
      text:
        "Along with the itemized statement, the landlord shall also include copies of documents showing charges incurred and deducted by the landlord to repair or clean the premises, as follows: (A) If the landlord or landlord's employee did the work, the itemized statement shall reasonably describe the work performed. The itemized statement shall include the time spent and the reasonable hourly rate charged. (B) If the landlord or landlord's employee did not do the work, the landlord shall provide the tenant a copy of the bill, invoice, or receipt supplied by the person or entity performing the work. The itemized statement shall provide the tenant with the name, address, and telephone number of the person or entity, if the bill, invoice, or receipt does not include that information. (C) If a deduction is made for materials or supplies, the landlord shall provide a copy of the bill, invoice, or receipt.",
    },
    {
      id: "ca-1950.5-g4",
      cite: "Cal. Civ. Code § 1950.5(g)(4)(A)",
      sourceId: "ca-civ-1950.5",
      kind: "statute",
      text:
        "The landlord need not comply with paragraph (2) or (3) if either of the following apply: (A) The deductions for repairs and cleaning together do not exceed one hundred twenty-five dollars ($125).",
    },
    {
      id: "ca-1950.5-g6",
      cite: "Cal. Civ. Code § 1950.5(g)(6)",
      sourceId: "ca-civ-1950.5",
      kind: "statute",
      text:
        "Any mailings to the tenant pursuant to this subdivision shall be sent to the address provided by the tenant. If the tenant does not provide an address, mailings pursuant to this subdivision shall be sent to the unit that has been vacated.",
    },
    {
      id: "ca-1950.5-l",
      cite: "Cal. Civ. Code § 1950.5(l)",
      sourceId: "ca-civ-1950.5",
      kind: "statute",
      text:
        "The bad faith claim or retention by a landlord or the landlord's successors in interest of the security or any portion thereof in violation of this section, or the bad faith demand of replacement security in violation of subdivision (j), may subject the landlord or the landlord's successors in interest to statutory damages of up to twice the amount of the security, in addition to actual damages. The court may award damages for bad faith whenever the facts warrant that award, regardless of whether the injured party has specifically requested relief. In any action under this section, the landlord or the landlord's successors in interest shall have the burden of proof as to the reasonableness of the amounts claimed or the authority pursuant to this section to demand additional security deposits.",
    },
    {
      id: "ca-1950.5-n",
      cite: "Cal. Civ. Code § 1950.5(n)",
      sourceId: "ca-civ-1950.5",
      kind: "statute",
      text:
        "Any action under this section may be maintained in small claims court if the damages claimed, whether actual or statutory or both, are within the jurisdictional amount allowed by Section 116.220 or 116.221 of the Code of Civil Procedure.",
    },
    {
      id: "ca-1950.5-o",
      cite: "Cal. Civ. Code § 1950.5(o)",
      sourceId: "ca-civ-1950.5",
      kind: "statute",
      text:
        "Proof of the existence of and the amount of a security deposit may be established by any credible evidence, including, but not limited to, a canceled check, a receipt, a lease indicating the requirement of a deposit as well as the amount, prior consistent statements or actions of the landlord or tenant, or a statement under penalty of perjury that satisfies the credibility requirements set forth in Section 780 of the Evidence Code.",
    },
    {
      id: "ca-selfhelp-letter",
      cite: "Cal. Courts Self-Help Guide (security deposits)",
      sourceId: "ca-selfhelp-deposits",
      kind: "guidance",
      text:
        "If the landlord doesn't return the entire security deposit within 21 days or the tenant doesn't agree with the deductions they can write a letter asking the landlord to return the security deposit. The tenant should keep a copy of the letter for their records.",
    },
    {
      id: "ca-selfhelp-limit",
      cite: "Cal. Courts Self-Help Guide (small claims limit)",
      sourceId: "ca-selfhelp-deposits",
      kind: "guidance",
      text: "A person who's a tenant can only sue for up to $12,500 in small claims court.",
    },
  ],
  elements: [
    {
      id: "ca-deposit",
      title: "You paid a security deposit",
      plain: "Show that a deposit existed and how much it was.",
      evidenceHints: ["Lease clause stating the deposit", "Bank transfer, cancelled check or receipt", "Landlord message acknowledging the deposit"],
      provisionIds: ["ca-1950.5-o"],
      judgeAngles: ["How much was the deposit and how did you pay it?", "Do you have a receipt or the lease showing the amount?"],
      role: "core",
    },
    {
      id: "ca-vacated",
      title: "You moved out (the 21-day clock started)",
      plain: "Pin down the date you vacated. The landlord's 21-day deadline runs from that date.",
      evidenceHints: ["Key return message", "Move-out notice", "Final walkthrough record"],
      provisionIds: ["ca-1950.5-g1"],
      judgeAngles: ["On what date did you vacate and return the keys?", "How do you know that date?"],
      role: "core",
    },
    {
      id: "ca-deadline",
      title: "Landlord missed the 21-day return / itemized statement",
      plain: "The landlord had to return the deposit or send an itemized statement within 21 calendar days of move-out.",
      evidenceHints: ["Date the statement or refund arrived", "Envelope postmark or email timestamp", "Messages asking about the deposit"],
      provisionIds: ["ca-1950.5-g1"],
      judgeAngles: ["When did you receive anything from the landlord about the deposit?", "Did you ever receive an itemized statement?"],
      role: "theory",
    },
    {
      id: "ca-receipts",
      title: "Deductions over $125 lacked receipts or invoices",
      plain: "If repair and cleaning deductions total more than $125, the landlord must attach receipts, invoices or a description of the work.",
      evidenceHints: ["The itemized statement itself", "Your request for documentation"],
      provisionIds: ["ca-1950.5-g2", "ca-1950.5-g4"],
      judgeAngles: ["Did the landlord include receipts or invoices with the deductions?", "Did you ask for them?"],
      role: "theory",
    },
    {
      id: "ca-improper",
      title: "Deductions were for wear and tear, pre-existing damage, or over-cleaning",
      plain: "Landlords may not charge for ordinary wear and tear, damage that existed before you moved in, or cleaning beyond move-in condition.",
      evidenceHints: ["Move-in checklist or photos", "Move-out photos", "How long you lived there / age of carpet or paint"],
      provisionIds: ["ca-1950.5-e", "ca-1950.5-b"],
      judgeAngles: ["What condition was the unit in when you moved in?", "Why do you say this charge is ordinary wear and tear?"],
      role: "theory",
    },
    {
      id: "ca-address",
      title: "You gave a forwarding address",
      plain: "The landlord must mail the statement to the address you provided — showing you gave one removes an easy excuse.",
      evidenceHints: ["Text or email giving your new address", "Move-out form with forwarding address"],
      provisionIds: ["ca-1950.5-g6"],
      judgeAngles: ["Did you give the landlord a forwarding address, and when?"],
      role: "core",
    },
    {
      id: "ca-badfaith",
      title: "Bad faith (up to 2× deposit penalty)",
      plain: "If the landlord kept the deposit in bad faith, the court may add statutory damages of up to twice the deposit. The landlord must prove its charges were reasonable.",
      evidenceHints: ["Ignored requests", "Charges for things that were clearly pre-existing", "Missing paperwork despite requests"],
      provisionIds: ["ca-1950.5-l"],
      judgeAngles: ["Why do you believe the landlord acted in bad faith rather than by mistake?"],
      role: "enhancement",
    },
    {
      id: "ca-forum",
      title: "Your claim fits small claims court (and you asked first)",
      plain: "Deposit cases can be brought in small claims if within the limit; courts expect you to have asked for the money back in writing first.",
      evidenceHints: ["Your demand letter and the date you sent it"],
      provisionIds: ["ca-1950.5-n", "ca-selfhelp-limit", "ca-selfhelp-letter"],
      judgeAngles: ["Did you ask the landlord to return the deposit before filing?"],
      role: "forum",
    },
  ],
  legalAid: [
    { name: "LawHelpCA", url: "https://www.lawhelpca.org/", note: "Find free legal aid near you in California." },
    { name: "California Courts Self-Help Guide", url: "https://selfhelp.courts.ca.gov/", note: "Official court guides, forms and live chat for small claims." },
  ],
};
