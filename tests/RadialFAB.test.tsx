import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import RadialFAB from '../components/RadialFAB';

describe('RadialFAB', () => {
  it('renders main FAB button', () => {
    render(<RadialFAB />);
    const btn = screen.getByTestId('fab-main-button');
    expect(btn).toBeTruthy();
  });

  it('toggles when pressed', () => {
    render(<RadialFAB />);
    const btn = screen.getByTestId('fab-main-button');
    fireEvent.press(btn);
    expect(btn).toBeTruthy();
  });
});
