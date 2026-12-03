import { useEffect, useState } from 'react';
import api from '../../services/api';

const statusFlow = ['pending', 'confirmed', 'shipped', 'delivered'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      const res = await api.get('/orders');
      setOrders(res.data.orders || []);
      setLoading(false);
    };
    fetchOrders();
  }, []);

  const updateStatus = async (id, status) => {
    const res = await api.put(`/orders/${id}/status`, { status });
    setOrders((prev) => prev.map((o) => (o._id === id ? res.data.order : o)));
  };

  const filtered = statusFilter ? orders.filter((o) => o.status === statusFilter) : orders;

  const statusClass = (status) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      case 'shipped': return 'bg-blue-100 text-blue-700';
      case 'confirmed': return 'bg-indigo-100 text-indigo-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Order Management</h1>
      <p className="text-gray-500 mt-1 mb-8">View and manage customer orders.</p>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
        {loading ? <p className="p-10 text-center text-gray-500">Loading orders...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-blue-50 text-gray-600 text-left">
                <tr>
                  <th className="px-6 py-4 font-bold">Order</th>
                  <th className="px-6 py-4 font-bold">Customer</th>
                  <th className="px-6 py-4 font-bold">Items</th>
                  <th className="px-6 py-4 font-bold">Total</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((o) => (
                  <tr key={o._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-xs text-gray-600">#{o._id}</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">{o.user?.name || 'Customer'}</p>
                      <p className="text-xs text-gray-500">{o.user?.email}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{o.items?.length || 0}</td>
                    <td className="px-6 py-4 font-bold text-gray-900">${o.totalAmount?.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${statusClass(o.status)}`}>{o.status}</span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={o.status}
                        onChange={(e) => updateStatus(o._id, e.target.value)}
                        className="px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:border-blue-500"
                      >
                        {statusFlow.concat(['cancelled']).map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="p-10 text-center text-gray-500">No orders found.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
