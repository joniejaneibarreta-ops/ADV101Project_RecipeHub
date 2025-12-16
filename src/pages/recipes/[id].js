import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { Clock, Users, Edit, Trash2, ChefHat } from 'lucide-react';

export default function RecipeDetail() {
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const router = useRouter();
    const { id } = router.query;

    useEffect(() => {
        if (id) {
            fetchRecipe();
        }
    }, [id]);

    const fetchRecipe = async () => {
        try {
            const response = await axios.get(`/api/recipes/${id}`);
            setRecipe(response.data.recipe);
        } catch (error) {
            console.error('Error fetching recipe:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this recipe?')) return;

        try {
            await axios.delete(`/api/recipes/${id}`);
            router.push('/');
        } catch (error) {
            alert('Failed to delete recipe');
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center py-20">
                    <div className="spinner" />
                </div>
            </Layout>
        );
    }

    if (!recipe) {
        return (
            <Layout>
                <div className="text-center py-20">
                    <p className="text-xl opacity-50">Recipe not found</p>
                </div>
            </Layout>
        );
    }

    const isOwner = user && user.id === recipe.author_id;
    const primaryImage = recipe.images?.find(img => img.is_primary) || recipe.images?.[0];

    return (
        <Layout>
            <div className="w-full max-w-full">
                {/* Header with Title and Buttons */}
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-8 px-6">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-bold gradient-text">
                            {recipe.title}
                        </h1>
                        <p className="text-sm opacity-50 mt-1">
                            by <span className="font-semibold">{recipe.author}</span>
                        </p>
                    </div>

                    {isOwner && (
                        <div className="flex gap-2">
                            <button
                                onClick={() => router.push(`/recipes/edit/${id}`)}
                                className="btn btn-secondary flex items-center gap-1"
                            >
                                <Edit size={18} />
                                Edit
                            </button>
                            <button
                                onClick={handleDelete}
                                className="btn btn-outline text-danger border-danger hover:bg-danger flex items-center gap-1"
                            >
                                <Trash2 size={18} />
                                Delete
                            </button>
                        </div>
                    )}
                </div>

                {/* Main Image - Centered */}
                <div className="flex justify-center mb-10 px-6">
                    <div className="relative w-full h-96 rounded-2xl overflow-hidden bg-linear-to-br from-primary/20 to-secondary/20">
                        {primaryImage ? (
                            <img
                                src={`/api/images/${primaryImage.id}`}
                                alt={recipe.title}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <ChefHat size={96} className="text-primary/30" />
                            </div>
                        )}
                    </div>
                </div>

                {/* Content Grid - Left: Description/Ingredients/Instructions, Right: Info/Category */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-0">
                    {/* Left Column - Description, Ingredients, Instructions */}
                    <div className="lg:col-span-3 space-y-8 px-6">
                        {recipe.description && (
                            <div className="card">
                                <h2 className="text-2xl font-bold mb-3">Description</h2>
                                <p className="opacity-80">{recipe.description}</p>
                            </div>
                        )}

                        <div className="card">
                            <h2 className="text-2xl font-bold mb-4">Ingredients</h2>
                            <ul className="space-y-2">
                                {recipe.ingredients?.map((ing) => (
                                    <li key={ing.id} className="flex items-center gap-2">
                                        <span className="w-2 h-2 bg-primary rounded-full" />
                                        <span className="font-medium">
                                            {ing.quantity} {ing.unit}
                                        </span>
                                        <span>{ing.ingredient_name}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="card">
                            <h2 className="text-2xl font-bold mb-4">Instructions</h2>
                            <div className="whitespace-pre-line opacity-80">
                                {recipe.instructions}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Recipe Info and Category */}
                    <div className="lg:col-span-2 space-y-6 px-6">
                        <div className="card">
                            <h3 className="font-bold mb-4">Recipe Info</h3>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                        <Clock size={20} className="text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-xs opacity-50">Total Time</p>
                                        <p className="font-semibold">
                                            {(recipe.prep_time || 0) + (recipe.cook_time || 0)} minutes
                                        </p>
                                    </div>
                                </div>

                                {recipe.prep_time > 0 && (
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                                            <Clock size={20} className="text-secondary" />
                                        </div>
                                        <div>
                                            <p className="text-xs opacity-50">Prep Time</p>
                                            <p className="font-semibold">{recipe.prep_time} minutes</p>
                                        </div>
                                    </div>
                                )}

                                {recipe.cook_time > 0 && (
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                                            <Clock size={20} className="text-accent" />
                                        </div>
                                        <div>
                                            <p className="text-xs opacity-50">Cook Time</p>
                                            <p className="font-semibold">{recipe.cook_time} minutes</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                                        <Users size={20} className="text-success" />
                                    </div>
                                    <div>
                                        <p className="text-xs opacity-50">Servings</p>
                                        <p className="font-semibold">{recipe.servings} people</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <span className="badge badge-primary">{recipe.category_name}</span>
                        </div>

                        {/* Additional Images */}
                        {recipe.images && recipe.images.length > 1 && (
                            <div className="card">
                                <h3 className="font-bold mb-4">More Photos</h3>
                                <div className="grid grid-cols-2 gap-2">
                                    {recipe.images.slice(1).map((img) => (
                                        <img
                                            key={img.id}
                                            src={`/api/images/${img.id}`}
                                            alt="Recipe"
                                            className="w-full h-24 object-cover rounded-lg"
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}