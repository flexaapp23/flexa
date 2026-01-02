// Polyfill minimal ES2023 helpers needed by some packages
if (!Array.prototype.toReversed) {
  // eslint-disable-next-line no-extend-native
  Object.defineProperty(Array.prototype, 'toReversed', {
    configurable: true,
    writable: true,
    value: function toReversed() {
      return Array.from(this).reverse();
    },
  });
}

// Add other polyfills here if a future runtime error points to missing global methods
