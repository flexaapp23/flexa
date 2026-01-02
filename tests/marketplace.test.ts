import { clearQueue, listQueue } from '@/app/services/foxService';
import { clearLedger } from '@/app/services/ledgerService';
import { clearEscrows, listEscrows, releaseEscrow } from '@/app/services/marketEscrowService';
import { clearListings, createListing, listListings } from '@/app/services/marketplaceService';
import { clearAllUsers, createUser, setVerifiedSeller } from '@/app/services/userService';


beforeEach(async () => {
  await clearAllUsers();
  await clearListings();
  await clearEscrows();
  await clearLedger();
  await clearQueue();
});

describe('marketplace', () => {
  it('rejects listing creation for unverified sellers', async () => {
    const seller = await createUser({ id: 's1', name: 'seller1', isVerifiedSeller: false });
    let threw = false;
    try {
      await createListing(seller.id, { title: 'A thing', priceCents: 100 });
    } catch {
      threw = true;
    }
    expect(threw).toBe(true);

    await setVerifiedSeller(seller.id, true);
    const l = await createListing(seller.id, { title: 'A thing', priceCents: 100 });
    expect(l).toBeTruthy();
    const all = await listListings();
    expect(all.length).toBeGreaterThan(0);
  });

  it('creates escrow on purchase and can release', async () => {
    const seller = await createUser({ id: 's2', name: 'seller2', isVerifiedSeller: true });
    const buyer = await createUser({ id: 'b1', name: 'buyer' });
    const l = await createListing(seller.id, { title: 'Digital art', priceCents: 200 });
    // buy
    const esc = await (await import('@/app/services/marketplaceService')).purchaseListing(l.id, buyer.id);
    expect(esc.status).toBe('held');
    const es = await listEscrows();
    expect(es.length).toBe(1);
    const released = await releaseEscrow(esc.id);
    expect(released.status).toBe('released');
  });

  it('fox flags low-trust listings and queues them (on create)', async () => {
    const seller = await createUser({ id: 's3', name: 'seller3', isVerifiedSeller: true, skillScore: 0 });
    const l = await createListing(seller.id, { title: 'Newbie scam item', priceCents: 50 });
    // marketplace should call fox moderation on create
    const q = await listQueue();
    expect(q).toContain(l.id);
    const fetched = await (await import('@/app/services/marketplaceService')).getListing(l.id);
    expect(fetched?.foxFlagged).toBe(true);
  });

  it('ranks listings by seller trust score', async () => {
    const high = await createUser({ id: 'hs', name: 'high', isVerifiedSeller: true, skillScore: 500 });
    const low = await createUser({ id: 'ls', name: 'low', isVerifiedSeller: true, skillScore: 0 });
    await createListing(low.id, { title: 'Low skill item', priceCents: 100 });
    await createListing(high.id, { title: 'High skill item', priceCents: 200 });
    const list = await listListings();
    expect(list[0].sellerId).toBe(high.id);
  });
});