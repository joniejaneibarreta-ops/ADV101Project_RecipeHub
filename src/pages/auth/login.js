import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { LogIn, Mail, Lock, AlertCircle } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, isAuthenticated, loading: authLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (isAuthenticated && !authLoading) {
            router.push('/');
        }
    }, [isAuthenticated, authLoading, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
            router.push('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-linear-to-br from-primary/10 to-secondary/10">
            <div className="w-full max-w-md">
                <div className="text-center mb-8 animate-fade-in">
                    <h1 className="text-4xl font-bold gradient-text mb-2">Welcome Back</h1>
                    <p className="opacity-70">Login to access your recipes</p>
                </div>

                <div className="card glass animate-slide-in">
                   <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="flex items-center gap-2 p-3 bg-danger/10 border border-danger/30 rounded-lg text-danger">
                        <AlertCircle size={20} />
                        <span className="text-sm">{error}</span>
                        </div>
                    )}

                    {/* Email */}
                    <div className="space-y-1">
                        <label className="label">Email</label>
                        <div className="relative">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input pl-12 w-full"
                                placeholder="your@email.com"
                                required
                            />
                        </div>
                    </div>


                    {/* Password */}
                    <div>
                        <label className="label">Password</label>
                        <div className="relative">

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input pl-12 w-full"
                            placeholder="••••••••"
                            required
                        />
                        </div>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary w-full justify-center mt-6"
                    >
                        {loading ? (
                        <div className="spinner w-5 h-5" />
                        ) : (
                        <>
                            <LogIn size={20} />
                            Login
                        </>
                        )}
                    </button>
                    </form>

                    <div className="mt-6 text-center text-sm">
                        <span className="opacity-70">Don't have an account? </span>
                        <Link href="/auth/register" className="text-primary font-semibold hover:underline">
                            Sign up
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}