import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { queryClient } from '../src/api/queryClient.js';

// Newer Node versions have their own empty localStorage, which hides the one from jsdom.
Object.defineProperty(globalThis, 'localStorage', { value: globalThis.jsdom.window.localStorage });

// jsdom can't open dialogs yet.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

// Node's Request refuses jsdom's abort signal, which the router passes on every navigation.
globalThis.Request = class extends Request {
  constructor(url, { signal, ...options } = {}) {
    super(url, options);
  }
};

afterEach(() => {
  cleanup();
  queryClient.clear();
  localStorage.clear();
  vi.unstubAllGlobals();
});
