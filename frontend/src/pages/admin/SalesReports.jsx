import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import BarChart from '../../components/common/BarChart';

export default function AdminSalesReports() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [statsRes, ordersRes] = await Promise.all([api.get('/admin/stats'), api.get('/orders')]);
      setStats(statsRes.data.stats);
      setOrders(ordersRes.data.orders || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">Loading sales reports...</div>;
  }

  const monthlyRevenue = (stats?.monthlyRevenue || []).map((m) => ({ label: m.month, value: Math.round(m.revenue) }));

  const ordersByStatus = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => ({
    label: s,
    value: orders.filter((o) => o.status === s).length,
  }));

  const topProducts = [...(stats?.topProducts || [])].sort((a, b) => b.sold - a.sold).slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Sales Reports</h1>
          <p className="text-gray-500 mt-1">Performance insights for your store.</p>
        </div>
        <button onClick={() => navigate('/admin')} className="bg-gray-100 text-gray-800 font-bold px-6 py-3 rounded-xl hover:bg-gray-200 transition">Back to Dashboard</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        {[
          { label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toFixed(2)}` },
          { label: 'Total Orders', value: stats?.totalOrders || 0 },
          { label: 'Delivered', value: stats?.deliveredOrders || 0 },
          { label: 'Pending', value: stats?.pendingOrders || 0 },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-blue-100 p-6 shadow-sm">
            <p className="text-sm text-gray-500 font-semibold">{c.label}</p>
            <p className="text-2xl font-extrabold text-blue-700 mt-2">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Revenue Trend — Last 6 Months</h2>
          <div className="mt-4"><BarChart data={monthlyRevenue} /></div>
        </div>
        <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Orders by Status</h2>
          <div className="mt-4"><BarChart data={ordersByStatus} /></div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm mt-8">
        <h2 className="text-lg font-bold text-gray-900">Top Selling Products</h2>
        <div className="mt-4 space-y-3">
          {topProducts.map((t, i) => (
            <div key={i} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
              <span className="font-bold text-sm text-gray-900">#{i + 1} {t.product?.name}</span>
              <span className="text-sm text-gray-500">{t.sold} sold</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
