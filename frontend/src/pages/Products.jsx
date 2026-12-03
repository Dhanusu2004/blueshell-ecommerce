import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, fetchCategories } from '../features/slices/productsSlice';
import ProductCard from '../components/common/ProductCard';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function Products() {
  const dispatch = useDispatch();
  const { products, loading, categories, total, page, totalPages } = useSelector((state) => state.products);
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const pageNumber = parseInt(searchParams.get('page') || '1', 10);

  useEffect(() => {
    dispatch(fetchProducts({ keyword: q || undefined, category: category || undefined, sort, page: pageNumber, limit: 12 }));
  }, [dispatch, q, category, sort, pageNumber]);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === null) next.delete(key);
    else next.set(key, value);
    next.delete('page');
    setSearchParams(next);
  };

  const catList = categories.length ? categories : [
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Fashion', slug: 'fashion' },
    { name: 'Home & Living', slug: 'home-living' },
    { name: 'Sports', slug: 'sports' },
  ];

  const catSlug = (c) => c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Shop Products</h1>
      <p className="text-gray-500 mt-1 mb-8">{total} products</p>

      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Categories</h2>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setParam('category', '')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 ${!category ? 'bg-blue-50 text-blue-700' : 'text-gray-600'}`}>
                  All Products
                </button>
              </li>
              {catList.map((c) => (
                <li key={c._id || c.slug}>
                  <button onClick={() => setParam('category', catSlug(c))} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 ${category === catSlug(c) ? 'bg-blue-50 text-blue-700' : 'text-gray-600'}`}>
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm mt-6">
            <h2 className="font-bold text-gray-900 mb-4">Sort By</h2>
            <select value={sort} onChange={(e) => setParam('sort', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </aside>

        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-80 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              {products.length === 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500">
                  No products found. Try a different category or search.
                </div>
              )}
              {totalPages > 1 && (
                <div className="flex justify-center mt-10 gap-2">
                  <button disabled={pageNumber <= 1} onClick={() => setParam('page', String(pageNumber - 1))} className="px-4 py-2 rounded-xl bg-white border border-gray-200 font-semibold disabled:opacity-40">Previous</button>
                  <span className="px-4 py-2 font-bold text-gray-700">Page {pageNumber} of {totalPages}</span>
                  <button disabled={pageNumber >= totalPages} onClick={() => setParam('page', String(pageNumber + 1))} className="px-4 py-2 rounded-xl bg-white border border-gray-200 font-semibold disabled:opacity-40">Next</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
