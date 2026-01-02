// Minimal ambient declaration for `lottie-web` to satisfy TypeScript during web builds
// The real `lottie-web` package ships its own types in later versions; this shim prevents
// install-time or registry issues from blocking a web dev workflow.

declare module 'lottie-web' {
  export type AnimationItem = any;
  export interface AnimationConfigWithData {
    container: Element | null;
    renderer?: 'svg' | 'canvas' | 'html';
    loop?: boolean | number;
    autoplay?: boolean;
    animationData?: any;
    path?: string;
  }
  export function loadAnimation(config: AnimationConfigWithData): AnimationItem;
  export default {
    loadAnimation: (config: AnimationConfigWithData) => AnimationItem,
  };
}
