import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // beUI and shadcn ship copy-paste source, kept as vendored files.
    "src/components/motion/**",
    "src/components/ui/**",
    "src/lib/ease.ts",
    "src/lib/i18n.tsx",
    "src/lib/presence-gate.tsx",
    "src/lib/sound.tsx",
    "src/lib/sounds/**",
    "src/lib/hooks/**",
    "src/lib/audio-context.ts",
    "src/lib/command-search.ts",
    "src/lib/focusable.ts",
    "src/lib/layers.ts",
    "src/lib/merge-refs.ts",
    "src/lib/scroll-lock.ts",
    "src/lib/touch.ts",
    "src/lib/utils.ts",
  ]),
]);

export default eslintConfig;
