import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import RecipeCard from '../components/RecipeCard';
import { Search, ChefHat } from 'lucide-react';

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async (search = '') => {
    try {
      setLoading(true);
      const url = search ? `/api/recipes?search=${search}` : '/api/recipes';
      const response = await axios.get(url);
      setRecipes(response.data.recipes || []);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRecipes(searchTerm);
  };

  return (
    <Layout>
      <div className="relative w-full min-h-screen">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-secondary/10 to-accent/10 -z-10" />

        <div className="relative">
          <div className="flex flex-col items-center justify-center text-center px-4 py-8">
            <h1 className="text-5xl md:text-6xl font-bold gradient-text mb-6">
              Discover Amazing Recipes
            </h1>
            <p className="text-lg opacity-70 max-w-2xl mx-auto mb-12">
              Share your culinary creations and explore recipes from food lovers around the world
            </p>

            {/* Search Bar */}
            <div className="w-full max-w-2xl animate-slide-in mb-20">
              <form onSubmit={handleSearch}>
                <div className="relative w-full">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search recipes..."
                    className="input pl-12 pr-28 w-full"
                  />
                  
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 btn btn-primary text-sm px-4 py-2"
                  >
                    Search
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Recipes Grid */}
          <div className="w-full px-4 py-12">
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="spinner" />
              </div>
            ) : recipes.length > 0 ? (
              <div
                className={`grid gap-6 ${recipes.length === 1
                  ? 'grid-cols-1 place-items-center'
                  : recipes.length === 2
                    ? 'grid-cols-1 md:grid-cols-2 justify-center'
                    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                  }`}
              >
                {recipes.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 opacity-50 text-center">
                <ChefHat size={64} className="mb-4" />
                <p className="text-xl">No recipes found</p>
                <p className="text-sm mt-2">
                  Try a different search or create your first recipe!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}