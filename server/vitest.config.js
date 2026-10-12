import { defineConfig } from 'vitest/config';

// Tiap file tes membuat PGlite sendiri; di runner CI yang lambat itu bisa lebih dari 10 detik.
export default defineConfig({ test: { hookTimeout: 60_000, testTimeout: 30_000 } });
