import { renderHook } from '@testing-library/react-hooks';
import React from 'react';
import { AuthProvider, useAuth } from '../app/context/AuthContext';

describe('AuthContext basic', () => {
  it('provides default user null and functions exist', () => {
    const wrapper: React.FC<{ children?: React.ReactNode }> = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(typeof result.current.signInAsGuest).toBe('function');
    expect(typeof result.current.signOut).toBe('function');
  });
});
