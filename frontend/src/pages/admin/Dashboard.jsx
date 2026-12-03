import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import BarChart from '../../components/common/BarChart';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data.stats);
      const ordersRes = await api.get('/orders');
      setOrders(ordersRes.data.orders || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">Loading dashboard...</div>;
  }

  const cards = [
    { label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toFixed(2)}`, color: 'text-blue-700' },
    { label: 'Total Orders', value: stats?.totalOrders || 0, color: 'text-gray-900' },
    { label: 'Total Products', value: stats?.totalProducts || 0, color: 'text-gray-900' },
    { label: 'Total Customers', value: stats?.totalCustomers || 0, color: 'text-gray-900' },
    { label: 'Pending Orders', value: stats?.pendingOrders || 0, color: 'text-orange-500' },
    { label: 'Delivered Orders', value: stats?.deliveredOrders || 0, color: 'text-green-600' },
  ];

  const monthlyRevenue = (stats?.monthlyRevenue || []).map((m) => ({ label: m.month, value: Math.round(m.revenue) }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your store performance.</p>
        </div>
        <button onClick={() => navigate('/admin/products/new')} className="bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition">Add Product</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm">
            <p className="text-sm text-gray-500 font-semibold">{c.label}</p>
            <p className={`text-3xl font-extrabold mt-2 ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Revenue — Last 6 Months</h2>
          <div className="mt-4">
            {monthlyRevenue.length > 0 ? <BarChart data={monthlyRevenue} /> : <p className="text-gray-500 py-10 text-center">No sales data yet</p>}
          </div>
        </div>
        <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
          <div className="mt-4 divide-y divide-gray-100 max-h-80 overflow-y-auto">
            {orders.slice(0, 5).map((o) => (
              <div key={o._id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm text-gray-900">#{o._id}</p>
                  <p className="text-xs text-gray-500">{o.user?.name || 'Customer'}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-gray-900">${o.totalAmount?.toFixed(2)}</p>
                  <span className="text-xs font-bold uppercase text-blue-600">{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Top Selling Products</h2>
          <div className="mt-4 space-y-3">
            {(stats?.topProducts || []).slice(0, 5).map((t) => (
              <div key={t.product?._id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={t.product?.image ? (t.product.image.startsWith('http') ? t.product.image : `http://localhost:5000/uploads${t.product.image}`) : '/images/placeholder.svg'} alt={t.product?.name} className="w-10 h-10 rounded-xl object-cover bg-blue-50" />
                  <span className="font-semibold text-sm text-gray-900">{t.product?.name}</span>
                </div>
                <span className="text-sm text-gray-500">{t.sold} sold</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Low Stock Products</h2>
          <div className="mt-4 space-y-2 max-h-80 overflow-y-auto">
            {(stats?.lowStockProducts || []).slice(0, 10).map((p) => (
              <div key={p._id} className="flex items-center justify-between">
                <span className="font-semibold text-sm text-gray-900">{p.name}</span>
                <span className={`text-xs font-bold ${p.stock < 10 ? 'text-red-600' : 'text-orange-500'}`}>{p.stock} left</span>
              </div>
            ))}
            {(stats?.lowStockProducts || []).length === 0 && <p className="text-sm text-gray-500">All products are well stocked.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
