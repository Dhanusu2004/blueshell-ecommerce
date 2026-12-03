import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FaMicrochip, FaGlasses, FaHome, FaRunning } from 'react-icons/fa';
import { fetchCategories, fetchProducts } from '../features/slices/productsSlice';
import { getProductImage } from '../utils/helpers';

const categoryIcons = [FaMicrochip, FaGlasses, FaHome, FaRunning];

export default function Categories() {
  const dispatch = useDispatch();
  const { categories, products, loading } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const catList = categories.length ? categories : [
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Fashion', slug: 'fashion' },
    { name: 'Home & Living', slug: 'home-living' },
    { name: 'Sports', slug: 'sports' },
  ];

  const getCount = (slug) => products.filter((p) => p.category && (typeof p.category === 'object' ? p.category.slug : p.category === slug)).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Categories</h1>
      <p className="text-gray-500 mt-1 mb-8">Browse our product categories</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {catList.map((cat, idx) => {
          const Icon = categoryIcons[idx % categoryIcons.length];
          const slug = cat.slug || cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const count = getCount(slug);
          return (
            <Link key={cat._id || slug} to={`/products?category=${slug}`} className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden hover:shadow-xl transition group">
              <div className="h-40 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                <Icon size={52} className="text-blue-600 group-hover:scale-110 transition" />
              </div>
              <div className="p-5">
                <h2 className="font-bold text-gray-900">{cat.name}</h2>
                <p className="text-sm text-gray-500 mt-1">{cat.description}</p>
                <p className="text-sm text-blue-700 font-semibold mt-2">{count} products</p>
              </div>
            </Link>
          );
        })}
      </div>
      {loading && <p className="text-center text-gray-500 mt-10">Loading categories...</p>}
    </div>
  );
}
