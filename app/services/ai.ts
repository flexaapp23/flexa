// Lightweight AI mock service for moderation & assistant features.
// This is intentionally synchronous and cheap; replace with real API provider later.

export type ModerationResult = { flagged: boolean; reason?: string; score?: number };

export function moderate(text: string): ModerationResult {
  const banned = ['spam', 'abuse', 'attack', 'hate'];
  for (const b of banned) {
    if (text.toLowerCase().includes(b)) return { flagged: true, reason: b, score: 0.99 };
  }
  return { flagged: false, score: 0 };
}

export async function mockCompletion(prompt: string): Promise<string> {
  // Simple mocked response: echo + instruction
  return `Mocked reply to: ${prompt}`;
}
