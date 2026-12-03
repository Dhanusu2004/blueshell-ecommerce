import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-20">
      <p className="text-8xl font-extrabold text-blue-200">404</p>
      <h1 className="text-2xl font-bold text-gray-900 mt-4">Page not found</h1>
      <p className="text-gray-500 mt-2">The page you're looking for doesn't exist.</p>
      <Link to="/" className="mt-8 bg-blue-600 text-white font-bold px-8 py-3.5 rounded-full hover:bg-blue-700 transition">Back to Home</Link>
    </div>
  );
}
