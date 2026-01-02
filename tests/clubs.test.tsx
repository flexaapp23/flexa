import React from 'react';
import { render, screen } from '@testing-library/react-native';
import ClubsScreen from '@/app/(tabs)/clubs';

// Mock stream components
vi.mock('stream-chat-react-native', () => ({
  Chat: ({ children }: any) => children,
  ChannelList: () => null,
}));

describe('Clubs screen', () => {
  test('renders loading state without crashing', () => {
    const tree = render(<ClubsScreen />);
    // show activity indicator while connecting (initially)
    expect(tree).toBeTruthy();
  });
});
