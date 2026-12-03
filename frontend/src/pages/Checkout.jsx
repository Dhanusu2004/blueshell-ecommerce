import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { fetchCart, clearCart } from '../features/slices/cartSlice';
import { useAuth } from '../hooks/useAuth';
import { getProductImage } from '../utils/helpers';

const FREE_SHIPPING_THRESHOLD = 100;
const SHIPPING_FEE = 9.99;

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items } = useSelector((state) => state.cart);
  const [productMap, setProductMap] = useState({});
  const [address, setAddress] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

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

  const setAddr = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const placeOrder = async () => {
    if (!address.name || !address.email || !address.address || !address.city) {
      setError('Please fill in all required shipping address fields');
      return;
    }
    setPlacing(true);
    setError('');
    const res = await api.post('/orders', {
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      shippingAddress: address,
      paymentMethod,
    });
    const order = res.data.order;
    if (paymentMethod === 'online' && res.data.razorpayOrderId) {
      const rzp = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: res.data.amount,
        currency: 'INR',
        order_id: res.data.razorpayOrderId,
        name: 'Blueshell E-Commerce',
        description: `Order ${order._id}`,
        handler: async (response) => {
          try {
            await api.post(`/orders/${order._id}/verify-payment`, {
              razorpayOrderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });
            await dispatch(clearCart());
            navigate(`/order-success/${order._id}`);
          } catch (err) {
            setError(err.message || 'Payment verification failed');
          }
        },
        prefill: { name: address.name, email: address.email, contact: address.phone },
        theme: { color: '#2563eb' },
      });
      rzp.open();
      return;
    }
    await dispatch(clearCart());
    navigate(`/order-success/${order._id}`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-3xl font-extrabold text-gray-900">Checkout</h1>
        <p className="text-gray-500 mt-3">Your cart is empty. Add some products first.</p>
        <Link to="/products" className="inline-block mt-8 bg-blue-600 text-white font-bold px-8 py-3.5 rounded-full hover:bg-blue-700 transition">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-gray-900">Checkout</h1>

      {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3 mt-4">{error}</div>}

      <div className="grid lg:grid-cols-3 gap-8 mt-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-blue-100 p-6">
            <h2 className="text-lg font-bold text-gray-900">Shipping Address</h2>
            <div className="grid sm:grid-cols-2 gap-4 mt-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name *</label>
                <input required name="name" value={address.name} onChange={setAddr} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email *</label>
                <input required type="email" name="email" value={address.email} onChange={setAddr} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
                <input name="phone" value={address.phone} onChange={setAddr} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address *</label>
                <input required name="address" value={address.address} onChange={setAddr} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" placeholder="Street, building, area" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">City *</label>
                <input required name="city" value={address.city} onChange={setAddr} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">State</label>
                <input name="state" value={address.state} onChange={setAddr} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Postal Code</label>
                <input name="postalCode" value={address.postalCode} onChange={setAddr} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Country</label>
                <input name="country" value={address.country} onChange={setAddr} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-blue-100 p-6">
            <h2 className="text-lg font-bold text-gray-900">Payment Method</h2>
            <div className="grid sm:grid-cols-2 gap-4 mt-5">
              <label className={`border rounded-2xl p-4 flex items-center gap-3 cursor-pointer ${paymentMethod === 'cod' ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}`}>
                <input type="radio" name="paymentMethod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="accent-blue-600" />
                <div>
                  <p className="font-bold text-gray-900 text-sm">Cash on Delivery</p>
                  <p className="text-xs text-gray-500">Pay when your order arrives</p>
                </div>
              </label>
              <label className={`border rounded-2xl p-4 flex items-center gap-3 cursor-pointer ${paymentMethod === 'online' ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}`}>
                <input type="radio" name="paymentMethod" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} className="accent-blue-600" />
                <div>
                  <p className="font-bold text-gray-900 text-sm">Online Payment</p>
                  <p className="text-xs text-gray-500">UPI / Cards via Razorpay</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-blue-100 p-6 h-fit shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Your Order</h2>
          <div className="mt-4 space-y-3 max-h-72 overflow-y-auto">
            {items.map((item) => {
              const product = productMap[item.productId];
              if (!product) return null;
              return (
                <div key={item._id} className="flex gap-3 items-center">
                  <img src={getProductImage(product)} alt={product.name} className="w-14 h-14 rounded-xl object-cover bg-blue-50" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{product.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">${(product.price * item.quantity).toFixed(2)}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t space-y-2 text-sm text-gray-600">
            <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span></div>
            <div className="flex justify-between font-bold text-gray-900"><span>Total</span><span>${total.toFixed(2)}</span></div>
          </div>
          <button onClick={placeOrder} disabled={placing} className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl transition">
            {placing ? 'Placing Order...' : paymentMethod === 'cod' ? 'Place Order' : 'Proceed to Pay'}
          </button>
        </div>
      </div>
    </div>
  );
}
