import { clearPosts, createPost, getPostsForFeed } from '@/app/services/feedService';
import { clearAllUsers, createUser } from '@/app/services/userService';


beforeEach(async () => {
  await clearPosts();
  await clearAllUsers();
});

describe('feedService', () => {
  it('ranks posts by trusted users higher', async () => {
    const a = await createUser({ id: 'u1', name: 'a', skillScore: 500 });
    const b = await createUser({ id: 'u2', name: 'b', skillScore: 0 });
    await createPost(b.id, 'low');
    await createPost(a.id, 'high');
    const list = await getPostsForFeed();
    expect(list[0].authorId).toBe(a.id);
  });
});