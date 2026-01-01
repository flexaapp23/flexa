import { render } from '@testing-library/react-native';
import React from 'react';
import ShopAnimatedCard from '../components/ShopAnimatedCard';

describe('ShopAnimatedCard', () => {
  it('renders title and price', () => {
    const { getByText } = render(
      <ShopAnimatedCard title="Test Pack" subtitle="Best" price="$9" />
    );

    expect(getByText('Test Pack')).toBeTruthy();
    expect(getByText('$9')).toBeTruthy();
  });
});
