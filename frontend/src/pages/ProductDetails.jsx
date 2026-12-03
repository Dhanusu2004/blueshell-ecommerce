import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaTruck, FaShieldAlt, FaRedo } from 'react-icons/fa';
import { fetchProduct, fetchReviews, fetchProducts, clearProduct } from '../features/slices/productsSlice';
import { addToCart } from '../features/slices/cartSlice';
import { toggleWishlist } from '../features/slices/wishlistSlice';
import { useAuth } from '../hooks/useAuth';
import { getProductImage } from '../utils/helpers';
import RatingStars from '../components/common/RatingStars';
import ProductCard from '../components/common/ProductCard';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();
  const { product, reviews, loading, error } = useSelector((state) => state.products);
  const wishlist = useSelector((state) => state.wishlist.items);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    dispatch(fetchProduct(id));
    return () => {
      dispatch(clearProduct());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (product) {
      dispatch(fetchReviews(product._id));
      dispatch(fetchProducts({ category: product.category?._id, limit: 4 }));
    }
  }, [dispatch, product]);

  const wished = product ? wishlist.includes(product._id) : false;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await dispatch(addToCart({ productId: product._id, quantity }));
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await dispatch(toggleWishlist(product._id));
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">Loading product...</div>;
  }

  if (error || !product) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">Product not found.</div>;
  }

  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  const related = useSelector((state) => state.products.products).filter(
    (p) => p._id !== product._id && (typeof p.category === 'object' ? p.category?._id === product.category?._id : p.category === product.category)
  ).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-sm text-gray-500 mb-6">
        <Link to="/">Home</Link> / <Link to="/products">Products</Link> / <span className="text-gray-900 font-semibold">{product.name}</span>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 p-6 sm:p-10 shadow-sm">
        <div className="grid lg:grid-cols-2 gap-10">
          <div className="rounded-2xl overflow-hidden bg-blue-50 h-96 lg:h-auto lg:min-h-[420px]">
            <img src={getProductImage(product)} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">{product.brand}</p>
            <h1 className="text-3xl font-extrabold text-gray-900 mt-1">{product.name}</h1>
            <div className="mt-2 flex items-center gap-3">
              <RatingStars rating={product.rating} size={16} />
              <span className="text-sm text-gray-500">{reviews?.length ? `${reviews.length} reviews` : 'No reviews yet'}</span>
            </div>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-4xl font-extrabold text-blue-700">${product.price}</span>
              {product.originalPrice && <span className="text-xl text-gray-400 line-through">${product.originalPrice}</span>}
              {discount > 0 && <span className="bg-red-100 text-red-600 text-sm font-bold px-2 py-1 rounded-full">-{discount}%</span>}
            </div>
            <p className="mt-5 text-gray-600 leading-relaxed">{product.description}</p>

            <p className={`mt-4 text-sm font-semibold ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
            </p>

            <div className="flex items-center gap-4 mt-8">
              <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-4 py-3 text-gray-600 hover:bg-gray-50">−</button>
                <span className="px-4 py-3 text-sm font-semibold">{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))} className="px-4 py-3 text-gray-600 hover:bg-gray-50">+</button>
              </div>
              <button onClick={handleAddToCart} disabled={!product.stock || product.stock <= 0} className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold px-7 py-3.5 rounded-xl transition disabled:cursor-not-allowed inline-flex items-center gap-2">
                <FaShoppingCart /> Add to Cart
              </button>
              <button onClick={handleToggleWishlist} className="p-3.5 rounded-full border border-gray-200 hover:border-red-300 hover:text-red-500 transition">
                <FaHeart className={wished ? 'text-red-500' : 'text-gray-400'} />
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mt-8">
              <div className="flex items-center gap-2 text-sm text-gray-500"><FaTruck className="text-blue-600" /> Free shipping over $100</div>
              <div className="flex items-center gap-2 text-sm text-gray-500"><FaShieldAlt className="text-blue-600" /> Secure checkout</div>
              <div className="flex items-center gap-2 text-sm text-gray-500"><FaRedo className="text-blue-600" /> 30-day returns</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 p-6 sm:p-10 shadow-sm mt-8">
        <h2 className="text-xl font-bold text-gray-900">Description</h2>
        <p className="mt-3 text-gray-600 leading-relaxed">{product.description}</p>
        <div className="grid sm:grid-cols-2 gap-4 mt-6 text-sm text-gray-600">
          <div><span className="font-semibold">Brand:</span> {product.brand || '—'}</div>
          <div><span className="font-semibold">Category:</span> {product.category?.name || '—'}</div>
          <div><span className="font-semibold">Created:</span> {new Date(product.createdAt).toLocaleDateString()}</div>
          <div><span className="font-semibold">Rating:</span> {product.rating}</div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 p-6 sm:p-10 shadow-sm mt-8">
        <h2 className="text-xl font-bold text-gray-900">Customer Reviews ({reviews?.length || 0})</h2>
        {reviews && reviews.length > 0 ? (
          <div className="mt-6 space-y-6">
            {reviews.map((r) => (
              <div key={r._id} className="border-b border-gray-100 pb-6 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">{r.user?.name?.[0]?.toUpperCase() || 'U'}</span>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{r.user?.name}</p>
                    <RatingStars rating={r.rating} size={12} />
                  </div>
                </div>
                <p className="mt-3 text-gray-700">{r.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-gray-500">No reviews yet. Be the first to review this product!</p>
        )}
      </div>

      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
