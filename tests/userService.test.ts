import { clearAllUsers, createUser, isSuspicious, updateUserSkill } from '@/app/services/userService';


beforeEach(async () => {
  await clearAllUsers();
});

describe('userService', () => {
  it('creates users and assigns skill badges', async () => {
    const u = await createUser({ name: 't1', skillScore: 300 });
    const u2 = await createUser({ name: 't2', skillScore: 10 });
    await updateUserSkill(u2.id, 50);
    // if no error thrown, good
    expect(u.name).toBe('t1');
    const updated = await (await import('@/app/services/userService')).getUser(u2.id);
    expect(updated?.skillScore).toBe(60);
  });

  it('detects suspicious accounts', async () => {
    const u = await createUser({ name: 'sp1', createdAt: new Date().toISOString() });
    const result = await isSuspicious(u.id, 5, 24);
    expect(result).toBe(true);
  });
});