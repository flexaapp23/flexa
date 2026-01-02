import { Listing } from '@/app/types/listing';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_QUEUE = 'flexa:fox:queue';

const BLOCKED_TERMS = ['scam', 'fake', 'phish', 'unauthorized', 'illegal'];

async function loadQueue(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY_QUEUE);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch (e) {
    console.warn('fox:queue load failed', e);
    return [];
  }
}

async function saveQueue(q: string[]) {
  try {
    await AsyncStorage.setItem(KEY_QUEUE, JSON.stringify(q));
  } catch (e) {
    console.warn('fox:queue save failed', e);
  }
}

export async function autoModerateListing(listing: Listing, sellerTrustScore?: number) {
  // simple heuristics
  const text = `${listing.title} ${listing.description ?? ''}`.toLowerCase();
  const hasBlocked = BLOCKED_TERMS.some((t) => text.includes(t));
  const lowTrust = (sellerTrustScore ?? 0) < 100;
  const flagged = hasBlocked || lowTrust;
  if (flagged) {
    // queue for review and append ledger entry
    await queueForReview(listing.id);
    try { (await import('./ledgerService')).appendEntry('fox.flagged', { listingId: listing.id, reason: hasBlocked ? 'blocked-terms' : 'low-trust', trust: sellerTrustScore }); } catch (e) { console.warn(e); }
  }
  return flagged;
}

export async function queueForReview(listingId: string) {
  const q = await loadQueue();
  if (!q.includes(listingId)) {
    q.push(listingId);
    await saveQueue(q);
  }
}

export async function listQueue() {
  return await loadQueue();
}

export async function reviewListing(listingId: string, action: 'approve' | 'remove', reviewerId?: string) {
  // remove from queue and record ledger entry. Optionally modify listing status via marketplace service.
  let q = await loadQueue();
  q = q.filter((x) => x !== listingId);
  await saveQueue(q);
  try { (await import('./ledgerService')).appendEntry('fox.review', { listingId, action, reviewerId }); } catch (e) { console.warn(e); }

  if (action === 'remove') {
    try {
      // remove via marketplace API so it persists and triggers ledger
      const m = await import('./marketplaceService');
      await m.removeListing(listingId);
    } catch (e) {
      console.warn('fox:failed to remove listing', e);
    }
  }
  return true;
}

export async function clearQueue() {
  await saveQueue([]);
}

export async function explainTrustForUser(userId: string) {
  // Provide a concise, trust-focused explanation for the given user.
  try {
    const { getUser, computeTrustScore, isSuspicious } = await import('./userService');
    const { listLedger } = await import('./ledgerService');
    const u = await getUser(userId);
    if (!u) return { trustScore: 0, reasons: ['User not found'] };
    const trustScore = computeTrustScore(u);
    const suspects = await isSuspicious(userId, 0, 24);

    const ledger = await listLedger();
    const recentActions = ledger.filter((e: any) => JSON.stringify(e.payload || {}).includes(userId)).slice(-5);
    const reasons: string[] = [];

    if (u.isVerifiedSeller) reasons.push('Verified seller (+1000)');
    if (u.isSeller) reasons.push('Is a seller (+50)');
    if ((u.skillScore || 0) > 0) reasons.push(`Skill score: ${(u.skillScore || 0)} (higher helps ranking)`);
    if (suspects) reasons.push('Flagged as suspicious by heuristics (Fox watches this)');
    if (recentActions.length) reasons.push(`Recent moderation/ledger events: ${recentActions.map((r:any) => r.type).join(', ')}`);

    if (!reasons.length) reasons.push('No notable signals; neutral trust level.');

    return { trustScore, reasons };
  } catch (e) {
    console.warn('fox:explainTrust failed', e);
    return { trustScore: 0, reasons: ['Could not compute explanation'] };
  }
}