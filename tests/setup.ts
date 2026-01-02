import React from 'react';

// Ensure __DEV__ is defined in test env
(globalThis as any).__DEV__ = true;

const memoryStore: Record<string, string> = {};

vi.mock('@react-native-async-storage/async-storage', () => {
  return {
    default: {
      getItem: async (key: string) => {
        return memoryStore[key] ?? null;
      },
      setItem: async (key: string, value: string) => {
        memoryStore[key] = value;
      },
      removeItem: async (key: string) => {
        delete memoryStore[key];
      }
    }
  };
});

// Provide minimal env values for Supabase in test environment
process.env.SUPABASE_URL = process.env.SUPABASE_URL ?? 'http://localhost';
process.env.SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY ?? 'anon';
// Skip react-test-renderer peer dependency check inside @testing-library/react-native
process.env.RNTL_SKIP_DEPS_CHECK = 'true';

// Minimal react-native mock for component rendering in Node tests
vi.mock('react-native', async () => {
  return {
    View: (props: any) => React.createElement('View', props, props.children),
    Text: (props: any) => React.createElement('Text', props, props.children),
    Button: (props: any) => React.createElement('button', { onClick: props.onPress }, props.title),
    FlatList: (props: any) => React.createElement('FlatList', props, props.children),
    TextInput: (props: any) => React.createElement('input', props),
    Alert: { alert: vi.fn() },
    SafeAreaView: (props: any) => React.createElement('div', props, props.children),
    TouchableOpacity: (props: any) => React.createElement('button', { onClick: props.onPress }, props.children),
    // minimal native mocks used by some expo packages
    TurboModuleRegistry: { getEnforcing: () => ({}) },
  };
});

// Provide a small mock for expo-modules-core to avoid runtime errors in tests
vi.mock('expo-modules-core', async () => {
  return { requireNativeModule: () => ({}) };
});
