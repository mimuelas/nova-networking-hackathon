import type { NextConfig } from "next";

const config: NextConfig = {
  // The cards are read from disk at request time; make sure they ship with the server bundle.
  outputFileTracingIncludes: { "/**": ["./data/*.json"] },
};

export default config;
