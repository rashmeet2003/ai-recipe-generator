
import { useState } from "react";
import { Authenticator } from "@aws-amplify/ui-react";
import { generateClient } from "aws-amplify/data";

import {
  ChefHat,
  Plus,
  X,
  Sparkles,
  LogOut,
  LoaderCircle,
  CookingPot,
  Leaf,
  AlertCircle,
} from "lucide-react";

import "./App.css";

function App() {
  const [ingredient, setIngredient] = useState("");
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [recipe, setRecipe] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const suggestions = [
    "Tomato",
    "Paneer",
    "Potato",
    "Onion",
    "Garlic",
    "Rice",
    "Chicken",
    "Capsicum",
  ];

  function addIngredient(value: string) {
    const item = value.trim();

    if (!item) return;

    if (
      ingredients.some(
        (existing) =>
          existing.toLowerCase() === item.toLowerCase()
      )
    ) {
      return;
    }

    setIngredients((previous) => [...previous, item]);
    setIngredient("");
    setError("");
  }

  function removeIngredient(item: string) {
    setIngredients((previous) =>
      previous.filter((value) => value !== item)
    );
  }

  async function generateRecipe() {
    if (ingredients.length === 0) {
      setError("Please add at least one ingredient.");
      return;
    }

    setLoading(true);
    setRecipe("");
    setError("");

    try {
      const client = generateClient({
        authMode: "userPool",
      }) as unknown as {
        queries: {
          askBedrock: (input: { ingredients: string[] }) => Promise<{
            data?: { error?: string | null; body?: string | null } | null;
            errors?: Array<{ message: string }> | null;
          }>;
        };
      };
      const { data, errors } = await client.queries.askBedrock({
        ingredients,
      });

      if (errors?.length) {
        throw new Error(
          errors.map((item: { message: string }) => item.message).join(", ")
        );
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      if (!data?.body) {
        throw new Error("No recipe was returned.");
      }

      setRecipe(data.body);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate recipe. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Authenticator>
      {({ signOut }) => (
        <div className="app">
          <header className="navbar">
            <div className="brand">
              <div className="brand-icon">
                <ChefHat size={27} />
              </div>

              <div>
                <span className="brand-name">RecipeAI</span>
                <span className="brand-tagline">
                  Your intelligent kitchen assistant
                </span>
              </div>
            </div>

            <button
              className="logout-button"
              onClick={signOut}
            >
              <LogOut size={17} />
              Sign out
            </button>
          </header>

          <main className="main-content">
            <section className="hero-section">
              <div className="hero-badge">
                <Sparkles size={15} />
                AI-POWERED COOKING
              </div>

              <h1>
                What's in your <span>kitchen?</span>
              </h1>

              <p>
                Turn everyday ingredients into delicious
                recipes with the power of artificial
                intelligence.
              </p>
            </section>

            <section className="workspace">
              <div className="ingredient-card">
                <div className="section-heading">
                  <Leaf size={23} />
                  <div>
                    <h2>Your ingredients</h2>
                    <p>Add whatever you have available.</p>
                  </div>
                </div>

                <form
                  className="input-row"
                  onSubmit={(event) => {
                    event.preventDefault();
                    addIngredient(ingredient);
                  }}
                >
                  <input
                    value={ingredient}
                    onChange={(event) =>
                      setIngredient(event.target.value)
                    }
                    placeholder="e.g. Tomato, Paneer..."
                    maxLength={80}
                  />

                  <button
                    className="add-button"
                    type="submit"
                    aria-label="Add ingredient"
                  >
                    <Plus size={22} />
                  </button>
                </form>

                <div className="ingredient-tags">
                  {ingredients.map((item) => (
                    <div
                      className="ingredient-tag"
                      key={item}
                    >
                      {item}
                      <button
                        onClick={() =>
                          removeIngredient(item)
                        }
                        aria-label={`Remove ${item}`}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}

                  {ingredients.length === 0 && (
                    <p className="empty-text">
                      No ingredients added yet.
                    </p>
                  )}
                </div>

                <div className="suggestions">
                  <p>QUICK ADD</p>

                  <div className="suggestion-list">
                    {suggestions.map((item) => (
                      <button
                        key={item}
                        onClick={() =>
                          addIngredient(item)
                        }
                      >
                        <Plus size={13} />
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  className="generate-button"
                  onClick={generateRecipe}
                  disabled={
                    loading || ingredients.length === 0
                  }
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        size={20}
                        className="spinner"
                      />
                      Generating your recipe...
                    </>
                  ) : (
                    <>
                      <Sparkles size={20} />
                      Generate Recipe
                    </>
                  )}
                </button>

                {error && (
                  <div className="error-message" role="alert">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              <div className="recipe-card">
                <div className="section-heading">
                  <CookingPot size={23} />
                  <div>
                    <h2>Your recipe</h2>
                    <p>Personalized just for you.</p>
                  </div>
                </div>

                {loading ? (
                  <div className="recipe-placeholder">
                    <LoaderCircle
                      size={45}
                      className="spinner"
                    />

                    <h3>Cooking up something special</h3>
                    <p>
                      Our AI chef is creating your recipe.
                    </p>
                  </div>
                ) : recipe ? (
                  <div className="recipe-content">
                    {recipe}
                  </div>
                ) : (
                  <div className="recipe-placeholder">
                    <div className="placeholder-icon">
                      <ChefHat size={48} />
                    </div>

                    <h3>Your next meal awaits!</h3>

                    <p>
                      Add your ingredients and generate
                      a personalized recipe.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </main>

          <footer>
            <ChefHat size={17} />
            RecipeAI · Powered by OpenRouter AI
          </footer>
        </div>
      )}
    </Authenticator>
  );
}

export default App;
