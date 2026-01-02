import { clearQueue, listQueue, queueForReview, reviewListing } from '@/app/services/foxService';
import { clearListings, createListing, getListing } from '@/app/services/marketplaceService';
import { clearAllUsers, createUser } from '@/app/services/userService';


beforeEach(async () => {
  await clearAllUsers();
  await clearListings();
  await clearQueue();
});

describe('foxService', () => {
  it('queues and reviews listings', async () => {
    const seller = await createUser({ id: 'fs1', name: 'fseller', isVerifiedSeller: true, skillScore: 0 });
    const l = await createListing(seller.id, { title: 'scam item', priceCents: 100 });
    // should be queued by auto moderation or we can queue manually
    await queueForReview(l.id);
    const q = await listQueue();
    expect(q).toContain(l.id);

    await reviewListing(l.id, 'remove', 'admin');
    const fetched = await getListing(l.id);
    expect(fetched?.status).toBe('removed');
  });
});