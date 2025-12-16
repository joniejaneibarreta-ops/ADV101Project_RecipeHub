import Link from 'next/link';
import { Clock, Users, ChefHat } from 'lucide-react';

export default function RecipeCard({ recipe }) {
    const primaryImage = recipe.images?.find(img => img.is_primary) || recipe.images?.[0];

    return (
        <Link href={`/recipes/${recipe.id}`}>
            <div className="card cursor-pointer group animate-fade-in overflow-hidden">
                {/* Image */}
                <div className="relative h-48 mb-2 overflow-hidden rounded-lg bg-linear-to-br from-primary/20 to-secondary/20">
                    {primaryImage ? (
                        <img
                            src={`/api/images/${primaryImage.id}`}
                            alt={recipe.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <ChefHat size={64} className="text-primary/30" />
                        </div>
                    )}

                    {/* Category Badge */}
                    <div className="absolute top-3 right-3">
                        <span className="badge badge-primary">{recipe.category_name}</span>
                    </div>
                </div>

                {/* Content */}
                <div className="space-y-3">
                    <h3 className="text-xl font-bold line-clamp-2 group-hover:text-primary transition-colors">
                        {recipe.title}
                    </h3>

                    {recipe.description && (
                        <p className="text-sm opacity-70 line-clamp-2">
                            {recipe.description}
                        </p>
                    )}

                    {/* Meta Info */}
                    <div className="flex items-center gap-4 text-sm opacity-60">
                        {recipe.prep_time && (
                            <div className="flex items-center gap-1">
                                <Clock size={16} />
                                <span>{recipe.prep_time + (recipe.cook_time || 0)} min</span>
                            </div>
                        )}
                        {recipe.servings && (
                            <div className="flex items-center gap-1">
                                <Users size={16} />
                                <span>{recipe.servings} servings</span>
                            </div>
                        )}
                    </div>

                    {/* Author */}
                    <div className="pt-2 border-t border-white/10">
                        <p className="text-xs opacity-50">
                            by <span className="font-semibold">{recipe.author}</span>
                        </p>
                    </div>
                </div>
            </div>
        </Link>
    );
}