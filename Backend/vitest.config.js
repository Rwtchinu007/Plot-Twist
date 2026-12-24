import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        include: [ "tests/**/*.test.js" ],
        setupFiles: [ "tests/setup.js" ],
        globalSetup: [ "tests/database.js" ],
        testTimeout: 30000,
        hookTimeout: 30000
    }
});
