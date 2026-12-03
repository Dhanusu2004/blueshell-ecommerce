import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function AdminCustomers() {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [usersRes, ordersRes] = await Promise.all([api.get('/users'), api.get('/orders')]);
      setUsers(usersRes.data.users || []);
      setOrders(ordersRes.data.orders || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  const getCustomerStats = (userId) => {
    const userOrders = orders.filter((o) => o.user?._id === userId || o.user === userId);
    const totalSpent = userOrders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.totalAmount, 0);
    return { orderCount: userOrders.length, totalSpent };
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">Loading customers...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Customer Management</h1>
      <p className="text-gray-500 mt-1 mb-8">View registered customers and their order history.</p>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blue-50 text-gray-600 text-left">
              <tr>
                <th className="px-6 py-4 font-bold">Customer</th>
                <th className="px-6 py-4 font-bold">Contact</th>
                <th className="px-6 py-4 font-bold">Orders</th>
                <th className="px-6 py-4 font-bold">Total Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => {
                const stats = getCustomerStats(u._id);
                return (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">{u.name}</p>
                      <p className="text-xs text-gray-500">Joined {new Date(u.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-700">{u.email}</p>
                      <p className="text-xs text-gray-500">{u.phone || '—'}</p>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">{stats.orderCount}</td>
                    <td className="px-6 py-4 font-bold text-gray-900">${stats.totalSpent.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {users.length === 0 && <p className="p-10 text-center text-gray-500">No customers found.</p>}
        </div>
      </div>
    </div>
  );
}
