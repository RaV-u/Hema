import { test } from "node:test";
import assert from "node:assert/strict";
import config from "../vite.config.js";

test("production build splits stable dependencies into their own chunks", () => {
  assert.deepEqual(config.build.rollupOptions.output.manualChunks, {
    "react-vendor": ["react", "react-dom", "react-dom/client", "react-router-dom"],
    icons: ["lucide-react"],
  });
});
