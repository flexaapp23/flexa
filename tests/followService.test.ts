import { clearFollows, followUser, isFollowing, listFollowers, listFollowing, unfollowUser } from '@/app/services/followService';


beforeEach(async () => {
  await clearFollows();
});

describe('followService', () => {
  it('can follow and unfollow users and list followers', async () => {
    await followUser('alice', 'bob');
    expect(await isFollowing('alice', 'bob')).toBe(true);

    let following = await listFollowing('alice');
    expect(following).toContain('bob');

    let followers = await listFollowers('bob');
    expect(followers).toContain('alice');

    await unfollowUser('alice', 'bob');
    expect(await isFollowing('alice', 'bob')).toBe(false);

    following = await listFollowing('alice');
    expect(following).not.toContain('bob');
  });
});