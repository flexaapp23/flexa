import { clearQueue, explainTrustForUser } from '@/app/services/foxService';
import { clearLedger } from '@/app/services/ledgerService';
import { createUser, setVerifiedSeller } from '@/app/services/userService';


beforeEach(async () => {
  await clearLedger();
  await clearQueue();
});

describe('fox explain', () => {
  it('explains trust for a user', async () => {
    const u = await createUser({ id: 'ex1', name: 'Explain', skillScore: 120 });
    await setVerifiedSeller(u.id, true);
    const e = await explainTrustForUser(u.id);
    expect(e.trustScore).toBeGreaterThan(0);
    expect(e.reasons.length).toBeGreaterThan(0);
  });
});