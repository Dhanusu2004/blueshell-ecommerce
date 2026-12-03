import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { fetchWishlist } from '../../features/slices/wishlistSlice';

export default function Dashboard() {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      const res = await api.get('/orders/my-orders');
      setOrders(res.data.orders || []);
      setLoading(false);
    };
    fetchOrders();
  }, []);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const totalSpent = orders
    .filter((o) => !['cancelled'].includes(o.status))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const wishlistCount = useSelector((s) => s.wishlist.items?.length || 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">My Dashboard</h1>
      <p className="text-gray-500 mt-1 mb-8">Welcome back! Here's an overview of your account.</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm">
          <p className="text-sm text-gray-500 font-semibold">Total Orders</p>
          <p className="text-3xl font-extrabold text-blue-700 mt-2">{orders.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm">
          <p className="text-sm text-gray-500 font-semibold">Total Spent</p>
          <p className="text-3xl font-extrabold text-blue-700 mt-2">${totalSpent.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm">
          <p className="text-sm text-gray-500 font-semibold">Wishlist Items</p>
          <p className="text-3xl font-extrabold text-blue-700 mt-2">{wishlistCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm">
          <p className="text-sm text-gray-500 font-semibold">Pending Orders</p>
          <p className="text-3xl font-extrabold text-orange-500 mt-2">{orders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length}</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
          <Link to="/account/orders" className="text-blue-700 font-semibold text-sm hover:underline">View all</Link>
        </div>
        {loading ? <p className="text-gray-500 mt-4">Loading...</p> : orders.length === 0 ? (
          <p className="text-gray-500 mt-4">No orders yet. <Link to="/products" className="text-blue-700 font-semibold">Start shopping</Link>.</p>
        ) : (
          <div className="mt-4 divide-y divide-gray-100">
            {orders.slice(0, 3).map((o) => (
              <div key={o._id} className="py-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-900 text-sm">#{o._id}</p>
                  <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${o.status === 'delivered' ? 'bg-green-100 text-green-700' : o.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{o.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
