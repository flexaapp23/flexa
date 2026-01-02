// Minimal test globals for TypeScript in environments where 'vitest' types are not available
declare const describe: any;
declare const it: any;
declare const test: any;
declare const beforeEach: any;
declare const afterEach: any;
declare const expect: any;
declare const vi: any;

declare module 'vitest';
declare module 'react-test-renderer' {
  const renderer: any;
  export default renderer;
  export const act: any;
}
