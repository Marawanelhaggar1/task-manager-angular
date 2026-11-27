const tsParser = require("@typescript-eslint/parser");
module.exports = [
  { ignores: ["dist/**", "node_modules/**", ".angular/**", "coverage/**"] },
  {
    files: ["src/**/*.ts"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { project: "./tsconfig.json" },
    },
    rules: {
      "no-console": "warn",
      "no-debugger": "error",
      eqeqeq: ["error", "always"],
      "no-var": "error",
    },
  },
];
