import { render, waitFor } from '@testing-library/react-native';
import React from 'react';
import ThreeSceneExpo from '../components/ThreeSceneExpo';

// Mock @react-three/fiber/native so we don't need a GL environment in tests
vi.mock('@react-three/fiber/native', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    Canvas: (props: any) => React.createElement(View, null, props.children),
    useFrame: (_fn: any) => {},
    useLoader: (_Loader: any, _url: string) => ({ scene: {} }),
  };
});

// Mock GLTFLoader so imports don't cause network or native ops
vi.mock('three/examples/jsm/loaders/GLTFLoader', () => {
  return function GLTFLoader() {
    return {};
  };
});

describe('ThreeSceneExpo smoke', () => {
  it('renders and resolves loading', async () => {
    const { queryByTestId } = render(<ThreeSceneExpo modelUrl="https://example.com/model.glb" />);

    // Initially the loading indicator should be present
    expect(queryByTestId('three-loading')).not.toBeNull();

    // Wait for it to disappear (onLoaded will set loading false)
    await waitFor(() => {
      expect(queryByTestId('three-loading')).toBeNull();
    }, { timeout: 2000 });
  });
});