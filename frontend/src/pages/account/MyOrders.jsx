import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getProductImage } from '../../utils/helpers';

export default function MyOrders() {
  const navigate = useNavigate();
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

  const cancelOrder = async (id) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      try {
        const res = await api.post(`/orders/${id}/cancel`);
        setOrders((prev) => prev.map((o) => (o._id === id ? res.data.order : o)));
      } catch (e) {
        alert(e.message);
      }
    }
  };

  const statusClass = (status) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      case 'shipped': return 'bg-blue-100 text-blue-700';
      case 'confirmed': return 'bg-indigo-100 text-indigo-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">Loading orders...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">My Orders</h1>
      <p className="text-gray-500 mt-1 mb-8">Track and manage your orders.</p>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center">
          <p className="text-5xl">📦</p>
          <p className="text-xl font-bold text-gray-900 mt-4">No orders yet</p>
          <button onClick={() => navigate('/products')} className="mt-6 bg-blue-600 text-white font-bold px-8 py-3.5 rounded-full hover:bg-blue-700 transition">Start Shopping</button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-gray-900">Order #{o._id}</p>
                  <p className="text-sm text-gray-500">Placed on {new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${statusClass(o.status)}`}>{o.status}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {o.items?.map((item) => (
                  <div key={item.product} className="w-16 h-16 rounded-xl overflow-hidden bg-blue-50 border border-gray-100">
                    <img src={getProductImage({ image: item.image })} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className="font-extrabold text-blue-700">${o.totalAmount?.toFixed(2)}</p>
                <div className="flex gap-3">
                  <button onClick={() => navigate(`/account/orders/${o._id}`)} className="bg-blue-50 text-blue-700 font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-blue-100 transition">View Details</button>
                  {(o.status === 'pending' || o.status === 'confirmed') && (
                    <button onClick={() => cancelOrder(o._id)} className="bg-red-50 text-red-600 font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-red-100 transition">Cancel</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
