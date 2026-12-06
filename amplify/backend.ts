import { defineBackend } from "@aws-amplify/backend";
import { data } from "./data/resource";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { Stack } from "aws-cdk-lib";
import { auth } from "./auth/resource";

const backend = defineBackend({
  auth,
  data,
});

const account = Stack.of(
  backend.data.resources.graphqlApi
).account;

const modelId =
  "anthropic.claude-haiku-4-5-20251001-v1:0";

const inferenceProfileId = `us.${modelId}`;

const bedrockDataSource =
  backend.data.resources.graphqlApi.addHttpDataSource(
    "bedrockDS",
    "https://bedrock-runtime.us-east-1.amazonaws.com",
    {
      authorizationConfig: {
        signingRegion: "us-east-1",
        signingServiceName: "bedrock",
      },
    }
  );

bedrockDataSource.grantPrincipal.addToPrincipalPolicy(
  new PolicyStatement({
    resources: [
      `arn:aws:bedrock:us-east-1:${account}:inference-profile/${inferenceProfileId}`,

      `arn:aws:bedrock:us-east-1::foundation-model/${modelId}`,

      `arn:aws:bedrock:us-east-2::foundation-model/${modelId}`,

      `arn:aws:bedrock:us-west-2::foundation-model/${modelId}`,
    ],
    actions: ["bedrock:InvokeModel"],
  })
);