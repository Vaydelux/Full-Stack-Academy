import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "examples/forms-query-vertical/react-client/dist/**",
      "examples/forms-query-vertical/.ssr-qualification-*/**",
      "next-env.d.ts",
      "public/**",
      "preview-src/**",
      "drafts/nestjs/**",
      "labs/nestjs-*/**",
      "examples/nestjs-vertical/**",
      // Staged snippets and the independently compiled Nest/PG exercise.
      "drafts/p4/labs/**",
      "labs/persistence-13-01-*/starter.ts",
      "labs/persistence-13-01-*/solution.ts",
      "labs/persistence-13-02-*/starter.ts",
      "labs/persistence-13-02-*/solution.ts",
      "labs/persistence-13-03-*/starter.ts",
      "labs/persistence-13-03-*/solution.ts",
      "labs/persistence-13-04-*/starter.ts",
      "labs/persistence-13-04-*/solution.ts",
      "labs/persistence-14-01-*/starter.ts",
      "labs/persistence-14-01-*/solution.ts",
      "labs/persistence-14-02-*/starter.ts",
      "labs/persistence-14-02-*/solution.ts",
      "labs/persistence-14-03-*/starter.ts",
      "labs/persistence-14-03-*/solution.ts",
      "labs/persistence-14-04-*/starter.ts",
      "labs/persistence-14-04-*/solution.ts",
      "examples/p8-nest-integrity/**",
      "examples/p4-runtime/prisma/generated/**",
      "examples/p4-runtime/prisma/node_modules/**",
      "prototype/**",
    ],
  },
];

export default eslintConfig;
