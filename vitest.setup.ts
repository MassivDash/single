// Unmount every component rendered by a test, so tests don't see each other's DOM.
import { afterEach } from 'vitest';
import { cleanup } from './src/testing/render.ts';

afterEach(cleanup);
