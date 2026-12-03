import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { fetchCart, updateCartItem, removeCartItem, clearCart } from '../features/slices/cartSlice';
import { useAuth } from '../hooks/useAuth';
import { getProductImage } from '../utils/helpers';

const FREE_SHIPPING_THRESHOLD = 100;
const SHIPPING_FEE = 9.99;

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { items, loading } = useSelector((state) => state.cart);
  const [productMap, setProductMap] = useState({});

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    const ids = [...new Set(items.map((i) => i.productId).filter(Boolean))];
    const fetchProducts = async () => {
      const results = await Promise.all(
        ids.map((id) => api.get(`/products/${id}`).then((r) => [id, r.data.product]).catch(() => [id, null]))
      );
      const map = {};
      results.forEach(([id, product]) => { map[id] = product; });
      setProductMap(map);
    };
    if (ids.length > 0) fetchProducts();
  }, [items]);

  const subtotal = items.reduce((sum, item) => sum + (productMap[item.productId]?.price || 0) * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  const changeQuantity = async (item, nextQuantity) => {
    if (nextQuantity <= 1) {
      await dispatch(removeCartItem(item._id));
    } else {
      await dispatch(updateCartItem({ itemId: item._id, quantity: nextQuantity }));
    }
  };

  const removeItem = async (item) => {
    await dispatch(removeCartItem(item._id));
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-3xl font-extrabold text-gray-900">Your Cart</h1>
        <p className="text-gray-500 mt-3">Please login to view your shopping cart.</p>
        <Link to="/login" className="inline-block mt-8 bg-blue-600 text-white font-bold px-8 py-3.5 rounded-full hover:bg-blue-700 transition">Login</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-gray-900">Shopping Cart</h1>
      <p className="text-gray-500 mt-1 mb-8">{items.length} item{items.length === 1 ? '' : 's'} in your cart</p>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center">
          <p className="text-5xl">🛒</p>
          <p className="text-xl font-bold text-gray-900 mt-4">Your cart is empty</p>
          <p className="text-gray-500 mt-2">Looks like you haven't added anything yet.</p>
          <Link to="/products" className="inline-block mt-8 bg-blue-600 text-white font-bold px-8 py-3.5 rounded-full hover:bg-blue-700 transition">Start Shopping</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const product = productMap[item.productId];
              if (!product) return null;
              return (
                <div key={item._id} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 shadow-sm">
                  <Link to={`/product/${product._id}`} className="w-28 h-28 rounded-xl overflow-hidden bg-blue-50 shrink-0">
                    <img src={getProductImage(product)} alt={product.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${product._id}`}>
                      <p className="text-xs text-gray-500 uppercase">{product.brand}</p>
                      <h3 className="font-bold text-gray-900 truncate">{product.name}</h3>
                    </Link>
                    <p className="text-sm text-blue-700 font-bold mt-1">${product.price}</p>
                    <p className={`text-xs mt-1 ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock'}
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                        <button onClick={() => changeQuantity(item, item.quantity - 1)} className="px-3 py-1.5 text-gray-600 hover:bg-gray-50">−</button>
                        <span className="px-3 py-1.5 text-sm font-semibold">{item.quantity}</span>
                        <button onClick={() => changeQuantity(item, item.quantity + 1)} className="px-3 py-1.5 text-gray-600 hover:bg-gray-50">+</button>
                      </div>
                      <button onClick={() => removeItem(item)} className="text-sm text-red-500 hover:underline font-semibold">Remove</button>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-extrabold text-blue-700">${(product.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-3xl border border-blue-100 p-6 h-fit shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
            <div className="mt-4 space-y-2 text-sm text-gray-600">
              <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span></div>
              <div className="flex justify-between font-bold text-gray-900 border-t pt-2 mt-2"><span>Total</span><span>${total.toFixed(2)}</span></div>
            </div>
            <button onClick={() => navigate('/checkout')} className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition">
              Proceed to Checkout
            </button>
            <Link to="/products" className="block text-center mt-3 text-blue-700 font-semibold text-sm hover:underline">Continue Shopping</Link>
          </div>
        </div>
      )}
    </div>
  );
}
