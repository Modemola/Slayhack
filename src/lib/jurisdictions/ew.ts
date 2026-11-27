import type { Jurisdiction } from "./types";

/**
 * England & Wales — tenancy deposit protection claims (Housing Act 2004, ss. 213–214).
 *
 * Text copied verbatim from legislation.gov.uk (revised text, Statute Law Database
 * dated 2026-06-22), including the Renters' Rights Act 2025 substitution of
 * "assured tenancy" for "shorthold tenancy" (in force 1 May 2026 for specified purposes).
 * Note: in Wales most tenancies are now governed by the Renting Homes (Wales) Act 2016,
 * so this pack is scoped to England.
 */
export const EW: Jurisdiction = {
  id: "EW",
  name: "England (Housing Act 2004)",
  shortName: "England",
  claimName: "Unprotected tenancy deposit claim",
  court: "County Court (often the small claims track)",
  currency: "GBP",
  overview:
    "A landlord who takes a deposit for an assured tenancy must protect it in a government-authorised scheme and give you the prescribed information within 30 days. If they didn't, you can apply to the county court — even after the tenancy has ended — and the court must order a payment of between one and three times the deposit.",
  sources: [
    {
      id: "uk-ha2004",
      title: "Housing Act 2004, sections 213–214 (revised)",
      url: "https://www.legislation.gov.uk/ukpga/2004/34/section/214",
      versionNote:
        "Verbatim revised text from legislation.gov.uk (Statute Law Database, dated 22 June 2026), reflecting the Renters' Rights Act 2025 amendments in force from 1 May 2026 for specified purposes. Transitional rules apply to tenancies that were assured shorthold tenancies before that date (s. 214(1ZA)). Scoped to England; most Welsh tenancies now fall under the Renting Homes (Wales) Act 2016.",
    },
  ],
  provisions: [
    {
      id: "uk-213-1",
      cite: "Housing Act 2004, s. 213(1)",
      sourceId: "uk-ha2004",
      kind: "statute",
      text:
        "Any tenancy deposit paid to a person in connection with an assured tenancy must, as from the time when it is received, be dealt with in accordance with an authorised scheme.",
    },
    {
      id: "uk-213-3",
      cite: "Housing Act 2004, s. 213(3)",
      sourceId: "uk-ha2004",
      kind: "statute",
      text:
        "Where a landlord receives a tenancy deposit in connection with an assured tenancy, the initial requirements of an authorised scheme must be complied with by the landlord in relation to the deposit within the period of 30 days beginning with the date on which it is received.",
    },
    {
      id: "uk-213-5",
      cite: "Housing Act 2004, s. 213(5)",
      sourceId: "uk-ha2004",
      kind: "statute",
      text:
        "A landlord who has received such a tenancy deposit must give the tenant and any relevant person such information relating to— (a) the authorised scheme applying to the deposit, (b) compliance by the landlord with the initial requirements of the scheme in relation to the deposit, and (c) the operation of provisions of this Chapter in relation to the deposit, as may be prescribed.",
    },
    {
      id: "uk-213-6",
      cite: "Housing Act 2004, s. 213(6)",
      sourceId: "uk-ha2004",
      kind: "statute",
      text:
        "The information required by subsection (5) must be given to the tenant and any relevant person— (a) in the prescribed form or in a form substantially to the same effect, and (b) within the period of 30 days beginning with the date on which the deposit is received by the landlord.",
    },
    {
      id: "uk-214-1",
      cite: "Housing Act 2004, s. 214(1)",
      sourceId: "uk-ha2004",
      kind: "statute",
      text:
        "Where a tenancy deposit has been paid in connection with an assured tenancy, the tenant or any relevant person (as defined by section 213(10)) may make an application to the county court on the grounds— (a) that section 213(3) or (6) has not been complied with in relation to the deposit, or (b) that he has been notified by the landlord that a particular authorised scheme applies to the deposit but has been unable to obtain confirmation from the scheme administrator that the deposit is being held in accordance with the scheme.",
    },
    {
      id: "uk-214-1ZA",
      cite: "Housing Act 2004, s. 214(1ZA)",
      sourceId: "uk-ha2004",
      kind: "statute",
      text:
        "In relation to a tenancy that, immediately before the commencement date, was an assured shorthold tenancy, subsection (1) applies as if after “assured tenancy”, in the first place it occurs, there were inserted “on or after 6 April 2007”.",
    },
    {
      id: "uk-214-1A",
      cite: "Housing Act 2004, s. 214(1A)",
      sourceId: "uk-ha2004",
      kind: "statute",
      text:
        "Subsection (1) also applies in a case where the tenancy has ended, and in such a case the reference in subsection (1) to the tenant is to a person who was a tenant under the tenancy.",
    },
    {
      id: "uk-214-3A",
      cite: "Housing Act 2004, s. 214(3A)",
      sourceId: "uk-ha2004",
      kind: "statute",
      text:
        "The court may order the person who appears to the court to be holding the deposit to repay all or part of it to the applicant within the period of 14 days beginning with the date of the making of the order.",
    },
    {
      id: "uk-214-4",
      cite: "Housing Act 2004, s. 214(4)",
      sourceId: "uk-ha2004",
      kind: "statute",
      text:
        "The court must ... order the landlord to pay to the applicant a sum of money not less than the amount of the deposit and not more than three times the amount of the deposit within the period of 14 days beginning with the date of the making of the order.",
    },
  ],
  elements: [
    {
      id: "ew-deposit",
      title: "You paid a deposit for an assured tenancy",
      plain: "Show you paid a deposit, how much, when, and that the tenancy was an assured (formerly assured shorthold) tenancy.",
      evidenceHints: ["Tenancy agreement", "Bank transfer for the deposit"],
      provisionIds: ["uk-213-1", "uk-214-1", "uk-214-1ZA"],
      judgeAngles: ["When exactly did the landlord receive the deposit, and how much was it?"],
      role: "core",
    },
    {
      id: "ew-protection",
      title: "Deposit not protected within 30 days",
      plain: "The landlord had 30 days (counting the day of receipt) to meet the scheme's initial requirements.",
      evidenceHints: ["Scheme search results showing no protection", "Late protection certificate", "Landlord messages"],
      provisionIds: ["uk-213-3"],
      judgeAngles: ["How do you know the deposit wasn't protected in time?", "Did you check all three schemes?"],
      role: "theory",
    },
    {
      id: "ew-info",
      title: "Prescribed information not given within 30 days",
      plain: "Even if protected, the landlord had to give you the prescribed information within the same 30 days.",
      evidenceHints: ["Emails/letters received at the start of the tenancy", "Absence of any scheme certificate or information"],
      provisionIds: ["uk-213-5", "uk-213-6"],
      judgeAngles: ["What documents did you receive about the deposit, and when?"],
      role: "theory",
    },
    {
      id: "ew-ended",
      title: "You can still claim after the tenancy ended",
      plain: "Former tenants can apply too.",
      evidenceHints: ["Tenancy end date"],
      provisionIds: ["uk-214-1A"],
      judgeAngles: ["When did the tenancy end?"],
      role: "forum",
    },
    {
      id: "ew-remedy",
      title: "Remedy: 1× to 3× the deposit, plus repayment",
      plain: "If the court finds a breach it must award between one and three times the deposit, and may order the deposit repaid.",
      evidenceHints: ["Seriousness of the breach", "How long the deposit was unprotected"],
      provisionIds: ["uk-214-4", "uk-214-3A"],
      judgeAngles: ["Why should the court award more than the minimum?"],
      role: "enhancement",
    },
  ],
  legalAid: [
    { name: "Shelter England", url: "https://england.shelter.org.uk/", note: "Free housing advice, including deposit protection claims." },
    { name: "Citizens Advice", url: "https://www.citizensadvice.org.uk/", note: "Free, independent advice on renting and court claims." },
  ],
};
