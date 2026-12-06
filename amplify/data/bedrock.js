export function request(ctx) {
  const { ingredients = [] } = ctx.args;

  const prompt = `
    Generate a recipe using these ingredients:
    ${ingredients.join(", ")}.

    Include:
    1. Recipe name
    2. Ingredients with quantities
    3. Preparation time
    4. Cooking time
    5. Step-by-step cooking instructions
    6. Serving suggestions
  `;

  return {
    resourcePath:
      "/model/us.anthropic.claude-haiku-4-5-20251001-v1:0/invoke",

    method: "POST",

    params: {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },

      body: JSON.stringify({
        anthropic_version: "bedrock-2023-05-31",
        max_tokens: 1000,
        temperature: 0.5,

        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: prompt,
              },
            ],
          },
        ],
      }),
    },
  };
}

export function response(ctx) {
  if (ctx.error) {
    return {
      body: null,
      error: ctx.error.message,
    };
  }

  if (ctx.result.statusCode !== 200) {
    return {
      body: null,
      error: ctx.result.body,
    };
  }

  const parsedBody = JSON.parse(ctx.result.body);

  return {
    body: parsedBody.content[0].text,
    error: null,
  };
}