import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../contexts/AuthContext';
import { ChefHat, Plus, LogOut, User, Home } from 'lucide-react';

export default function Navbar() {
    const { user, logout, isAuthenticated } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await logout();
        router.push('/auth/login');
    };

    return (
        <nav className="sticky top-0 z-50 glass backdrop-blur-sm bg-background/80 dark:bg-background/90 border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 text-xl font-bold gradient-text hover:opacity-80 transition-opacity">
                        <ChefHat size={28} className="text-primary" />
                        <span>RecipeHub</span>
                    </Link>

                    {/* Navigation Links */}
                    <div className="flex items-center gap-4">
                        <Link href="/" className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-white/10 transition-colors">
                            <Home size={20} />
                            <span className="hidden sm:inline">Home</span>
                        </Link>

                        {isAuthenticated ? (
                            <>
                                <Link href="/recipes/create" className="btn btn-primary">
                                    <Plus size={20} />
                                    <span className="hidden sm:inline">Create Recipe</span>
                                </Link>

                                <div className="flex items-center gap-3 ml-2">
                                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5">
                                        <User size={18} />
                                        <span className="hidden sm:inline font-medium">{user?.username}</span>
                                    </div>

                                    <button
                                        onClick={handleLogout}
                                        className="btn btn-outline flex items-center gap-2"
                                    >
                                        <LogOut size={18} />
                                        <span className="hidden sm:inline">Logout</span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link href="/auth/login" className="btn btn-outline">
                                    Login
                                </Link>
                                <Link href="/auth/register" className="btn btn-primary">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}