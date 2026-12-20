// Testing Library only cleans up between tests automatically with Vitest globals; do it explicitly.
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);
