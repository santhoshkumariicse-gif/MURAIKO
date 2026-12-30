import type { MuraikoApi } from '@shared/platform/adapter';

declare global {
  interface Window {
    muraiko?: MuraikoApi;
  }
}

export {};
