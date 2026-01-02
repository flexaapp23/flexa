declare module 'expo-router' {
  const _any: any;
  export const Tabs: _any & { Screen?: any };
  export const Stack: _any & { Screen?: any };
  export const Link: _any;
  export const Href: _any;
  export function useRouter(): any;
  export function useLocalSearchParams<T = Record<string, string | undefined>>(): T;
  export function useSearchParams<T = Record<string, string | undefined>>(): T;
}
