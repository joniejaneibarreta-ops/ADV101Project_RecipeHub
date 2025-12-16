import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Layout from '../../../components/Layout';
import { useAuth } from '../../../contexts/AuthContext';
import { Save, Plus, X, AlertCircle } from 'lucide-react';

export default function EditRecipe() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [instructions, setInstructions] = useState('');
    const [prepTime, setPrepTime] = useState('');
    const [cookTime, setCookTime] = useState('');
    const [servings, setServings] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [categories, setCategories] = useState([]);
    const [ingredients, setIngredients] = useState([{ name: '', quantity: '', unit: '' }]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const { user } = useAuth();
    const router = useRouter();
    const { id } = router.query;

    useEffect(() => {
        if (id) {
            fetchRecipe();
            fetchCategories();
        }
    }, [id]);

    const fetchRecipe = async () => {
        try {
            const response = await axios.get(`/api/recipes/${id}`);
            const recipe = response.data.recipe;

            if (user && recipe.author_id !== user.id) {
                router.push('/');
                return;
            }

            setTitle(recipe.title);
            setDescription(recipe.description || '');
            setInstructions(recipe.instructions);
            setPrepTime(recipe.prep_time?.toString() || '');
            setCookTime(recipe.cook_time?.toString() || '');
            setServings(recipe.servings?.toString() || '');
            setCategoryId(recipe.category_id?.toString() || '');
            setIngredients(recipe.ingredients?.length > 0
                ? recipe.ingredients.map(ing => ({
                    name: ing.ingredient_name,
                    quantity: ing.quantity,
                    unit: ing.unit || ''
                }))
                : [{ name: '', quantity: '', unit: '' }]
            );
        } catch (error) {
            console.error('Error fetching recipe:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get('/api/categories');
            setCategories(response.data.categories || []);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const addIngredient = () => {
        setIngredients([...ingredients, { name: '', quantity: '', unit: '' }]);
    };

    const removeIngredient = (index) => {
        setIngredients(ingredients.filter((_, i) => i !== index));
    };

    const updateIngredient = (index, field, value) => {
        const newIngredients = [...ingredients];
        newIngredients[index][field] = value;
        setIngredients(newIngredients);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const recipeData = {
                title,
                description,
                instructions,
                prep_time: prepTime ? parseInt(prepTime) : null,
                cook_time: cookTime ? parseInt(cookTime) : null,
                servings: parseInt(servings),
                category_id: parseInt(categoryId),
                ingredients: ingredients.filter(ing => ing.name && ing.quantity)
            };

            await axios.put(`/api/recipes/${id}`, recipeData);
            router.push(`/recipes/${id}`);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update recipe');
        } finally {
            setSaving(false);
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

    return (
        <Layout>
            <div className="w-full flex justify-center relative">
                <div className="fixed inset-0 bg-linear-to-br from-primary/10 via-secondary/10 to-accent/10 -z-10" />
                <div className="w-full max-w-4xl relative z-10">
                    <h1 className="text-4xl font-bold gradient-text mb-6 text-center">Edit Recipe</h1>

                    <form onSubmit={handleSubmit} className="card space-y-4">
                    {error && (
                        <div className="flex items-center gap-2 p-3 bg-danger/10 border border-danger/30 rounded-lg text-danger">
                            <AlertCircle size={20} />
                            <span className="text-sm">{error}</span>
                        </div>
                    )}

                    <div>
                        <label className="label">Recipe Title *</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="input w-full"
                            placeholder="Delicious Chocolate Cake"
                            required
                        />
                    </div>

                    <div>
                        <label className="label">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="input textarea w-full"
                            placeholder="A brief description of your recipe..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="label">Category *</label>
                            <select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                className="input w-full"
                                required
                            >
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="label">Servings *</label>
                            <input
                                type="number"
                                value={servings}
                                onChange={(e) => setServings(e.target.value)}
                                className="input w-full"
                                min="1"
                                required
                            />
                        </div>

                        <div>
                            <label className="label">Prep Time (minutes)</label>
                            <input
                                type="number"
                                value={prepTime}
                                onChange={(e) => setPrepTime(e.target.value)}
                                className="input w-full"
                                min="0"
                            />
                        </div>

                        <div>
                            <label className="label">Cook Time (minutes)</label>
                            <input
                                type="number"
                                value={cookTime}
                                onChange={(e) => setCookTime(e.target.value)}
                                className="input w-full"
                                min="0"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-3">
                            <label className="label mb-0">Ingredients</label>
                            <button type="button" onClick={addIngredient} className="btn btn-secondary text-sm">
                                <Plus size={16} /> Add Ingredient
                            </button>
                        </div>
                        <div className="space-y-3">
                            {ingredients.map((ing, index) => (
                                <div key={index} className="flex gap-2 items-center">
                                    <input
                                        type="text"
                                        value={ing.name}
                                        onChange={(e) => updateIngredient(index, 'name', e.target.value)}
                                        className="input grow min-w-0"
                                        placeholder="Ingredient name"
                                    />
                                    <input
                                        type="text"
                                        value={ing.quantity}
                                        onChange={(e) => updateIngredient(index, 'quantity', e.target.value)}
                                        className="input w-20"
                                        placeholder="Qty"
                                    />
                                    <input
                                        type="text"
                                        value={ing.unit}
                                        onChange={(e) => updateIngredient(index, 'unit', e.target.value)}
                                        className="input w-24"
                                        placeholder="Unit"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => removeIngredient(index)}
                                        className="btn btn-outline text-danger border-danger hover:bg-danger shrink-0"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="label">Instructions *</label>
                        <textarea
                            value={instructions}
                            onChange={(e) => setInstructions(e.target.value)}
                            className="input textarea w-full"
                            rows="8"
                            placeholder="Step-by-step instructions..."
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="btn btn-primary w-full justify-center mt-8"
                    >
                        {saving ? (
                            <div className="spinner w-5 h-5" />
                        ) : (
                            <>
                                <Save size={20} />
                                Update Recipe
                            </>
                        )}
                    </button>
                </form>
            </div>
            </div>
        </Layout>
    );
}