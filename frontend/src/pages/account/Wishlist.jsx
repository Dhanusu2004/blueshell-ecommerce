import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { fetchWishlist } from '../../features/slices/wishlistSlice';
import ProductCard from '../../components/common/ProductCard';

export default function Wishlist() {
  const dispatch = useDispatch();
  const wishlist = useSelector((state) => state.wishlist.items);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlistData = async () => {
      const res = await api.get('/wishlist');
      const list = res.data.products || [];
      setProducts(list);
      dispatch({ type: 'wishlist/fetchWishlist/fulfilled', payload: list });
      setLoading(false);
    };
    fetchWishlistData();
  }, [dispatch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">My Wishlist</h1>
      <p className="text-gray-500 mt-1 mb-8">Products you love, saved for later.</p>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{[1,2,3,4].map(i => <div key={i} className="h-80 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center">
          <p className="text-5xl">💙</p>
          <p className="text-xl font-bold text-gray-900 mt-4">Your wishlist is empty</p>
          <p className="text-gray-500 mt-2">Tap the heart on any product to save it here.</p>
          <Link to="/products" className="inline-block mt-8 bg-blue-600 text-white font-bold px-8 py-3.5 rounded-full hover:bg-blue-700 transition">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}
