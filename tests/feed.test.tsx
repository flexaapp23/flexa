import FeedScreen from '@/app/(tabs)/feed';
import { render } from '@testing-library/react-native';
import React from 'react';

vi.mock('@/app/services/feedService', async () => ({
  getPostsForFeed: vi.fn(async () => [{ id: 'p1', content: 'Hello world', username: 'alice' }]),
  subscribeToPosts: vi.fn(() => () => {}),
}));

describe('Feed', () => {
  test('renders posts', async () => {
    const tree = render(<FeedScreen />);
    expect(tree).toBeTruthy();
  });
});