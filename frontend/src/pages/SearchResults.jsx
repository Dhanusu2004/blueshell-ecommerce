import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, fetchCategories } from '../features/slices/productsSlice';
import ProductCard from '../components/common/ProductCard';

export default function SearchResults() {
  const dispatch = useDispatch();
  const { products, loading, categories, total } = useSelector((state) => state.products);
  const [searchParams] = useSearchParams();

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';

  useEffect(() => {
    dispatch(fetchProducts({ keyword: q || undefined, category: category || undefined, sort, limit: 50 }));
  }, [dispatch, q, category, sort]);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Search Results</h1>
      <p className="text-gray-500 mt-1">
        {loading ? 'Searching...' : `${total} product${total === 1 ? '' : 's'} found${q ? ` for "${q}"` : ''}${category ? ` in category ${category}` : ''}`}
      </p>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-80 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center mt-8">
          <p className="text-gray-500">No products matched your search. Try different keywords.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}
