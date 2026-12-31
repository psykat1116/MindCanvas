import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  { ignores: [".next/**", "out/**", "build/**", "next-env.d.ts", "convex/_generated/**"] },
  ...nextCoreWebVitals,
  {
    rules: {
      "react/display-name": "off",
      // New in eslint-plugin-react-hooks v7; existing code predates these rules.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
    },
  },
];

export default config;
