
import {
  type ClientSchema,
  a,
  defineData,
  defineFunction,
} from "@aws-amplify/backend";

export const recipeGenerator = defineFunction({
  entry: "./handler.ts",
});

const schema = a.schema({
  BedrockResponse: a.customType({
    body: a.string(),
    error: a.string(),
  }),

  askBedrock: a
    .query()
    .arguments({
      ingredients: a.string().array(),
    })
    .returns(a.ref("BedrockResponse"))
    .authorization((allow) => [
      allow.authenticated(),
    ])
    .handler(
      a.handler.function(recipeGenerator)
    ),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,

  authorizationModes: {
    defaultAuthorizationMode: "userPool",
  },
});
