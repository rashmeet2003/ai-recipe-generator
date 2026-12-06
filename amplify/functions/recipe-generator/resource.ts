import { defineFunction, secret } from "@aws-amplify/backend";

export const recipeGenerator = defineFunction({
  name: "recipe-generator",
  entry: "./handler.ts",
  timeoutSeconds: 30,
  memoryMB: 256,

  environment: {
    OPENROUTER_API_KEY: secret("OPENROUTER_API_KEY"),
    OPENROUTER_MODEL: "openrouter/free",
  },
});