import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['src/**/*.test.ts'], testTimeout: 120000, environment: 'node', maxWorkers: 4, minWorkers: 1 } });
