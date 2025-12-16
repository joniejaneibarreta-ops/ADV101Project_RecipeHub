import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Main content */}
      <main className="flex-1 w-full">
        <div className="w-full px-2 sm:px-4 py-4">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10"> 
      <div className="w-full px-2 sm:px-4 py-6 text-center text-sm opacity-70">
          <p>&copy; 2025 RecipeHub. Made with ❤️ for food lovers.</p>
        </div>
      </footer>
    </div>
  );
}