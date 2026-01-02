import { Listing } from '@/app/types/listing';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { autoModerateListing } from './foxService';
import { createEscrow } from './marketEscrowService';
import { computeTrustScore, ensureUser, getUser } from './userService';


const KEY = 'flexa:listings';

async function load(): Promise<Listing[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Listing[];
  } catch (e) {
    console.warn('listings:load failed', e);
    return [];
  }
}

async function save(list: Listing[]) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('listings:save failed', e);
  }
}

export async function createListing(sellerId: string, p: Partial<Listing>): Promise<Listing> {
  // ensure seller exists
  await ensureUser(sellerId);
  const full = await getUser(sellerId);
  if (!full) throw new Error('seller not found');
  if (!full.isVerifiedSeller) throw new Error('only verified sellers can create listings');
  // enforce digital-first
  if (p.isDigital === false) throw new Error('marketplace is digital-only');

  const list = await load();
  const l: Listing = {
    id: p.id ?? uuidv4(),
    sellerId,
    title: p.title ?? 'Untitled',
    description: p.description ?? '',
    priceCents: p.priceCents ?? 0,
    currency: p.currency ?? 'USD',
    isDigital: true,
    createdAt: new Date().toISOString(),
    status: 'active',
    trustScore: computeTrustScore(full)
  };

  // run Fox auto-moderation on creation and mark listing
  try {
    const flagged = await autoModerateListing(l, l.trustScore);
    if (flagged) l.foxFlagged = true;
  } catch (e) {
    console.warn('marketplace:fox moderation failed', e);
  }

  list.push(l);
  await save(list);
  return l;
}

export async function listListings() {
  const list = await load();
  // only active and not removed
  const active = list.filter((l) => l.status === 'active');

  // compute dynamic trust and sort: trust desc, penalize fox-flagged
  const annotated = await Promise.all(active.map(async (l) => {
    const seller = await getUser(l.sellerId);
    const trust = seller ? computeTrustScore(seller) : (l.trustScore ?? 0);
    const score = trust - (l.foxFlagged ? 300 : 0);
    return { l, score };
  }));

  annotated.sort((a, b) => b.score - a.score || new Date(b.l.createdAt).getTime() - new Date(a.l.createdAt).getTime());
  // return listings with updated trustScore field
  return annotated.map((a) => ({ ...a.l, trustScore: a.l.trustScore ?? a.score }));
}

export async function getListing(id: string) {
  const list = await load();
  return list.find((l) => l.id === id);
}

export async function purchaseListing(listingId: string, buyerId: string) {
  const l = await getListing(listingId);
  if (!l) throw new Error('listing not found');
  if (l.status !== 'active') throw new Error('listing not available');
  const buyer = await ensureUser(buyerId);
  if (!buyer) throw new Error('buyer not found');
  // do not allow buyer to be seller
  if (buyerId === l.sellerId) throw new Error('seller cannot buy own listing');
  // escrow amount equals price
  const escrow = await createEscrow(listingId, buyerId, l.sellerId, l.priceCents, l.currency);
  // mark listing pending/sold
  const all = await load();
  const idx = all.findIndex((x) => x.id === listingId);
  if (idx !== -1) {
    all[idx].status = 'pending';
    await save(all);
  }
  return escrow;
}

export async function removeListing(listingId: string) {
  const all = await load();
  const idx = all.findIndex((x) => x.id === listingId);
  if (idx === -1) return false;
  all[idx].status = 'removed';
  await save(all);
  try { (await import('./ledgerService')).appendEntry('listing.removed', { listingId }); } catch (e) { console.warn(e); }
  return true;
}

export async function clearListings() {
  await save([]);
}
