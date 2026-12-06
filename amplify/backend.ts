import { defineBackend } from "@aws-amplify/backend";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { recipeGenerator } from "./functions/recipe-generator/resource";

defineBackend({
  auth,
  data,
  recipeGenerator,
});