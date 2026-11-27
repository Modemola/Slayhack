export const MAX_AI_TURNS = 12;
const MAX_LANDLORD_TURNS = 3;

type Line = { speaker: "judge" | "landlord" | "you" };

export interface TurnPlan {
  speaker: "judge" | "landlord";
  instruction: string;
  closing: boolean;
  aiTurns: number;
}

/**
 * Deterministic orchestration of who speaks next — the model only decides *what*
 * is said. Judge opens, questions, and closes; the landlord gets a limited number
 * of interventions after the tenant has answered the judge.
 */
export function nextSpeaker(transcript: Line[]): TurnPlan {
  const ai = transcript.filter((l) => l.speaker !== "you");
  const aiTurns = ai.length;
  const landlordTurns = ai.filter((l) => l.speaker === "landlord").length;
  const last = transcript[transcript.length - 1];
  const lastAi = ai[ai.length - 1];

  if (aiTurns === 0) {
    return {
      speaker: "judge",
      closing: false,
      aiTurns,
      instruction:
        "Open the hearing: introduce yourself as the judge in one sentence, explain the tenant speaks first, then ask the tenant to briefly explain why they are here and how much they are claiming.",
    };
  }
  if (aiTurns >= MAX_AI_TURNS - 1) {
    return {
      speaker: "judge",
      closing: true,
      aiTurns,
      instruction:
        "Close the hearing: thank both parties, say you will review the evidence and send a written decision. Do not announce or hint at a verdict.",
    };
  }
  const tenantJustAnswered = last?.speaker === "you";
  if (
    tenantJustAnswered &&
    lastAi?.speaker === "judge" &&
    landlordTurns < MAX_LANDLORD_TURNS &&
    aiTurns >= 2 &&
    aiTurns % 3 === 2
  ) {
    return {
      speaker: "landlord",
      closing: false,
      aiTurns,
      instruction:
        "As the landlord, respond to what the tenant just said with your strongest genuine defense from the case file. Be specific and realistic. Do not ask the tenant questions directly; address the judge.",
    };
  }
  if (lastAi?.speaker === "landlord") {
    return {
      speaker: "judge",
      closing: false,
      aiTurns,
      instruction:
        "As the judge, ask the tenant to respond to the landlord's point, ideally by pointing to a specific exhibit.",
    };
  }
  return {
    speaker: "judge",
    closing: false,
    aiTurns,
    instruction:
      "As the judge, ask the next most important question — prioritise elements that are weak or missing, exact dates and amounts, and documents. Follow up if the tenant's last answer was vague or unsupported.",
  };
}
