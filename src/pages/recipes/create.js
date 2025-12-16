import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { Save, Plus, X, Upload, AlertCircle } from 'lucide-react';

export default function CreateRecipe() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [instructions, setInstructions] = useState('');
    const [prepTime, setPrepTime] = useState('');
    const [cookTime, setCookTime] = useState('');
    const [servings, setServings] = useState('4');
    const [categoryId, setCategoryId] = useState('');
    const [categories, setCategories] = useState([]);
    const [ingredients, setIngredients] = useState([{ name: '', quantity: '', unit: '' }]);
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/auth/login');
            return;
        }
        fetchCategories();
    }, [isAuthenticated]);

    const fetchCategories = async () => {
        try {
            const response = await axios.get('/api/categories');
            setCategories(response.data.categories || []);
            if (response.data.categories?.length > 0) {
                setCategoryId(response.data.categories[0].id.toString());
            }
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

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setImages([...images, ...files]);
    };

    const removeImage = (index) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Create recipe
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

            const response = await axios.post('/api/recipes', recipeData);
            const recipeId = response.data.recipeId;

            // Upload images
            for (let i = 0; i < images.length; i++) {
                const formData = new FormData();
                formData.append('image', images[i]);
                formData.append('recipeId', recipeId);
                formData.append('isPrimary', i === 0 ? 'true' : 'false');

                await axios.post('/api/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            router.push(`/recipes/${recipeId}`);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create recipe');
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated) return null;

    return (
        <Layout>
            <div className="w-full flex justify-center relative">
                <div className="fixed inset-0 bg-linear-to-br from-primary/10 via-secondary/10 to-accent/10 -z-10" />
                <div className="w-full max-w-4xl relative z-10">
                    <h1 className="text-4xl font-bold gradient-text mb-6 text-center">Create New Recipe</h1>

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

                    <div>
                        <label className="label">Recipe Images</label>
                        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleImageChange}
                                className="hidden"
                                id="image-upload"
                            />
                            <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                <Upload className="text-primary" size={32} />
                                <p className="text-sm opacity-70">Click to upload images</p>
                            </label>
                        </div>
                        {images.length > 0 && (
                            <div className="mt-4 grid grid-cols-3 gap-4">
                                {images.map((img, index) => (
                                    <div key={index} className="relative">
                                        <img
                                            src={URL.createObjectURL(img)}
                                            alt={`Preview ${index}`}
                                            className="w-full h-32 object-cover rounded-lg"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute top-2 right-2 bg-danger text-white rounded-full p-1"
                                        >
                                            <X size={16} />
                                        </button>
                                        {index === 0 && (
                                            <span className="absolute bottom-2 left-2 badge badge-primary text-xs">
                                                Primary
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary w-full justify-center mt-8"
                    >
                        {loading ? (
                            <div className="spinner w-5 h-5" />
                        ) : (
                            <>
                                <Save size={20} />
                                Create Recipe
                            </>
                        )}
                    </button>
                </form>
            </div>
            </div>
        </Layout>
    );
}