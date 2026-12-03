import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaHeart } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { addToCart } from '../../features/slices/cartSlice';
import { toggleWishlist } from '../../features/slices/wishlistSlice';
import { getProductImage } from '../../utils/helpers';
import RatingStars from './RatingStars';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();
  const wishlist = useSelector((state) => state.wishlist.items);

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await dispatch(addToCart({ productId: product._id, quantity: 1 }));
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await dispatch(toggleWishlist(product._id));
  };

  const wished = wishlist.includes(product._id);

  return (
    <div className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <Link to={`/product/${product._id}`} className="relative block h-56 overflow-hidden bg-blue-50">
        <img
          src={getProductImage(product)}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow">
            -{discount}%
          </span>
        )}
        {(!product.stock || product.stock <= 0) && (
          <span className="absolute top-3 right-3 bg-gray-800 text-white text-xs font-semibold px-2 py-1 rounded-full">Out of Stock</span>
        )}
      </Link>
      <button
        onClick={handleToggleWishlist}
        className="absolute top-3 right-3 p-2 rounded-full bg-white/90 shadow hover:scale-110 transition"
        aria-label="Add to wishlist"
      >
        <FaHeart className={wished ? 'text-red-500' : 'text-gray-400'} />
      </button>
      <div className="p-4 flex flex-col flex-1">
        <Link to={`/product/${product._id}`}>
          <p className="text-xs text-gray-500 uppercase tracking-wide">{product.brand}</p>
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-700 transition truncate">{product.name}</h3>
        </Link>
        <div className="mt-1">
          <RatingStars rating={product.rating} />
        </div>
        <div className="mt-3 flex items-center justify-between mt-auto">
          <div>
            <span className="text-lg font-extrabold text-blue-700">${product.price}</span>
            {product.originalPrice && <span className="ml-2 text-sm text-gray-400 line-through">${product.originalPrice}</span>}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={!product.stock || product.stock <= 0}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white p-2.5 rounded-xl shadow hover:shadow-lg transition disabled:cursor-not-allowed"
            aria-label="Add to cart"
          >
            <FaShoppingCart />
          </button>
        </div>
      </div>
    </div>
  );
}
